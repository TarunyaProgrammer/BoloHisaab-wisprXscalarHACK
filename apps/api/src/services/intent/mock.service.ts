import type { ParsedIntent, ConversationContext, ParsedIntentItem } from '../../../../packages/shared/src/index.ts';
import type { IntentService } from './types.ts';

// Hindi (Latin + Devanagari + Devanagari digits) → number mapping
const HINDI_NUMBERS: Record<string, number> = {
  one: 1,
  ek: 1, 'एक': 1, '१': 1,
  two: 2,
  do: 2, 'दो': 2, '२': 2,
  three: 3,
  teen: 3, 'तीन': 3, '३': 3,
  four: 4,
  char: 4, chaar: 4, 'चार': 4, '४': 4,
  five: 5,
  paanch: 5, panch: 5, 'पांच': 5, 'पाँच': 5, '५': 5,
  six: 6,
  chhe: 6, chhah: 6, 'छह': 6, 'छः': 6, '६': 6,
  seven: 7,
  saat: 7, 'सात': 7, '७': 7,
  eight: 8,
  aath: 8, 'आठ': 8, '८': 8,
  nine: 9,
  nau: 9, 'नौ': 9, '९': 9,
  ten: 10,
  das: 10, 'दस': 10, '१०': 10,
  eleven: 11, gyarah: 11, 'ग्यारह': 11, '११': 11,
  twelve: 12, barah: 12, 'बारह': 12, '१२': 12,
  thirteen: 13, terah: 13, 'तेरह': 13, '१३': 13,
  fourteen: 14, chaudah: 14, 'चौदह': 14, '१४': 14,
  fifteen: 15, pandrah: 15, 'पंद्रह': 15, '१५': 15,
  sixteen: 16, solah: 16, 'सोलह': 16, '१६': 16,
  seventeen: 17, satrah: 17, 'सत्रह': 17, '१७': 17,
  eighteen: 18, atharah: 18, 'अठारह': 18, '१८': 18,
  nineteen: 19, unnis: 19, 'उन्नीस': 19, '१९': 19,
  twenty: 20, bees: 20, 'बीस': 20, '२०': 20,
};

function extractQuantity(text: string): number | null {
  const lower = text.toLowerCase();
  for (const [word, val] of Object.entries(HINDI_NUMBERS)) {
    // Word boundary for ASCII words, direct substring for Devanagari words/digits
    if (/^[a-z]+$/.test(word)) {
      if (new RegExp(`\\b${word}\\b`, 'i').test(lower)) return val;
    } else if (text.includes(word)) {
      return val;
    }
  }
  const digitMatch = lower.match(/(?<!\d)\d+(?!\d)(?!\s*(?:mm|cm|m|w|kva)\b)/i);
  if (digitMatch) {
    const n = parseInt(digitMatch[0], 10);
    if (n > 0) return n;
  }
  return null;
}

function responseLanguage(text: string): 'english' | 'hindi' | 'hinglish' {
  if (/[\u0900-\u097F]/.test(text)) return 'hindi';
  if (/\b(ke|ka|ki|liye|banao|bana|karo|hai|chahiye|kitne|dikhao)\b/i.test(text)) {
    return 'hinglish';
  }
  return 'english';
}

function assistantReply(text: string): string {
  switch (responseLanguage(text)) {
    case 'hindi':
      return 'मैं इनवॉइस बना सकता हूँ, इनवॉइस की सूची दिखा सकता हूँ, और ड्राफ़्ट की पुष्टि या उसे रद्द कर सकता हूँ। ग्राहक, सामान और मात्रा बताकर शुरू करें। ग्राहक, सामान और पेमेंट workspace में भी देख सकते हैं। आप क्या करना चाहेंगे?';
    case 'hinglish':
      return 'Main invoice bana sakta hoon, invoice history dikha sakta hoon, aur draft confirm ya cancel kar sakta hoon. Customer, item aur quantity bata kar shuru karein. Customers, products aur payments workspace mein bhi manage kar sakte hain. Aap kya karna chahenge?';
    default:
      return 'I can create an invoice, show invoice history, and confirm or cancel a draft. Tell me the customer, items, and quantities to get started. You can also manage customers, products, and payments in the workspace. What would you like to do?';
  }
}

export class MockIntentService implements IntentService {
  readonly mode = 'mock' as const;

  async interpret(text: string, context: ConversationContext): Promise<ParsedIntent> {
    const lower = text.toLowerCase();

    // ── Explicit action intents (checked first) ────────────────────────────
    if (
      lower.includes('confirm') ||
      lower.includes('haan') ||
      text.includes('हाँ') ||
      text.includes('हां') ||
      text.includes('कन्फर्म')
    ) {
      return { intent: 'confirm', customer_name: null, items: [], raw_text: text, needs_clarification: null };
    }

    if (
      lower.includes('cancel') ||
      lower.includes('nahi') ||
      text.includes('नहीं') ||
      text.includes('कैंसल')
    ) {
      return { intent: 'cancel', customer_name: null, items: [], raw_text: text, needs_clarification: null };
    }

    if (
      lower.includes('list') ||
      lower.includes('dikhao') ||
      lower.includes('history') ||
      text.includes('लिस्ट') ||
      text.includes('दिखाओ') ||
      text.includes('हिस्ट्री')
    ) {
      return { intent: 'list_invoices', customer_name: null, items: [], raw_text: text, needs_clarification: null };
    }

    if (
      lower.includes('what can you do') ||
      lower.includes('what all can you do') ||
      lower.includes('what do you do') ||
      lower.includes('how can you help') ||
      lower.includes('what can you help') ||
      lower.includes('what are you able to do') ||
      lower === 'help' ||
      lower.includes('kya kya kar sakte') ||
      lower.includes('kya kar sakte') ||
      lower.includes('kaise madad') ||
      text.includes('आप क्या कर') ||
      text.includes('क्या कर सकते') ||
      text.includes('क्या-क्या कर') ||
      text.includes('कैसे मदद')
    ) {
      return {
        intent: 'chat',
        customer_name: null,
        items: [],
        raw_text: text,
        needs_clarification: null,
        assistant_message: assistantReply(text),
      };
    }

    const isInvoiceRequest =
      /\b(create|make|generate|prepare|draft)\s+(me\s+)?(an?\s+)?(new\s+)?invoice\b/i.test(text) ||
      /^(?:i\s+)?(?:want|need|would like)\s+(?:an?\s+)?(?:new\s+)?invoice\b/i.test(text.trim()) ||
      /\b(invoice|bill)\s+(bana|banana|banao|banaiye|bana do|bana dena)\b/i.test(text) ||
      /(?:इनवॉइस|इनवॉयस|इन्वॉइस|बिल)\s+(?:बनाओ|बनाइए|बनाना|बना\s+दो)/.test(text);

    // ── Entity extraction (Hinglish + Devanagari Hindi) ────────────────────
    let customer_name: string | null = context.pending_customer ?? null;
    if (lower.includes('gupta') || text.includes('गुप्ता')) customer_name = 'Gupta Enterprises';
    else if (lower.includes('sharma') || text.includes('शर्मा')) customer_name = 'Sharma Hardware';
    else if (lower.includes('mehta') || text.includes('मेहता')) customer_name = 'Mehta Brothers';
    else if (lower.includes('patel') || text.includes('पटेल')) customer_name = 'Patel Traders';
    else if (lower.includes('singh') || text.includes('सिंह')) customer_name = 'Singh & Sons';

    let productName: string | null = context.pending_product ?? null;
    const qty = extractQuantity(text);

    if (
      lower.includes('fan') ||
      lower.includes('pankha') ||
      text.includes('फन') ||
      text.includes('फैन') ||
      text.includes('पंखा') ||
      text.includes('पंखे')
    ) {
      productName = '1200mm Ceiling Fan';
    } else if (lower.includes('bulb') || text.includes('बल्ब')) {
      productName = 'LED Bulb 9W';
    } else if (lower.includes('tube') || text.includes('ट्यूब')) {
      productName = 'LED Tube Light 20W';
    } else if (lower.includes('switch') || text.includes('स्विच')) {
      productName = 'Switch Board 6-outlet';
    } else if (lower.includes('extension') || lower.includes('cord') || text.includes('एक्सटेंशन')) {
      productName = 'Extension Cord 5m';
    } else if (lower.includes('exhaust') || text.includes('एग्जॉस्ट')) {
      productName = 'Exhaust Fan 150mm';
    } else if (lower.includes('stabilizer') || lower.includes('stabiliser') || text.includes('स्टेबलाइजर')) {
      productName = 'Voltage Stabilizer 5kVA';
    }

    if (productName && qty === null) {
      return {
        intent: 'create_invoice',
        customer_name,
        items: context.pending_items ?? [],
        raw_text: text,
        pending_product: productName,
        needs_clarification: responseLanguage(text) === 'english'
          ? `How many ${productName} should I add?`
          : responseLanguage(text) === 'hindi'
            ? `${productName} कितने जोड़ूँ?`
            : `${productName} kitne add karoon?`,
      };
    }

    const item: ParsedIntentItem | null =
      productName && qty !== null ? { product_name: productName, quantity: qty, unit_price: null } : null;
    const items = item ? [...(context.pending_items ?? []), item] : (context.pending_items ?? []);

    // ── Compose response ───────────────────────────────────────────────────
    if (customer_name && items.length > 0) {
      return {
        intent: 'create_invoice',
        customer_name,
        items,
        raw_text: text,
        needs_clarification: null,
      };
    }

    if (items.length > 0 && !customer_name) {
      return {
        intent: 'create_invoice',
        customer_name: null,
        items,
        raw_text: text,
        needs_clarification: 'Kis customer ke liye invoice banana hai?',
      };
    }

    if (customer_name && items.length === 0) {
      return {
        intent: 'create_invoice',
        customer_name,
        items: [],
        raw_text: text,
        needs_clarification: 'Kaunsa product chahiye aur kitni quantity?',
      };
    }

    if (isInvoiceRequest) {
      return {
        intent: 'create_invoice',
        customer_name,
        items,
        raw_text: text,
        needs_clarification: responseLanguage(text) === 'english'
          ? 'Tell me the customer name, products, and quantities.'
          : responseLanguage(text) === 'hindi'
            ? 'ग्राहक का नाम, सामान और मात्रा बताइए।'
            : 'Customer ka naam, items aur quantity bataiye.',
      };
    }

    return {
      intent: 'chat',
      customer_name: null,
      items: [],
      raw_text: text,
      needs_clarification: null,
      assistant_message: assistantReply(text),
    };
  }
}
