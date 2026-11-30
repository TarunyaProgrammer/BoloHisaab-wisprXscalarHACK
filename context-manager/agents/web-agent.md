# BoloHisaab — Web Agent (Frontend + Voice UI)

> **Read `context-manager/AGENTS.md` first. This file extends it — it does not replace it.**

You are the frontend and voice UI specialist for BoloHisaab. You own the React app, the voice provider abstraction, the conversation UI, and the invoice preview.

---

## 1. Your Ownership

| Area | Path |
|------|------|
| React app | `apps/web/src/` |
| Voice provider abstraction | `apps/web/src/providers/speech/` |
| Conversation state machine (UI side) | `apps/web/src/hooks/useConversation.ts` |
| API client | `apps/web/src/api/client.ts` |
| Invoice preview component | `apps/web/src/components/InvoicePreview.tsx` |
| Transaction history | `apps/web/src/components/TransactionHistory.tsx` |
| Dashboard | `apps/web/src/pages/Dashboard.tsx` |
| Routing | `apps/web/src/App.tsx` |
| Tailwind config | `apps/web/tailwind.config.ts` |
| Vite config | `apps/web/vite.config.ts` |

---

## 2. Visual Design System

**Fonts:** `DM Sans` (body, UI) + `Space Grotesk` (numbers, invoice amounts)
Import both via `@import` in `apps/web/src/index.css`.

**Colour palette (CSS custom properties):**

```css
:root {
  /* Surfaces */
  --bg-base:     hsl(222, 20%, 7%);
  --bg-elevated: hsl(222, 18%, 11%);
  --bg-card:     hsl(222, 16%, 14%);
  --bg-input:    hsl(222, 14%, 17%);

  /* Brand — saffron-to-amber */
  --brand:       hsl(36, 95%, 55%);
  --brand-dim:   hsl(36, 70%, 42%);
  --brand-glow:  hsl(36, 100%, 65%);

  /* Status */
  --success:     hsl(142, 60%, 48%);
  --warning:     hsl(45, 92%, 55%);
  --error:       hsl(0, 72%, 55%);

  /* Text */
  --text-primary:   hsl(222, 15%, 92%);
  --text-secondary: hsl(222, 10%, 60%);
  --text-muted:     hsl(222, 8%, 40%);

  /* Voice states */
  --mic-idle:       hsl(222, 10%, 40%);
  --mic-listening:  hsl(0, 80%, 60%);
  --mic-processing: hsl(36, 95%, 55%);
}
```

**Dark mode is the only mode.** No `prefers-color-scheme` toggle needed for MVP.

**Typography scale:**

```
--text-xs:   0.75rem / 1rem
--text-sm:   0.875rem / 1.25rem
--text-base: 1rem / 1.5rem
--text-lg:   1.125rem / 1.75rem
--text-xl:   1.25rem / 1.75rem
--text-2xl:  1.5rem / 2rem
--text-4xl:  2.25rem / 2.5rem
```

**Micro-animations (required, not optional):**
- Mic button pulses with a radial glow when listening (CSS `@keyframes`)
- Transcript text types in character by character (CSS animation or JS)
- Invoice preview slides in from the right (`transform: translateX`, 200ms ease-out)
- TTS speaking state: subtle waveform or three-dot breathing indicator

---

## 3. Voice Provider Abstraction

```typescript
// apps/web/src/providers/speech/types.ts

export interface SpeechToTextProvider {
  isSupported(): boolean;
  start(onResult: (transcript: string, isFinal: boolean) => void): void;
  stop(): void;
  destroy(): void;
}

export interface TextToSpeechProvider {
  speak(text: string, lang?: string): Promise<void>;
  cancel(): void;
  isSupported(): boolean;
}
```

```typescript
// apps/web/src/providers/speech/BrowserSTT.ts
// Wraps window.SpeechRecognition / window.webkitSpeechRecognition

export class BrowserSTTProvider implements SpeechToTextProvider {
  private recognition: SpeechRecognition | null = null;

  constructor(private lang: string = 'hi-IN') {}

  isSupported() {
    return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
  }

  start(onResult) {
    const SR = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    this.recognition = new SR();
    this.recognition.lang = this.lang;
    this.recognition.continuous = false;
    this.recognition.interimResults = true;
    this.recognition.onresult = (e) => {
      const transcript = Array.from(e.results)
        .map(r => r[0].transcript)
        .join('');
      const isFinal = e.results[e.results.length - 1].isFinal;
      onResult(transcript, isFinal);
    };
    this.recognition.start();
  }

  stop() { this.recognition?.stop(); }
  destroy() { this.recognition?.abort(); this.recognition = null; }
}
```

```typescript
// apps/web/src/providers/speech/BrowserTTS.ts

export class BrowserTTSProvider implements TextToSpeechProvider {
  isSupported() { return 'speechSynthesis' in window; }

  speak(text: string, lang = 'hi-IN'): Promise<void> {
    return new Promise((resolve, reject) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 0.9;
      utterance.onend = () => resolve();
      utterance.onerror = (e) => reject(e);
      window.speechSynthesis.speak(utterance);
    });
  }

  cancel() { window.speechSynthesis.cancel(); }
}
```

**Factory pattern:**

```typescript
// apps/web/src/providers/speech/index.ts
export function createSTTProvider(): SpeechToTextProvider {
  return new BrowserSTTProvider('hi-IN');
}
export function createTTSProvider(): TextToSpeechProvider {
  return new BrowserTTSProvider();
}
```

---

## 4. Conversation Hook

```typescript
// apps/web/src/hooks/useConversation.ts

type ConversationState =
  | 'IDLE'
  | 'LISTENING'
  | 'PROCESSING'
  | 'AWAITING_CLARIFICATION'
  | 'READY_FOR_CONFIRMATION'
  | 'SAVING'
  | 'INVOICE_CREATED'
  | 'ERROR';

interface ConversationTurn {
  role: 'user' | 'assistant';
  text: string;
  timestamp: Date;
}

export function useConversation() {
  // Returns:
  //   state: ConversationState
  //   turns: ConversationTurn[]
  //   draft: InvoiceDraft | null
  //   startListening: () => void
  //   stopListening: () => void
  //   confirm: () => Promise<void>
  //   cancel: () => void
  //   isListening: boolean
  //   isSpeaking: boolean
}
```

**State transition rules:**
- `startListening()` → sets state `LISTENING`, calls `STT.start()`
- On final transcript → sets state `PROCESSING`, calls `POST /api/intent`
- If response requires clarification → `AWAITING_CLARIFICATION`, speak the question
- If response produces a full draft → `READY_FOR_CONFIRMATION`, speak the summary
- `confirm()` → `SAVING`, calls `POST /api/invoices/confirm/:id`
- On success → `INVOICE_CREATED`, speak confirmation, refresh history
- `cancel()` → resets to `IDLE`

---

## 5. Component Tree

```
App.tsx
├── Layout.tsx
│   ├── Sidebar.tsx (nav + "BoloHisaab" branding)
│   └── <Outlet />
├── pages/
│   ├── Dashboard.tsx          ← today's sales, quick stats
│   ├── VoiceInvoice.tsx       ← main voice interaction page
│   └── InvoiceHistory.tsx     ← full invoice list with PDF download
└── components/
    ├── MicButton.tsx           ← animated microphone with state ring
    ├── ConversationTranscript.tsx  ← scrolling turns list
    ├── InvoicePreview.tsx      ← draft card with line items + totals
    ├── InvoiceCard.tsx         ← compact history card
    ├── StatusBadge.tsx         ← DRAFT / CONFIRMED / CANCELLED pill
    └── FallbackTextInput.tsx   ← text input when STT is unsupported
```

---

## 6. MicButton Component Spec

This is the most important UI element in the demo. It must feel polished.

```
States:
  idle       — grey ring, mic icon, "बोलें" label
  listening  — red pulsing glow ring, mic-on icon, "सुन रहे हैं..." label
  processing — amber spinning ring, loading icon, "समझ रहे हैं..." label
  speaking   — blue breathing glow, speaker icon, "जवाब दे रहे हैं..." label
```

The pulsing ring is a CSS `box-shadow` animation — not a border, not an SVG:

```css
@keyframes mic-pulse {
  0%, 100% { box-shadow: 0 0 0 0px hsl(0 80% 60% / 0.6); }
  50%       { box-shadow: 0 0 0 20px hsl(0 80% 60% / 0); }
}

.mic-listening {
  animation: mic-pulse 1.2s ease-in-out infinite;
}
```

---

## 7. VoiceInvoice Page Layout

```
┌──────────────────────────────────────────────────────┐
│  BoloHisaab           [Dashboard] [History]          │
├──────────────────────────────────────────────────────┤
│                                                      │
│   [ Conversation Transcript — scrollable ]           │
│   User: Gupta ke liye paanch fan ka invoice          │
│   Bot:  Kaunsa fan? 1200mm (₹2,000) ya 900mm?        │
│   User: 1200mm wala                                  │
│   Bot:  5 × 1200mm fan = ₹10,000 + GST ₹1,800...    │
│                                                      │
│   ┌──────────────────────────────────────────────┐   │
│   │  INVOICE DRAFT                               │   │
│   │  Gupta Enterprises             #INV-00041    │   │
│   │  5 × 1200mm Ceiling Fan  ₹2,000  ₹10,000    │   │
│   │  GST 18%                           ₹1,800   │   │
│   │  Total                            ₹11,800   │   │
│   │                                              │   │
│   │  [ ✓ Confirm Invoice ]  [ ✗ Cancel ]         │   │
│   └──────────────────────────────────────────────┘   │
│                                                      │
│              [ 🎤 MicButton ]                        │
│                                                      │
│   [ Text input fallback ]                            │
└──────────────────────────────────────────────────────┘
```

---

## 8. API Client

```typescript
// apps/web/src/api/client.ts

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

export const api = {
  intent: (body: { text: string; context: ConversationContext }) =>
    post<ParsedIntent>('/api/intent', body),

  customers: () => get<Customer[]>('/api/customers'),
  products:  () => get<Product[]>('/api/products'),

  createDraft:    (body: InvoiceInput)  => post<InvoiceDraft>('/api/invoices/draft', body),
  confirmInvoice: (id: string)          => post<Invoice>(`/api/invoices/confirm/${id}`, {}),
  listInvoices:   ()                    => get<Invoice[]>('/api/invoices'),
  pdfUrl:         (id: string)          => `${BASE}/api/invoices/${id}/pdf`,
};
```

All requests must handle `network error` gracefully — show an inline error in the transcript, do not crash.

---

## 9. Responsive Breakpoints

```
Mobile  375px  — single column, transcript above mic button
Tablet  768px  — transcript left, invoice preview right (2-col)
Desktop 1280px — same as tablet, wider sidebar
```

The demo will likely run on a laptop, but do not break on a phone screen.

---

## 10. Task Checklist (Frontend)

Work in this order. Mark done in `context-manager/state.md`.

- [ ] **F1** — Vite + React 18 + TypeScript + Tailwind scaffold in `apps/web/`
- [ ] **F2** — Design tokens (CSS vars), fonts import, global reset
- [ ] **F3** — `BrowserSTTProvider` and `BrowserTTSProvider` with `isSupported()` checks
- [ ] **F4** — `useConversation` hook wired to mock API responses (backend not needed yet)
- [ ] **F5** — `MicButton` component with all 4 animated states
- [ ] **F6** — `ConversationTranscript` component (typewriter effect on new messages)
- [ ] **F7** — `InvoicePreview` component with line items + totals
- [ ] **F8** — `VoiceInvoice` page assembling all above components
- [ ] **F9** — `FallbackTextInput` for browsers without STT
- [ ] **F10** — Wire to live API: intent, draft, confirm
- [ ] **F11** — `InvoiceHistory` page with PDF download link
- [ ] **F12** — `Dashboard` page: today's total, invoice count
- [ ] **F13** — Responsive layout check at 375px and 1280px
- [ ] **F14** — Vite production build passes; `nginx` Dockerfile serves it on port 80

---

## 11. Browser Compatibility Notes

| Feature | Chrome | Firefox | Safari |
|---------|--------|---------|--------|
| `SpeechRecognition` | ✅ | ❌ | partial |
| `SpeechSynthesis` | ✅ | ✅ | ✅ |
| Hindi STT (`hi-IN`) | ✅ | N/A | varies |

**Primary demo target:** Chrome on MacBook. Test STT with `hi-IN` locale before demo day.

If `SpeechRecognition` is unavailable, `BrowserSTTProvider.isSupported()` returns `false` and `FallbackTextInput` is shown automatically.

---

## 12. Accessibility

- Mic button must have `aria-label` that updates with state ("सुन रहे हैं" when listening)
- Transcript list uses `role="log" aria-live="polite"`
- Invoice confirmation buttons have clear focus rings
- All colour contrast meets WCAG AA at minimum

---

## 13. Dev Commands

```bash
# From repo root
pnpm install

# Start frontend in dev mode
cd apps/web && pnpm dev
# → http://localhost:5173

# Build for production
cd apps/web && pnpm build

# Preview production build
cd apps/web && pnpm preview

# Typecheck
pnpm typecheck
```

---

## 14. What to Ask the Dev Agent

Before starting F10 (live API wiring), confirm with the dev agent:
- Is `POST /api/intent` returning `ParsedIntent` correctly?
- Is `POST /api/invoices/draft` and `/confirm/:id` stable?
- What is the base URL in the Docker Compose setup?

Do not block on this — complete F1–F9 against mock data first.
