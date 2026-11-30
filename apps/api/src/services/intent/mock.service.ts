import type { ParsedIntent, ConversationContext, ParsedIntentItem } from '../../../../packages/shared/src/index.ts';
import type { IntentService } from './types.ts';

// Hindi (Latin + Devanagari + Devanagari digits) → number mapping
const HINDI_NUMBERS: Record<string, number> = {
  ek: 1, 'एक': 1, '१': 1,
  do: 2, 'दो': 2, '२': 2,
  teen: 3, 'तीन': 3, '३': 3,
  char: 4, chaar: 4, 'चार': 4, '४': 4,
  paanch: 5, panch: 5, 'पांच': 5, 'पाँच': 5, '५': 5,
  chhe: 6, chhah: 6, 'छह': 6, 'छः': 6, '६': 6,
  saat: 7, 'सात': 7, '७': 7,
  aath: 8, 'आठ': 8, '८': 8,
  nau: 9, 'नौ': 9, '९': 9,
  das: 10, 'दस': 10, '१०': 10,
};

function extractQuantity(text: string): number {
  const lower = text.toLowerCase();
  const digitMatch = lower.match(/\d+/);
  if (digitMatch) {
    const n = parseInt(digitMatch[0], 10);
    if (n > 0) return n;
  }
  for (const [word, val] of Object.entries(HINDI_NUMBERS)) {
    // Word boundary for ASCII words, direct substring for Devanagari words/digits
    if (/^[a-z]+$/.test(word)) {
      if (new RegExp(`\\b${word}\\b`, 'i').test(lower)) return val;
    } else if (text.includes(word)) {
      return val;
    }
  }
  return 1;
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

    // ── Entity extraction (Hinglish + Devanagari Hindi) ────────────────────
    let customer_name: string | null = context.pending_customer ?? null;
    if (lower.includes('gupta') || text.includes('गुप्ता')) customer_name = 'Gupta Enterprises';
    else if (lower.includes('sharma') || text.includes('शर्मा')) customer_name = 'Sharma Hardware';
    else if (lower.includes('mehta') || text.includes('मेहता')) customer_name = 'Mehta Brothers';
    else if (lower.includes('patel') || text.includes('पटेल')) customer_name = 'Patel Traders';
    else if (lower.includes('singh') || text.includes('सिंह')) customer_name = 'Singh & Sons';

    let item: ParsedIntentItem | null = null;
    const qty = extractQuantity(text);

    if (
      lower.includes('fan') ||
      lower.includes('pankha') ||
      text.includes('फन') ||
      text.includes('फैन') ||
      text.includes('पंखा') ||
      text.includes('पंखे')
    ) {
      item = { product_name: '1200mm Ceiling Fan', quantity: qty, unit_price: null };
    } else if (lower.includes('bulb') || text.includes('बल्ब')) {
      item = { product_name: 'LED Bulb 9W', quantity: qty, unit_price: null };
    } else if (lower.includes('tube') || text.includes('ट्यूब')) {
      item = { product_name: 'LED Tube Light 20W', quantity: qty, unit_price: null };
    } else if (lower.includes('switch') || text.includes('स्विच')) {
      item = { product_name: 'Switch Board 6-outlet', quantity: qty, unit_price: null };
    } else if (lower.includes('extension') || lower.includes('cord') || text.includes('एक्सटेंशन')) {
      item = { product_name: 'Extension Cord 5m', quantity: qty, unit_price: null };
    } else if (lower.includes('exhaust') || text.includes('एग्जॉस्ट')) {
      item = { product_name: 'Exhaust Fan 150mm', quantity: qty, unit_price: null };
    } else if (lower.includes('stabilizer') || lower.includes('stabiliser') || text.includes('स्टेबलाइजर')) {
      item = { product_name: 'Voltage Stabilizer 5kVA', quantity: qty, unit_price: null };
    }

    const items = item ? [item] : (context.pending_items ?? []);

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

    return { intent: 'unknown', customer_name: null, items: [], raw_text: text, needs_clarification: null };
  }
}
