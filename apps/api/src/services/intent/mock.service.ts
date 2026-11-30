import type { ParsedIntent, ConversationContext } from '../../../../packages/shared/src/index.ts';
import type { IntentService } from './types.ts';

// Hindi number word → digit mapping
const HINDI_NUMBERS: Record<string, number> = {
  ek: 1,
  do: 2,
  teen: 3,
  char: 4,
  paanch: 5,
  chhe: 6,
  saat: 7,
  aath: 8,
  nau: 9,
  das: 10,
};

const NUMBER_PATTERN = /\b(ek|do|teen|char|paanch|chhe|saat|aath|nau|das|\d+)\b/i;

function extractQuantity(text: string): number {
  const match = text.match(NUMBER_PATTERN);
  if (!match) return 1;
  const word = match[1].toLowerCase();
  if (HINDI_NUMBERS[word] !== undefined) return HINDI_NUMBERS[word];
  const num = parseInt(word, 10);
  return isNaN(num) || num <= 0 ? 1 : num;
}

export class MockIntentService implements IntentService {
  readonly mode = 'mock' as const;

  async interpret(text: string, _context: ConversationContext): Promise<ParsedIntent> {
    const lower = text.toLowerCase();

    // ── Explicit action intents (checked first) ────────────────────────────
    if (lower.includes('confirm') || lower.includes('haan')) {
      return { intent: 'confirm', customer_name: null, items: null, raw_text: text, needs_clarification: null };
    }

    if (lower.includes('cancel') || lower.includes('nahi')) {
      return { intent: 'cancel', customer_name: null, items: null, raw_text: text, needs_clarification: null };
    }

    if (lower.includes('list') || lower.includes('dikhao') || lower.includes('history')) {
      return { intent: 'list_invoices', customer_name: null, items: null, raw_text: text, needs_clarification: null };
    }

    // ── Entity extraction ──────────────────────────────────────────────────
    let customer_name: string | null = null;
    if (lower.includes('gupta')) customer_name = 'Gupta Enterprises';
    else if (lower.includes('sharma')) customer_name = 'Sharma Hardware';
    else if (lower.includes('mehta')) customer_name = 'Mehta Brothers';
    else if (lower.includes('patel')) customer_name = 'Patel Traders';
    else if (lower.includes('singh')) customer_name = 'Singh & Sons';

    type ItemShape = { product_name: string; quantity: number; unit_price: null };
    let item: ItemShape | null = null;

    if (lower.includes('fan') || lower.includes('pankha')) {
      item = { product_name: '1200mm Ceiling Fan', quantity: extractQuantity(text), unit_price: null };
    } else if (lower.includes('bulb')) {
      item = { product_name: 'LED Bulb 9W', quantity: extractQuantity(text), unit_price: null };
    } else if (lower.includes('tube')) {
      item = { product_name: 'LED Tube Light 20W', quantity: extractQuantity(text), unit_price: null };
    } else if (lower.includes('switch')) {
      item = { product_name: 'Switch Board 6-outlet', quantity: extractQuantity(text), unit_price: null };
    } else if (lower.includes('extension') || lower.includes('cord')) {
      item = { product_name: 'Extension Cord 5m', quantity: extractQuantity(text), unit_price: null };
    } else if (lower.includes('exhaust')) {
      item = { product_name: 'Exhaust Fan 150mm', quantity: extractQuantity(text), unit_price: null };
    } else if (lower.includes('stabilizer') || lower.includes('stabiliser')) {
      item = { product_name: 'Voltage Stabilizer 5kVA', quantity: extractQuantity(text), unit_price: null };
    }

    // ── Compose response ───────────────────────────────────────────────────
    if (customer_name && item) {
      return {
        intent: 'create_invoice',
        customer_name,
        items: [item],
        raw_text: text,
        needs_clarification: null,
      };
    }

    if (item && !customer_name) {
      return {
        intent: 'create_invoice',
        customer_name: null,
        items: [item],
        raw_text: text,
        needs_clarification: 'Kis customer ke liye invoice banana hai?',
      };
    }

    if (customer_name && !item) {
      return {
        intent: 'create_invoice',
        customer_name,
        items: null,
        raw_text: text,
        needs_clarification: 'Kaunsa product chahiye aur kitni quantity?',
      };
    }

    return { intent: 'unknown', customer_name: null, items: null, raw_text: text, needs_clarification: null };
  }
}
