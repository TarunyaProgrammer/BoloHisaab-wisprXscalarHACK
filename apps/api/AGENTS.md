# apps/api — Backend Agent

> Parent: `../../context-manager/AGENTS.md` — read that first.

## Owns
`apps/api/src/`, `apps/api/prisma/`

## Dev commands
```bash
pnpm dev          # tsx watch, port 3001
pnpm db:migrate   # prisma migrate dev
pnpm db:seed      # prisma/seed.ts
```

## Key files
- Entry: `src/index.ts`
- Routes: `src/routes/`
- Business logic: `src/services/invoice.service.ts`
- AI intent: `src/services/intent/` (gemini + mock)
- PDF: `src/services/pdf.service.ts`
- Schema: `prisma/schema.prisma`

## Rules
- Never let routes calculate prices or taxes — that's `InvoiceService` only
- Always return `{ data, error }` envelope
- If `GEMINI_API_KEY` missing, `MockIntentService` activates automatically — never crash
- All Prisma queries are parameterised — no raw SQL for user inputs
