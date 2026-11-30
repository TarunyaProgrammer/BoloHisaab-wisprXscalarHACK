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

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function messageForHttpError(status: number, serverMessage?: string): string {
  if (status === 400 || status === 409 || status === 422) {
    return serverMessage || 'Some of the information is invalid. Review it and try again.';
  }
  if (status === 408) return 'The server timed out while processing the request. Try again.';
  if (status === 413) return 'The request is too large. Shorten it and try again.';
  if (status === 415) return 'The server could not process this request format.';
  if (status === 401 || status === 403) {
    return 'The server rejected this request. Check the app configuration or sign-in state.';
  }
  if (status === 404) return serverMessage || 'The requested record was not found.';
  if (status === 429) return 'The app or AI service is rate-limited. Wait briefly, then try again.';
  if (status === 502) return 'The API could not reach a required service. Try again shortly.';
  if (status === 503) return 'The API is temporarily unavailable or overloaded. Try again shortly.';
  if (status === 504) return 'The request timed out. Check your connection and try again.';
  if (status >= 500) return 'The server encountered an error. Try again; if it continues, check the API logs.';
  return serverMessage || `The request failed (HTTP ${status}).`;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...init?.headers },
      ...init,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError('The request was cancelled before it finished.', 0, 'ABORTED');
    }
    throw new ApiError(
      'Could not connect to the API. Check that the server is running and your connection is available.',
      0,
      'NETWORK_ERROR',
    );
  }

  const responseText = await res.text();
  let json: ApiResponse<T> | null = null;
  if (responseText) {
    try {
      json = JSON.parse(responseText) as ApiResponse<T>;
    } catch {
      // Proxies often return HTML during 502/503 errors; report the HTTP status.
    }
  }
  if (!res.ok) {
    const message = messageForHttpError(res.status, json?.error);
    throw new ApiError(message, res.status, `HTTP_${res.status}`);
  }
  if (!json) throw new ApiError('The API returned an invalid response. Try again.', res.status, 'INVALID_RESPONSE');
  if (json.error) throw new ApiError(json.error, res.status, `HTTP_${res.status}`);
  if (!('data' in json)) throw new ApiError('The API response did not include data. Try again.', res.status, 'MISSING_DATA');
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

  cancelInvoice: (id: string) =>
    request<InvoiceDraft>(`/api/invoices/cancel/${id}`, { method: 'POST' }),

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
