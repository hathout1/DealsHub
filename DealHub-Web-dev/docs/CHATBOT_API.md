# Chatbot API (HF + Supabase + .NET)

Use this as the handoff for the Angular agent. All endpoints are non-streaming; each call returns a single JSON payload.

## Auth

- All endpoints require the existing bearer token.
- Admin route additionally requires role `Admin`.

## Endpoints

### POST /api/chatbot/query

- Purpose: run RAG flow (HF embedding + Supabase match + HF text generation) and return answer + offers + stats + suggestions.
- Request body:

```json
{
  "message": "string",         // required
  "language": "ar" | "en"      // optional; default "ar"
}
```

- Response body (shape from `ChatbotResponse`):

```json
{
  "message": "assistant reply",
  "offers": [{ "id": 123, "title": "string", "price": 0, "city": "string", "imageUrl": "string" }],
  "statistics": {
    "totalCount": 0,
    "byCity": { "Cairo": 5 },
    "byGovernorate": { "Giza": 2 }
  },
  "suggestions": ["string", "string"]
}
```

### GET /api/chatbot/history

- Purpose: fetch recent chat messages for the authenticated user.
- Query params: `page` (default 1), `pageSize` (default 10).
- Response: list of `ChatMessage` records ordered desc by `CreatedAt`.

### POST /api/admin/chatbot/reindex-offers (admin only)

- Purpose: run `IndexOffersAsync()` to (re)compute embeddings for all offers and upsert into Supabase `offer_embeddings`.
- Request: empty body.
- Response: `{ "message": "Reindex completed" }` (currently no counters; can extend if needed).
- When to run: initial backfill, after offer data changes, or after switching embedding models. Safe to rerun anytime; uses `resolution=merge-duplicates` in Supabase.

## Angular usage notes

- Add a `ChatService` with:
  - `query(message: string, language: 'ar' | 'en' = 'ar') => POST /api/chatbot/query`
  - `history(page = 1, pageSize = 10) => GET /api/chatbot/history`
- Rendering:
  - Assistant message: `response.message`
  - Offers list: `response.offers`
  - Stats: `response.statistics`
  - Quick prompts: `response.suggestions`
- Non-stream: just await the response; no SSE/chunk handling needed.

## Reindex guidance

- With few offers, it is fine to trigger now: call `POST /api/admin/chatbot/reindex-offers` once to populate `offer_embeddings`.
