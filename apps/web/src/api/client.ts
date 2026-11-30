import type {
  ParsedIntent,
  ConversationContext,
  InvoiceDraft,
  Customer,
  Product,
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

  getCustomers: () => request<Customer[]>('/api/customers'),

  getProducts: () => request<Product[]>('/api/products'),

  createDraft: (body: CreateDraftBody) =>
    request<InvoiceDraft>('/api/invoices/draft', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  confirmInvoice: (id: string) =>
    request<InvoiceDraft>(`/api/invoices/confirm/${id}`, { method: 'POST' }),

  listInvoices: () => request<InvoiceDraft[]>('/api/invoices'),

  pdfUrl: (id: string) => `${BASE}/api/invoices/${id}/pdf`,
};
