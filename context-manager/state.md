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

---

## Voice / Conversation Reliability Review (2026-11-30)

- Voice sessions now listen again after spoken replies and clarification prompts; users can tap the mic to end the session. STT uses the saved `hi-IN` or `en-IN` setting; Hinglish uses `hi-IN` by default.
- English, Hindi, and Hinglish capability questions now use a chat response path. Gemini can answer natural questions; no-key fallback remains deterministic and explicitly more limited.
- Added clickable example prompts, no-speech STT feedback, TTS playback timeout/error feedback, quota and upstream outage notices, and user-friendly HTTP/network error messages.
- Quantities in the fallback parser cover English and common Hindi/Hinglish number words. It asks for a missing quantity instead of silently using 1.
- The screenshot transcript `पांच फन का इनवॉइस बनाओ` parses locally as a request for five ceiling fans and asks for the missing customer. If the running app still gives a generic apology for that transcript, rebuild/restart its API container to load current source.
- `pnpm --filter web build` passes. API workspace typecheck/build still have pre-existing TypeScript config/import and Prisma client generation failures; `prisma generate` could not download its engine because network DNS access to `binaries.prisma.sh` is blocked. Docker runtime was not inspectable because Docker socket access is denied; live microphone and TTS behavior still need a real browser/device check.
