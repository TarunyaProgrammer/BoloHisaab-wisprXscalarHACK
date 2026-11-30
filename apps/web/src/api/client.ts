import type {
  ParsedIntent,
  ConversationContext,
  InvoiceDraft,
  Customer,
  CustomerSummary,
  Product,
  PaymentRecord,
  PaymentMethod,
  BusinessSettings,
  ApiResponse,
  CreateDraftBody,
} from '@shared/index';

const BASE = import.meta.env.VITE_API_URL ?? '';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  });
  const json: ApiResponse<T> = await res.json();
  if (!res.ok || json.error) throw new Error(json.error ?? `HTTP ${res.status}`);
  return json.data as T;
}

export const api = {
  getMode: () => request<{ mode: string }>('/api/intent/mode'),

  parseIntent: (text: string, context: ConversationContext) =>
    request<ParsedIntent>('/api/intent', {
      method: 'POST',
      body: JSON.stringify({ text, context }),
    }),

  getCustomers: () => request<CustomerSummary[]>('/api/customers'),

  createCustomer: (body: {
    name: string;
    phone?: string | null;
    address?: string | null;
    gstin?: string | null;
  }) =>
    request<Customer>('/api/customers', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  getProducts: () => request<Product[]>('/api/products'),

  createProduct: (body: {
    name: string;
    sku?: string | null;
    description?: string | null;
    unit_price: number;
    unit: string;
    tax_rate?: number;
  }) =>
    request<Product>('/api/products', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  updateProduct: (
    id: string,
    body: Partial<{
      name: string;
      sku: string | null;
      description: string | null;
      unit_price: number;
      unit: string;
      tax_rate: number;
    }>,
  ) =>
    request<Product>(`/api/products/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  createDraft: (body: CreateDraftBody) =>
    request<InvoiceDraft>('/api/invoices/draft', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  confirmInvoice: (id: string) =>
    request<InvoiceDraft>(`/api/invoices/confirm/${id}`, { method: 'POST' }),

  listInvoices: () => request<InvoiceDraft[]>('/api/invoices'),

  listPayments: () => request<PaymentRecord[]>('/api/payments'),

  recordPayment: (body: {
    invoice_id: string;
    amount: number;
    method: PaymentMethod;
    reference?: string;
  }) =>
    request<PaymentRecord>('/api/payments', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  getSettings: () => request<BusinessSettings>('/api/settings'),

  updateSettings: (body: {
    name: string;
    address?: string | null;
    gstin?: string | null;
    default_tax_rate: number;
    voice_lang: string;
  }) =>
    request<BusinessSettings>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  pdfUrl: (id: string) => `${BASE}/api/invoices/${id}/pdf`,
};
