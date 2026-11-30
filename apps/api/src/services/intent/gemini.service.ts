import { GoogleGenerativeAI, type GenerationConfig } from '@google/generative-ai';
import type { ParsedIntent, ConversationContext } from '../../../../packages/shared/src/index.ts';
import type { IntentService } from './types.ts';
import { MockIntentService } from './mock.service.ts';
import { z } from 'zod';

const geminiIntentSchema = z.object({
  intent: z.enum(['create_invoice', 'list_invoices', 'confirm', 'cancel', 'chat', 'unknown']),
  customer_name: z.string().nullable().default(null),
  items: z
    .array(
      z.object({
        product_name: z.string().trim().min(1),
        quantity: z.number().int().positive(),
        unit_price: z.number().nullable().default(null),
      }),
    )
    .nullable()
    .transform((items) => items ?? [])
    .default([]),
  raw_text: z.string().optional(),
  needs_clarification: z.string().nullable().default(null),
  assistant_message: z.string().nullable().default(null),
  pending_product: z.string().nullable().default(null),
});

const SYSTEM_PROMPT = `You are BoloHisaab, an Indian small-business invoicing assistant. Understand natural language in English, Hindi, Hinglish, and Devanagari Hindi. This is not a command parser limited to fixed phrases.

Rules:
- Return ONLY valid JSON matching the schema below. No markdown, no explanation.
- For ordinary questions, greetings, capability questions, and requests for guidance, answer naturally and briefly in the user's language in assistant_message and set intent to "chat".
- Do not make up customer, product, invoice, payment, or business data. If the user asks for data the app has not supplied in context, explain that you cannot see it yet and say where they can find it.
- Use a supported action intent only when the user clearly asks to create an invoice, confirm a pending invoice, cancel it, or view invoice history.
- Never claim that an invoice or payment was saved. The app performs those actions separately and requires explicit confirmation for invoice creation.
- Handle Devanagari speech-to-text quirks (e.g. "पांच फन" / "फैन" / "पंखा" -> "1200mm Ceiling Fan", "बल्ब" -> "LED Bulb 9W", "गुप्ता" -> "Gupta Enterprises").
- Do NOT invent prices, quantities, or customer names not mentioned by the user.
- Do NOT calculate totals or taxes.
- If customer_name or items are missing/unclear, set needs_clarification to a short question in the user's language.
- If a product is clear but its quantity is missing, do not guess a quantity. Ask for it and return the product in pending_product. When the next message supplies a quantity, combine it with that pending product.
- Quantity must be a positive integer.
- unit_price should only be set if the user explicitly stated it.

Schema:
{
  "intent": "create_invoice" | "list_invoices" | "confirm" | "cancel" | "chat" | "unknown",
  "customer_name": string | null,
  "items": [{ "product_name": string, "quantity": number, "unit_price": number | null }],
  "raw_text": string,
  "needs_clarification": string | null,
  "assistant_message": string | null,
  "pending_product": string | null
}

Examples:
Input: "Gupta Enterprises ke liye paanch ceiling fan ka invoice bana do"
Output: {"intent":"create_invoice","customer_name":"Gupta Enterprises","items":[{"product_name":"1200mm Ceiling Fan","quantity":5,"unit_price":null}],"raw_text":"Gupta Enterprises ke liye paanch ceiling fan ka invoice bana do","needs_clarification":null}

Input: "पांच फन का इनवॉइस बनाओ"
Output: {"intent":"create_invoice","customer_name":null,"items":[{"product_name":"1200mm Ceiling Fan","quantity":5,"unit_price":null}],"raw_text":"पांच फन का इनवॉइस बनाओ","needs_clarification":"Kis customer ke liye invoice banana hai?"}

Input: "haan confirm karo"
Output: {"intent":"confirm","customer_name":null,"items":[],"raw_text":"haan confirm karo","needs_clarification":null}

Input: "nahi cancel karo"
Output: {"intent":"cancel","customer_name":null,"items":[],"raw_text":"nahi cancel karo","needs_clarification":null}

Input: "invoices dikhao"
Output: {"intent":"list_invoices","customer_name":null,"items":[],"raw_text":"invoices dikhao","needs_clarification":null}

Input: "What all can you do for me?"
Output: {"intent":"chat","customer_name":null,"items":[],"raw_text":"What all can you do for me?","needs_clarification":null,"assistant_message":"I can help you create and confirm invoices, check invoice history, and guide you through customers, products, and payments. What would you like to do?"}`;

const GENERATION_CONFIG: GenerationConfig = {
  temperature: 0.1,
  responseMimeType: 'application/json',
};

const TIMEOUT_MS = 8_000;

function fallbackNotice(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  const details = error && typeof error === 'object'
    ? error as { status?: number; statusCode?: number; code?: string }
    : {};
  const normalized = `${message} ${details.status ?? ''} ${details.statusCode ?? ''} ${details.code ?? ''}`.toLowerCase();

  if (/429|resource_exhausted|quota|rate.?limit/.test(normalized)) {
    return 'Gemini quota or rate limit is exhausted. Basic fallback matching is active, so less common phrases may not work.';
  }
  if (/503|service unavailable|overloaded|temporarily unavailable/.test(normalized)) {
    return 'Gemini is temporarily unavailable (503). Basic fallback matching is active; try again shortly for full language understanding.';
  }
  if (/401|403|api.?key|unauthorized|permission denied/.test(normalized)) {
    return 'Gemini could not authenticate. Check the server GEMINI_API_KEY. Basic fallback matching is active.';
  }
  if (/timed out|timeout|deadline/.test(normalized)) {
    return 'Gemini took too long to respond. Basic fallback matching is active; try again.';
  }
  if (/fetch failed|network|econn|enotfound/.test(normalized)) {
    return 'The app could not reach Gemini. Check the server network connection. Basic fallback matching is active.';
  }
  if (/json|parse|unsupported intent|without a response/.test(normalized)) {
    return 'Gemini returned an unusable response. Basic fallback matching is active.';
  }
  return 'Gemini is unavailable. Basic fallback matching is active; some natural-language requests may not work.';
}

export class GeminiIntentService implements IntentService {
  readonly mode = 'gemini' as const;

  private readonly genAI: GoogleGenerativeAI;
  private readonly fallback = new MockIntentService();
  private cooldownUntil = 0;
  private cooldownNotice: string | null = null;

  constructor(apiKey: string) {
    this.genAI = new GoogleGenerativeAI(apiKey);
  }

  async interpret(text: string, context: ConversationContext): Promise<ParsedIntent> {
    if (this.cooldownNotice && Date.now() < this.cooldownUntil) {
      const fallbackResult = await this.fallback.interpret(text, context);
      return { ...fallbackResult, service_notice: this.cooldownNotice };
    }

    try {
      const model = this.genAI.getGenerativeModel({
        model: 'gemini-3.8-flash',
        systemInstruction: SYSTEM_PROMPT,
        generationConfig: GENERATION_CONFIG,
      });

      const pendingParts: string[] = [];
      if (context.pending_customer) pendingParts.push(`pending customer: ${context.pending_customer}`);
      if (context.pending_items?.length) {
        pendingParts.push(`pending items: ${JSON.stringify(context.pending_items)}`);
      }
      if (context.pending_product) pendingParts.push(`pending product awaiting quantity: ${context.pending_product}`);
      const contextNote =
        context.state !== 'IDLE' || pendingParts.length > 0
          ? `\n\n[Conversation state: ${context.state}${pendingParts.length ? `. ${pendingParts.join(', ')}` : ''}]`
          : '';

      const prompt = `${text}${contextNote}`;

      const result = await Promise.race([
        model.generateContent(prompt),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Gemini request timed out after 8s')), TIMEOUT_MS),
        ),
      ]);

      const raw = result.response.text().trim();
      const validation = geminiIntentSchema.safeParse(JSON.parse(raw));
      if (!validation.success) {
        throw new Error(`Gemini response did not match the intent schema: ${validation.error.message}`);
      }
      const parsed = validation.data as ParsedIntent;
      parsed.raw_text ||= text;
      if (parsed.intent === 'chat' && !parsed.assistant_message) {
        throw new Error('Gemini returned a chat intent without a response');
      }

      // Merge any pending context if Gemini only extracted the missing part
      if (!parsed.customer_name && context.pending_customer) {
        parsed.customer_name = context.pending_customer;
      }
      if (parsed.items.length === 0 && context.pending_items?.length) {
        parsed.items = context.pending_items;
      }
      if (!parsed.pending_product && context.pending_product) {
        parsed.pending_product = context.pending_product;
      }
      if (parsed.customer_name && parsed.items.length > 0) {
        parsed.needs_clarification = null;
      }

      return parsed;
    } catch (err) {
      const notice = fallbackNotice(err);
      console.warn('[GeminiIntentService] Falling back to MockIntentService:', notice);
      const errorText = err instanceof Error ? err.message : String(err);
      const errorFields = err && typeof err === 'object'
        ? err as { status?: number; statusCode?: number; code?: string }
        : {};
      const status = errorFields.status ?? errorFields.statusCode;
      const lowerError = `${errorText} ${errorFields.code ?? ''} ${status ?? ''}`.toLowerCase();
      const cooldownMs = /429|resource_exhausted|quota|rate.?limit/.test(lowerError)
        ? 60_000
        : /503|service unavailable|overloaded/.test(lowerError)
          ? 15_000
          : 5_000;
      this.cooldownNotice = notice;
      this.cooldownUntil = Date.now() + cooldownMs;
      const fallbackResult = await this.fallback.interpret(text, context);
      return { ...fallbackResult, service_notice: notice };
    }
  }
}
