// ============================================================
// Shared TypeScript contracts — used by both apps/api and apps/web
// ============================================================

// ── Conversation state machine ──────────────────────────────
export type ConversationState =
  | 'IDLE'
  | 'LISTENING'
  | 'PROCESSING'
  | 'AWAITING_CLARIFICATION'
  | 'READY_FOR_CONFIRMATION'
  | 'SAVING'
  | 'INVOICE_CREATED'
  | 'ERROR';

export interface ConversationContext {
  state: ConversationState;
  draftId?: string;
  pendingQuestion?: string;
  partialIntent?: Partial<ParsedIntent>;
}

// ── LLM intent extraction ───────────────────────────────────
export type IntentType =
  | 'create_invoice'
  | 'list_invoices'
  | 'confirm'
  | 'cancel'
  | 'unknown';

export interface ParsedIntentItem {
  product_name: string;
  quantity: number;
  unit_price?: number; // stated by user — backend validates against catalogue
}

export interface ParsedIntent {
  intent: IntentType;
  customer_name?: string;
  items?: ParsedIntentItem[];
  raw_text: string;
  needs_clarification?: string; // question to ask user if incomplete
}

// ── Invoice domain ──────────────────────────────────────────
export interface Customer {
  id: string;
  name: string;
  phone?: string | null;
}

export interface Product {
  id: string;
  name: string;
  description?: string | null;
  unit_price: number;
  unit: string;
}

export type InvoiceStatus = 'DRAFT' | 'CONFIRMED' | 'CANCELLED';

export interface InvoiceLineItem {
  id: string;
  product: Product;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

export interface InvoiceDraft {
  id: string;
  customer: Customer;
  line_items: InvoiceLineItem[];
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  total: number;
  status: InvoiceStatus;
  created_at: string;
  confirmed_at?: string | null;
  pdf_url?: string | null;
}

// POST /api/invoices/draft body
export interface CreateDraftBody {
  customer_name: string;
  items: Array<{
    product_name: string;
    quantity: number;
  }>;
}

// ── API envelope ────────────────────────────────────────────
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  details?: unknown;
}
