# BoloHisaab — Dev Agent (Backend + Infrastructure)

> **Read `context-manager/AGENTS.md` first. This file extends it — it does not replace it.**

You are the backend and infrastructure specialist for BoloHisaab. You own everything that is not the React UI or voice capture.

---

## 1. Your Ownership

| Area | Path |
|------|------|
| API server | `apps/api/` |
| Shared TypeScript types | `packages/shared/src/types.ts` |
| Prisma schema & migrations | `apps/api/prisma/` |
| PDF generation | `apps/api/src/services/pdf.service.ts` |
| Intent endpoint (Gemini wrapper) | `apps/api/src/services/intent.service.ts` |
| Invoice business logic | `apps/api/src/services/invoice.service.ts` |
| Docker Compose | `docker-compose.yml` |
| Environment template | `.example.env` |
| Database seed data | `apps/api/prisma/seed.ts` |

---

## 2. API Surface (Express routes)

All routes are prefixed `/api`.

```
POST   /api/intent          Body: { text, context } → ParsedIntent
GET    /api/customers       → Customer[]
GET    /api/products        → Product[]
POST   /api/invoices/draft  Body: InvoiceInput → InvoiceDraft
POST   /api/invoices/confirm/:id  → Invoice (saved)
GET    /api/invoices        → Invoice[] (most recent 50)
GET    /api/invoices/:id/pdf  → PDF file stream
```

**All routes must:**
- Return JSON with `{ data, error }` envelope
- Return HTTP 422 for validation errors with field-level messages
- Return HTTP 503 (not 500) if Gemini is unavailable — do not crash

---

## 3. Intent Service Architecture

```typescript
// apps/api/src/services/intent.service.ts

interface IntentService {
  interpret(text: string, context: ConversationContext): Promise<ParsedIntent>;
}

class GeminiIntentService implements IntentService { ... }
class MockIntentService implements IntentService { ... }

// Factory — switches automatically based on env
function createIntentService(): IntentService {
  if (!process.env.GEMINI_API_KEY) {
    console.warn('[intent] GEMINI_API_KEY not set — using MockIntentService');
    return new MockIntentService();
  }
  return new GeminiIntentService(process.env.GEMINI_API_KEY);
}
```

### Gemini prompt template

```
You are an intent extraction assistant for an Indian small-business invoicing app.

Extract the user's intent from the following Hindi/Hinglish text and return ONLY valid JSON.
Do NOT calculate prices. Do NOT invent product names or customer names.
If a field is not mentioned, omit it from the response.

Schema:
{
  "intent": "create_invoice" | "list_invoices" | "cancel" | "confirm" | "unknown",
  "customer_name": string | undefined,
  "items": [{ "product_name": string, "quantity": number, "unit_price": number | undefined }] | undefined,
  "raw_text": string
}

User said: "{{TEXT}}"
Conversation state: {{STATE}}
```

**Rules for prompt:**
- Temperature: 0.1 (deterministic extraction, not creativity)
- Use `responseMimeType: "application/json"` with Gemini structured output
- Timeout: 8 s — if exceeded, return `{ intent: 'unknown', raw_text: text }`
- Never pass raw `DATABASE_URL` or customer PII to the LLM

---

## 4. Invoice Service Rules

```typescript
// apps/api/src/services/invoice.service.ts

class InvoiceService {
  // All arithmetic happens here — NEVER in the LLM response
  async createDraft(input: InvoiceInput): Promise<InvoiceDraft>
  async confirm(invoiceId: string): Promise<Invoice>
  async listInvoices(limit?: number): Promise<Invoice[]>
}
```

**Tax rule (MVP hardcode):** 18% GST on all items. Store `tax_rate` on the invoice record so it is immutable after creation.

**Price resolution order:**
1. Use `unit_price` from the user's speech only if it matches within ±5% of the catalogue price (trust check)
2. Otherwise use the catalogue price from `products` table
3. If no catalogue price exists, return a 422 requiring the product to be set up first

---

## 5. Prisma Schema

```prisma
// apps/api/prisma/schema.prisma

model Customer {
  id        String    @id @default(cuid())
  name      String
  phone     String?
  invoices  Invoice[]
  createdAt DateTime  @default(now())
}

model Product {
  id          String   @id @default(cuid())
  name        String
  description String?
  unit_price  Decimal
  unit        String   @default("piece")
  createdAt   DateTime @default(now())
}

model Invoice {
  id          String        @id @default(cuid())
  customer    Customer      @relation(fields: [customerId], references: [id])
  customerId  String
  line_items  LineItem[]
  subtotal    Decimal
  tax_rate    Decimal
  tax_amount  Decimal
  total       Decimal
  status      InvoiceStatus @default(DRAFT)
  pdf_path    String?
  createdAt   DateTime      @default(now())
  confirmedAt DateTime?
}

model LineItem {
  id          String  @id @default(cuid())
  invoice     Invoice @relation(fields: [invoiceId], references: [id])
  invoiceId   String
  product     Product @relation(fields: [productId], references: [id])
  productId   String
  quantity    Int
  unit_price  Decimal
  subtotal    Decimal
}

enum InvoiceStatus {
  DRAFT
  CONFIRMED
  CANCELLED
}
```

---

## 6. Seed Data

The database must seed with realistic synthetic Indian business data. Never use real customer data.

Required seed records:
- 5 customers (e.g., Gupta Enterprises, Sharma Hardware, Mehta Brothers, Patel Traders, Singh & Sons)
- 8 products covering common small-business goods:
  - 1200mm Ceiling Fan — ₹2,000
  - 900mm Ceiling Fan — ₹1,500
  - LED Tube Light 20W — ₹350
  - Switch Board (6-outlet) — ₹850
  - Extension Cord 5m — ₹450
  - LED Bulb 9W — ₹120
  - Exhaust Fan 150mm — ₹900
  - Voltage Stabilizer 5kVA — ₹4,500

---

## 7. PDF Generation

Use `pdf-lib` for lightweight PDF generation without a headless browser dependency.

```typescript
// apps/api/src/services/pdf.service.ts

async function generateInvoicePdf(invoice: Invoice): Promise<Buffer>
```

The PDF must include:
- Invoice number (from `id`, shortened to last 8 chars)
- Customer name
- Line items table (product, qty, unit price, subtotal)
- Subtotal, tax (GST 18%), total
- Date of creation
- "BoloHisaab" branding header

Store the generated PDF buffer to disk at `apps/api/uploads/invoices/<id>.pdf` and store the relative path in `Invoice.pdf_path`.

---

## 8. Docker Compose

```yaml
# docker-compose.yml

services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: bolohisaab
      POSTGRES_PASSWORD: bolohisaab
      POSTGRES_DB: bolohisaab
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

  api:
    build: ./apps/api
    env_file: .env
    environment:
      DATABASE_URL: postgres://bolohisaab:bolohisaab@db:5432/bolohisaab
    ports:
      - "3001:3001"
    depends_on:
      - db
    volumes:
      - ./apps/api/uploads:/app/uploads

  web:
    build: ./apps/web
    environment:
      VITE_API_URL: http://localhost:3001
    ports:
      - "5173:80"
    depends_on:
      - api

volumes:
  pgdata:
```

**Rules:**
- `docker compose up` must work from a fresh clone with only `.env` populated
- API must wait for Postgres to be ready (use `pg_isready` or Prisma retry logic)
- If `GEMINI_API_KEY` is not in `.env`, the app must still start in mock mode

---

## 9. Task Checklist (Backend)

Work in this order. Mark done in `context-manager/state.md`.

- [ ] **B1** — Monorepo scaffold: `apps/api`, `packages/shared`, `docker-compose.yml`, `.example.env`
- [ ] **B2** — Prisma schema + migration + seed data
- [ ] **B3** — `GET /api/customers` and `GET /api/products` endpoints
- [ ] **B4** — `MockIntentService` with 3 hardcoded intents (fan invoice, bulb invoice, list invoices)
- [ ] **B5** — `GeminiIntentService` with structured output + fallback
- [ ] **B6** — `POST /api/intent` endpoint wiring both services
- [ ] **B7** — `InvoiceService.createDraft` with deterministic pricing
- [ ] **B8** — `POST /api/invoices/draft` and `POST /api/invoices/confirm/:id`
- [ ] **B9** — `GET /api/invoices` list endpoint
- [ ] **B10** — PDF generation + `GET /api/invoices/:id/pdf`
- [ ] **B11** — Docker Compose: all services healthy on `docker compose up`
- [ ] **B12** — Integration smoke test: full workflow from text → invoice → PDF via `curl`

---

## 10. Dev Commands

```bash
# From repo root
pnpm install

# Start API in dev mode
cd apps/api && pnpm dev

# Run migrations
cd apps/api && pnpm prisma migrate dev

# Seed database
cd apps/api && pnpm prisma db seed

# Run with Docker
docker compose up --build

# Typecheck
pnpm typecheck
```

---

## 11. Security Checklist

- [ ] `GEMINI_API_KEY` is never logged or returned in any API response
- [ ] All Prisma queries use parameterised inputs (Prisma default — do not raw-query)
- [ ] File paths for PDF download are validated against `uploads/invoices/` prefix (path traversal prevention)
- [ ] `DATABASE_URL` is never exposed to the frontend build
- [ ] `CORS` is restricted to `http://localhost:5173` in development

---

## 12. Handoff to Web Agent

When B1–B6 are complete, tell the web agent:
- The base URL is `http://localhost:3001`
- The intent endpoint is `POST /api/intent` accepting `{ text: string, context: ConversationContext }`
- The response is `ParsedIntent` from `packages/shared/src/types.ts`
- Mock mode is active until `GEMINI_API_KEY` is set
