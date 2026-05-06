# Receipt Parser (Full‑Stack Take‑Home)

Upload a receipt → extract → correct → save. **Correction is the product.**

## Screenshots

**Empty state**

![Empty state](./screenshots/empty-state.png)

**Correction flow (editable receipt)**

![Correction flow](./screenshots/correction-flow.png)

## What did you build?

A complete full-stack Receipt Parser web app:

- **Upload** a JPG/PNG receipt image (with preview)
- **Extract** structured receipt data via **Gemini** (merchant, date, items, total)
- **Correct** the extracted data in a fast inline editor (merchant/date/items/total; add/remove rows)
- **Save** corrected receipts into **SQLite**
- **View history** of saved receipts in a simple table

## Tech stack

- **Frontend**: React + Vite + TypeScript + Tailwind CSS
- **Backend**: Node.js + Express + TypeScript
- **DB**: SQLite
- **AI**: Gemini API (Flash model)

## Architecture overview (pragmatic + clean)

### Frontend (`frontend/`)

- `src/pages/ExtractPage.tsx`: upload → extract → **correction-first editor** → save
- `src/components/ReceiptEditor.tsx`: inline editable receipt form + line items table
- `src/pages/ReceiptsPage.tsx`: receipts history table
- `src/lib/api.ts`: Axios client + API wrappers
- `src/types.ts`: shared UI types

### Backend (`backend/`)

- `src/routes/receipt.ts`: the 3 APIs (`/extract`, `/save`, `/receipts`)
- `src/services/gemini.ts`: Gemini call + prompt + JSON parsing/validation
- `src/utils/jsonExtract.ts`: **robust JSON cleanup** (strip fences, extract first JSON object, remove trailing commas)
- `src/validators/receiptSchemas.ts`: Zod schemas for validation
- `src/db.ts`: tiny SQLite helpers + table init
- `src/server.ts`: Express app + CORS + middleware

## API endpoints

### `POST /api/receipt/extract`

Multipart form upload:
- field: `image` (JPG/PNG)

Returns **JSON only**:

```json
{
  "merchant": "Dominos",
  "date": "2026-05-05",
  "items": [{ "name": "Pizza", "amount": 299 }],
  "total": 299
}
```

### `POST /api/receipt/save`

Body:

```json
{
  "merchant": "Dominos",
  "date": "2026-05-05",
  "items": [{ "name": "Pizza", "amount": 299 }],
  "total": 299
}
```

Returns:

```json
{ "id": 1 }
```

### `GET /api/receipts`

Returns saved receipts (most recent first):

```json
[
  {
    "id": 1,
    "merchant": "Dominos",
    "date": "2026-05-05",
    "items": [{ "name": "Pizza", "amount": 299 }],
    "total": 299,
    "created_at": "2026-05-06 17:00:00"
  }
]
```

## Setup & run locally

### 1) Install

From repo root:

```bash
npm install
```

### 2) Configure environment variables

Create:

- `backend/.env`
- `frontend/.env`

#### `backend/.env`

```env
GEMINI_API_KEY=YOUR_KEY_HERE
PORT=5174
SQLITE_FILE=./data.sqlite
# Optional (commonly needed if model names change over time)
GEMINI_MODEL=gemini-2.5-flash
```

#### `frontend/.env`

```env
VITE_API_BASE_URL=http://localhost:5174/api
```

> Note: Vite may move the frontend to a different port if 5173 is taken. The backend allows any `http://localhost:<port>` in dev to avoid CORS issues.

### 3) Run dev servers (frontend + backend together)

```bash
npm run dev
```

- Frontend: usually `http://localhost:5173` (or next available)
- Backend: `http://localhost:5174`

## Sample testing workflow

1. Open the frontend.
2. Upload a receipt image (JPG/PNG).
3. Click **Extract with AI**.
4. Edit merchant/date/items/total inline.
5. Click **Save receipt** (success toast appears).
6. Open **Saved receipts** to confirm persistence.

## Biggest tradeoffs (and why)

- **Correction UX > OCR perfection**: extraction can be wrong; the product is making fixes fast.
- **Items stored as JSON string**: simplest schema for a take-home; avoids premature normalization.
- **Minimal validation**: just enough guardrails (required merchant/date/total) without heavy form frameworks.
- **No auth / no multi-user**: keeps focus on the core loop.

## Where did you use LLMs?

- Only in **`POST /api/receipt/extract`**: the receipt image is sent to Gemini and the model returns structured JSON.

## Why Gemini Flash?

- **Fast** (low-latency) and **cost-effective** for “good enough” extraction where the user can correct.
- Strong multimodal capabilities for images.

## Handling malformed model output

Even when we ask for JSON-only, models can sometimes return:
- code fences (```json ... ```),
- leading/trailing text,
- minor JSON issues (like trailing commas).

Strategy:
- best-effort cleanup (`stripCodeFences`, extract first JSON object, remove trailing commas)
- then **strict schema validation** (Zod)
- if it still fails, return a **clear 502** with safe debug details (no secrets)

## What I’d improve with another week

- Better itemization: quantity, unit price, tax, discounts, currency.
- More robust date/total inference and confidence scores.
- A “compare with image” UI (highlight lines / quick-add from OCR).
- Background jobs + retries for flaky model calls.
- Tests (route tests + JSON parsing edge cases).
- Better receipts history (detail view, search, export).

## PM pushback (spec feedback)

- **“AI must return perfect structured data”**: in practice, extraction will always be imperfect across receipts.
  I’d push to measure success by **time-to-correct** and accuracy after correction, not raw OCR accuracy.
- **Model version lock-in**: model IDs change over time; allowing `GEMINI_MODEL` override prevents the app from breaking when providers retire models.

## Folder structure

```txt
receipt-parser/
  backend/
    src/
      db.ts
      env.ts
      index.ts
      server.ts
      routes/
        receipt.ts
      services/
        gemini.ts
      utils/
        HttpError.ts
        jsonExtract.ts
      validators/
        receiptSchemas.ts
      types/
        receipt.ts
    package.json
    tsconfig.json
    .env.example
  frontend/
    src/
      components/
        ReceiptEditor.tsx
        Toast.tsx
      lib/
        api.ts
      pages/
        ExtractPage.tsx
        ReceiptsPage.tsx
      App.tsx
      main.tsx
      index.css
      types.ts
    package.json
    tailwind.config.js
    postcss.config.js
    .env.example
  screenshots/
    empty-state.png
    correction-flow.png
  package.json
  .env.example
  .gitignore
```

## Final review checklist

- [ ] `backend/.env` exists and contains `GEMINI_API_KEY`
- [ ] `frontend/.env` exists and contains `VITE_API_BASE_URL=http://localhost:5174/api`
- [ ] `npm install` from repo root works
- [ ] `npm run dev` starts both servers
- [ ] Upload → Extract → Correct → Save works end-to-end
- [ ] `GET /api/receipts` shows saved receipts
- [ ] No secrets committed (`.env` is gitignored; `.env.example` has placeholders)

