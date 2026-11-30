import { GoogleGenerativeAI, type GenerationConfig } from '@google/generative-ai';
import type { ParsedIntent, ConversationContext } from '../../../../packages/shared/src/index.ts';
import type { IntentService } from './types.ts';
import { MockIntentService } from './mock.service.ts';

const SYSTEM_PROMPT = `You are an intent extraction assistant for BoloHisaab, an Indian small-business invoicing app.

Your ONLY job is to extract structured information from Hindi, Hinglish, or Devanagari Hindi voice input.

Rules:
- Return ONLY valid JSON matching the schema below. No markdown, no explanation.
- Handle Devanagari speech-to-text quirks (e.g. "पांच फन" / "फैन" / "पंखा" -> "1200mm Ceiling Fan", "बल्ब" -> "LED Bulb 9W", "गुप्ता" -> "Gupta Enterprises").
- Do NOT invent prices, quantities, or customer names not mentioned by the user.
- Do NOT calculate totals or taxes.
- If customer_name or items are missing/unclear, set needs_clarification to a short Hindi question.
- Quantity must be a positive integer.
- unit_price should only be set if the user explicitly stated it.

Schema:
{
  "intent": "create_invoice" | "list_invoices" | "confirm" | "cancel" | "unknown",
  "customer_name": string | null,
  "items": [{ "product_name": string, "quantity": number, "unit_price": number | null }],
  "raw_text": string,
  "needs_clarification": string | null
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
Output: {"intent":"list_invoices","customer_name":null,"items":[],"raw_text":"invoices dikhao","needs_clarification":null}`;

const GENERATION_CONFIG: GenerationConfig = {
  temperature: 0.1,
  responseMimeType: 'application/json',
};

const TIMEOUT_MS = 8_000;

export class GeminiIntentService implements IntentService {
  readonly mode = 'gemini' as const;

  private readonly genAI: GoogleGenerativeAI;
  private readonly fallback = new MockIntentService();

  constructor(apiKey: string) {
    this.genAI = new GoogleGenerativeAI(apiKey);
  }

  async interpret(text: string, context: ConversationContext): Promise<ParsedIntent> {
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
      const parsed = JSON.parse(raw) as ParsedIntent;

      if (!parsed.raw_text) parsed.raw_text = text;
      if (!Array.isArray(parsed.items)) parsed.items = [];

      // Merge any pending context if Gemini only extracted the missing part
      if (!parsed.customer_name && context.pending_customer) {
        parsed.customer_name = context.pending_customer;
      }
      if (parsed.items.length === 0 && context.pending_items?.length) {
        parsed.items = context.pending_items;
      }
      if (parsed.customer_name && parsed.items.length > 0) {
        parsed.needs_clarification = null;
      }

      return parsed;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.warn('[GeminiIntentService] Falling back to MockIntentService:', message);
      return this.fallback.interpret(text, context);
    }
  }
}
