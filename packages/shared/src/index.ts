// ── Domain Entities ────────────────────────────────────────

export interface Customer {
  id: string;
  name: string;
  phone: string | null;
  address?: string | null;
  gstin?: string | null;
}

export interface CustomerSummary extends Customer {
  total_billed: number;
  total_received: number;
  outstanding: number;
  invoice_count: number;
  last_activity_at: string | null;
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  unit_price: number;
  unit: string;
  sku?: string | null;
  tax_rate?: number;
}

export type InvoiceStatus = 'DRAFT' | 'CONFIRMED' | 'CANCELLED';
export type PaymentStatus = 'UNPAID' | 'PARTIAL' | 'PAID';
export type PaymentMethod = 'CASH' | 'UPI' | 'BANK_TRANSFER' | 'CHEQUE';

export interface PaymentRecord {
  id: string;
  invoice_id: string;
  amount: number;
  method: PaymentMethod;
  reference: string | null;
  paid_at: string;
  customer_name?: string;
}

export interface BusinessSettings {
  id: string;
  name: string;
  address: string | null;
  gstin: string | null;
  currency: string;
  default_tax_rate: number;
  voice_lang: string;
}

// ── Intent Extraction (Gemini & Mock output) ────────────────

export type IntentType =
  | 'create_invoice'
  | 'confirm_invoice'
  | 'confirm'
  | 'cancel'
  | 'list_invoices'
  | 'help'
  | 'chat'
  | 'clarify'
  | 'unknown';

export interface ParsedIntentItem {
  product_name: string;
  quantity: number;
  unit_price: number | null;
}

export interface ParsedIntent {
  intent: IntentType;
  customer_name: string | null;
  items: ParsedIntentItem[];
  raw_text: string;
  needs_clarification: string | null;
  assistant_message?: string | null;
  service_notice?: string | null;
  pending_product?: string | null;
}

// ── Conversation State Machine ──────────────────────────────

export type ConversationState =
  | 'IDLE'
  | 'LISTENING'
  | 'PROCESSING'
  | 'AWAITING_CLARIFICATION'
  | 'READY_FOR_CONFIRMATION'
  | 'SAVING'
  | 'SPEAKING'
  | 'INVOICE_CREATED'
  | 'ERROR';

export interface ConversationContext {
  state: ConversationState;
  pending_customer?: string;
  pending_items?: ParsedIntentItem[];
  pending_product?: string;
  draft_id?: string;
}

// ── Invoice DTO ─────────────────────────────────────────────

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
  amount_paid: number;
  balance_due: number;
  payment_status: PaymentStatus;
  payments?: PaymentRecord[];
  status: InvoiceStatus;
  created_at: string;
  confirmed_at: string | null;
  pdf_url: string | null;
}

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
