# BoloHisaab — Project State

> Update this file after every task block. Agents read this to resume without re-reading the whole codebase.

---

## Current Sprint: MVP Complete & Running in Docker

**Last updated:** 2026-11-30
**Updated by:** Full-stack build & Docker verification

---

## Status: What Is Done

| ID | Description | Files |
|----|-------------|-------|
| — | Context-manager folder + lean router `AGENTS.md` | `context-manager/`, `apps/*/AGENTS.md` |
| B1–B12 | Monorepo, shared types, Prisma schema + seed, Gemini/Mock intent, InvoiceService, `pdf-lib` PDF generation, Express routes, Docker Compose | `packages/shared/`, `apps/api/`, `docker-compose.yml` |
| F1–F14 | React 18 + Vite + Tailwind dark UI, Browser STT/TTS providers, `useConversation` hook, `MicButton`, `InvoicePreview`, `Dashboard`, `InvoiceHistory`, nginx Dockerfile | `apps/web/` |
| E2E | Verified via Docker Compose: `db` (5434), `api` (3001), `web` (5173), intent → draft → confirm → PDF (`%PDF-`) | — |

---

## Status: What Is Next

1. Test live Hindi/Hinglish voice input in Chrome on MacBook at `http://localhost:5173/invoice`
2. Record 2–2.5 min YouTube demo
3. Prepare Round 2 pitch deck
