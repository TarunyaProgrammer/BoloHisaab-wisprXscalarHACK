# apps/web — Frontend Agent

> Parent: `../../context-manager/AGENTS.md` — read that first.

## Owns
`apps/web/src/`

## Dev commands
```bash
pnpm dev    # Vite dev server, port 5173
pnpm build  # tsc && vite build
```

## Key files
- Entry: `src/main.tsx`
- Routes: `src/App.tsx`
- Core logic: `src/hooks/useConversation.ts`
- Voice: `src/providers/speech/`
- API client: `src/api/client.ts`
- Pages: `src/pages/`

## Rules
- `GEMINI_API_KEY` must never appear in frontend code or env
- Always check STT `isSupported()` before using; show `FallbackTextInput` otherwise
- All currency formatted as `₹X,XXX` (`toLocaleString('en-IN')`)
- Shared types imported from `@shared/index` (aliased in `vite.config.ts`)
- Design tokens via CSS vars only — never hardcode colors
