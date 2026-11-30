# BoloHisaab

> Voice-first invoicing for Indian small businesses. Speak in Hindi or Hinglish — get a confirmed, persisted invoice with PDF.

## Quick start

```bash
# 1. Add your Gemini API key (optional — app runs in demo mode without it)
cp .example.env .env
# edit .env and set GEMINI_API_KEY=your_key

# 2. Start everything with Docker
docker compose up --build

# Frontend → http://localhost:5173
# API      → http://localhost:3001/api/health
```

## Local development (no Docker)

```bash
pnpm install

# Start API + frontend in parallel
pnpm dev

# Or individually:
pnpm --filter api dev    # port 3001
pnpm --filter web dev    # port 5173

# Database
pnpm db:migrate          # run migrations
pnpm db:seed             # seed sample customers + products
```

## Demo workflow

1. Open **http://localhost:5173**
2. Click the microphone button (🎤)
3. Say: **"Gupta Enterprises ke liye paanch ceiling fan ka invoice bana do"**
4. The app understands, asks for clarification if needed, and shows the draft
5. Say **"haan confirm karo"** or click the Confirm button
6. Invoice is saved. Download the PDF.

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript + Vite + Tailwind |
| Voice | Browser Web Speech API (Hindi `hi-IN`) |
| AI | Gemini 1.5 Flash — intent extraction only |
| Backend | Node.js 20 + Express + TypeScript |
| Database | PostgreSQL 15 + Prisma |
| PDF | pdf-lib |
| Deploy | Docker Compose |

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `GEMINI_API_KEY` | No | Enables AI intent mode. Without it, demo mode is used. |
| `DATABASE_URL` | Yes (auto in Docker) | PostgreSQL connection string |
| `PORT` | No (default 3001) | API server port |
| `VITE_API_URL` | No (proxied in dev) | Frontend → API base URL |

## Architecture

```
Browser → Web Speech API (STT) → React → POST /api/intent
                                              ↓
                                    Gemini Flash (or Mock)
                                              ↓
                                    POST /api/invoices/draft
                                              ↓
                                    PostgreSQL + pdf-lib
                                              ↓
                                    GET /api/invoices/:id/pdf
```

The LLM only extracts intent. All prices, taxes, and calculations happen in the backend.

## Project structure

```
apps/
  api/      Node.js Express backend
  web/      React Vite frontend
packages/
  shared/   TypeScript types shared by both apps
context-manager/  Agent instructions and architecture docs
```
