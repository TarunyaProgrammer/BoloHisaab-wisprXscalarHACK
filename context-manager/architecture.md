# BoloHisaab — Architecture Reference

> This document records all significant architecture decisions and data flows.
> Agents must read this before proposing structural changes.

---

## System Overview

```
┌──────────────────────────────────────────────────────────────────┐
│  Browser (Chrome)                                                │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  React 18 + TypeScript + Vite                           │    │
│  │                                                         │    │
│  │  SpeechRecognition API ──► useConversation hook         │    │
│  │  SpeechSynthesis API  ◄──   (state machine)             │    │
│  │                              │                          │    │
│  │                         POST /api/intent                │    │
│  └──────────────────────────────│────────────────────────-─┘    │
│                                 │                                │
└─────────────────────────────────│────────────────────────────────┘
                                  │ HTTP (REST JSON)
┌─────────────────────────────────▼────────────────────────────────┐
│  Node.js 20 + Express + TypeScript  (apps/api)                   │
│                                                                  │
│  IntentService ──► Gemini Flash API (external)                   │
│       │            (fallback: MockIntentService if no key)       │
│       ▼                                                          │
│  InvoiceService                                                  │
│       │  ► Customer lookup                                       │
│       │  ► Product lookup + price resolution                     │
│       │  ► GST calculation (18% hardcoded for MVP)              │
│       │  ► Prisma → PostgreSQL 15                                │
│       │  ► pdf-lib → PDF buffer → disk                          │
│       ▼                                                          │
│  Express routes → JSON responses                                 │
└─────────────────────────────────────────────────────────────────-┘
                         │
                    PostgreSQL 15
                 (customers, products,
                  invoices, line_items)
```

---

## Key Architectural Constraints

### 1. LLM is an intent extractor only

The LLM (Gemini Flash) receives raw user text and returns a `ParsedIntent` JSON object.
It does **not**:
- Calculate prices or taxes
- Write to the database
- Decide confirmation state
- Fabricate missing product names or customer records

### 2. Financial calculations are deterministic backend logic

All arithmetic lives in `InvoiceService`. This is non-negotiable because:
- LLMs hallucinate numbers, especially with Devanagari/Hinglish input
- Financial records must be auditable and reproducible
- Backend prices override user-stated prices when they diverge >5%

### 3. Single-confirmation gate

An invoice is only written to the database when:
- Backend has a complete, validated `InvoiceDraft`
- The user has explicitly confirmed (voice "haan" / button click)
- `confirmed_by_user: true` is set by the backend controller, not by the LLM

### 4. Voice provider is an interface, not a dependency

`SpeechToTextProvider` and `TextToSpeechProvider` are interfaces.
Current implementations use the browser Web Speech API.
If they need to be swapped (e.g. for a Deepgram or ElevenLabs paid provider),
only the implementation file changes — not the hook, not the page, not the backend.

### 5. Keyless fallback is a first-class feature

`MockIntentService` must be functional, not a stub. It must:
- Handle at least 3 invoice commands
- Return valid `ParsedIntent` objects
- Allow the full invoice workflow to complete
- Be clearly labelled in the UI as "Demo Mode"

---

## Data Flow: Invoice Creation

```
1. User presses mic
2. BrowserSTTProvider.start() called
3. Web Speech API sends audio to Google's STT (browser-managed)
4. Interim results update transcript UI
5. Final transcript triggers STT.stop()
6. POST /api/intent { text, context }
7. IntentService.interpret(text, context)
   a. If GEMINI_API_KEY set → GeminiIntentService → Gemini Flash API
   b. Else → MockIntentService → hardcoded response
8. ParsedIntent returned to frontend
9. Frontend evaluates:
   a. intent === 'unknown' → "Maafi, dobara bolen" → back to IDLE
   b. customer or items missing → AWAITING_CLARIFICATION → speak question
   c. complete → POST /api/invoices/draft
10. Backend resolves customer_id, product_id from names
11. Backend calculates: subtotal, tax_amount, total
12. InvoiceDraft returned
13. Frontend state → READY_FOR_CONFIRMATION
14. TTS speaks: "₹11,800 ka invoice Gupta Enterprises ke liye. Confirm karein?"
15. User says "haan" or clicks Confirm
16. POST /api/invoices/confirm/:draftId
17. Backend sets status = CONFIRMED, generates PDF
18. Frontend state → INVOICE_CREATED
19. TTS speaks: "Invoice ban gaya!"
20. Transaction history refreshed
```

---

## Database Schema (ERD summary)

```
Customer
  id (PK)
  name
  phone?

Product
  id (PK)
  name
  unit_price
  unit

Invoice
  id (PK)
  customerId (FK → Customer)
  subtotal
  tax_rate
  tax_amount
  total
  status (DRAFT | CONFIRMED | CANCELLED)
  pdf_path?
  createdAt
  confirmedAt?

LineItem
  id (PK)
  invoiceId (FK → Invoice)
  productId (FK → Product)
  quantity
  unit_price  ← snapshot at time of invoice (immutable)
  subtotal
```

`unit_price` is stored as a snapshot on `LineItem`. If the product price changes later, historical invoices remain correct.

---

## Environment Configuration

```
# Backend (apps/api/.env)
GEMINI_API_KEY=          # Optional. Without it, MockIntentService is used
DATABASE_URL=            # PostgreSQL connection string
PORT=3001

# Frontend (apps/web/.env)
VITE_API_URL=http://localhost:3001
```

In Docker Compose, `DATABASE_URL` is set by the compose file (not `.env`) to point to the `db` service.

---

## Deployment (Hackathon)

| Target | Method |
|--------|--------|
| Local demo | `docker compose up` |
| Evaluator review | Public GitHub repo + `docker compose up` in README |
| Optional live link | Render.com or Railway free tier (bonus points only) |

The app must work from a fresh clone with only `GEMINI_API_KEY` populated in `.env`.
All other services (DB, API, Web) are wired by Docker Compose.
