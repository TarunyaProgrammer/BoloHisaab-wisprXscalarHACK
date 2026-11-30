# BoloHisaab — AGENTS.md

> Router. Read this first. Load subfiles only when the task touches their domain.

---

## What is this

Voice-first invoicing assistant for Indian small-business owners.
User speaks Hindi/Hinglish → system understands → confirms → saves invoice + PDF.
Hackathon theme: **Livelihoods and small business** (Scalar × Wispr Round 2).

---

## Stack

| Layer | Choice |
|---|---|
| Frontend | React 18 + TypeScript + Vite + Tailwind |
| Voice | Browser Web Speech API (STT + TTS) |
| AI intent | Gemini Flash — backend only |
| Backend | Node.js 20 + Express + TypeScript |
| ORM / DB | Prisma + PostgreSQL 15 |
| PDF | `pdf-lib` |
| Containers | Docker Compose |

---

## Setup

```bash
# 1. Copy and fill secrets (only GEMINI_API_KEY needed; app runs in mock mode without it)
cp .example.env .env

# 2. Start everything
docker compose up --build

# Frontend → http://localhost:5173
# API      → http://localhost:3001
# DB       → localhost:5433

# Local dev (no Docker)
pnpm install
pnpm -r dev          # starts api + web in parallel

# DB only
pnpm --filter api prisma migrate dev
pnpm --filter api prisma db seed
```

---

## Hard rules — non-negotiable

1. **LLM extracts, never calculates.** All prices, taxes, totals live in `InvoiceService` on the backend.
2. **LLM never confirms.** Only an explicit user action (voice "haan" / button) sets `confirmed_by_user: true`. The backend controller sets the flag, not the AI response.
3. **`GEMINI_API_KEY` stays on the backend.** Never in env vars exposed to Vite/browser.
4. **App must start without any API key** — `MockIntentService` activates automatically.
5. **Shared types first.** New data shapes go into `packages/shared/src/types.ts` before any service or component uses them.
6. **One commit, one purpose.** Conventional commits: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`.

---

## Subproject agents (read when working in those folders)

| Folder | Scoped agent |
|---|---|
| `apps/api/` | [`apps/api/AGENTS.md`](../apps/api/AGENTS.md) |
| `apps/web/` | [`apps/web/AGENTS.md`](../apps/web/AGENTS.md) |

---

## Reference docs (load on demand)

| When you need to… | Read |
|---|---|
| Understand data flow end-to-end | [`context-manager/ref/architecture.md`](ref/architecture.md) |
| See TypeScript contracts | [`context-manager/ref/interfaces.md`](ref/interfaces.md) |
| Check all API routes | [`context-manager/ref/api-surface.md`](ref/api-surface.md) |
| See Prisma schema + seed data | [`context-manager/ref/data-model.md`](ref/data-model.md) |
| Apply UI design tokens | [`context-manager/ref/design-system.md`](ref/design-system.md) |
| Implement voice providers | [`context-manager/ref/voice-providers.md`](ref/voice-providers.md) |

---

## Decision log (load when questioning a past choice)

| Decision | File |
|---|---|
| Why LLM is extractor-only | [`context-manager/decisions/adr-001-llm-boundaries.md`](decisions/adr-001-llm-boundaries.md) |
| Why browser STT over paid provider | [`context-manager/decisions/adr-002-browser-stt.md`](decisions/adr-002-browser-stt.md) |
| Why no RAG | [`context-manager/decisions/adr-003-no-rag.md`](decisions/adr-003-no-rag.md) |

---

## Workflows (load when executing that procedure)

| Task | File |
|---|---|
| Full invoice creation flow | [`context-manager/workflows/invoice-creation.md`](workflows/invoice-creation.md) |
| PDF generation + storage | [`context-manager/workflows/pdf-generation.md`](workflows/pdf-generation.md) |

---

## Sprint state

[`context-manager/state.md`](state.md) — task checklist and handoff notes. Update after every block.
