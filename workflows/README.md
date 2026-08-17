# n8n Workflows — Setup Guide

4 importable workflows for the 4 modules. Everything referencing a credential is marked `Skeleton` or `placeholder` and must be wired in the n8n UI during Phase 2.

## Import steps

1. In n8n, go to **Workflows** → **⋮** → **Import from File** → select each JSON in this folder.
2. Open each workflow and complete the placeholder nodes (see per-workflow notes below).
3. Add credentials under **Credentials** (see below), then click each node that references a credential and select it.
4. Activate the scheduled workflows (`01` and `04`) only after they're fully wired.

## Shared: SendMessage abstraction

Per the plan, ALL message sending is abstracted so a WhatsApp Business API bot can replace the web-chat later. In MVP, "send message" = POST to your chat widget backend (n8n chat widget / your wrapper), OR reply directly via the webhook's `responseNode`.

Recommended: create one shared **sub-workflow** `send-message` that takes `{ chatSessionId, message }` and returns the delivery result. Reference it from workflows 01, 03, 04, and the Scam Shield reply. When you move to WhatsApp, you edit ONLY this one workflow.

## Environment variables (set in n8n → Settings → Environment Variables)

| Variable | Used by |
| --- | --- |
| `AIRTABLE_BASE_ID` | All workflows (HTTP URL templates) |
| `AIRTABLE_API_KEY` | Airtable Bearer credential |
| `HIBP_API_KEY` | HIBP credential |
| `OCR_API_KEY` | 02 Scam Shield OCR node (Phase 2) |
| `LLM_API_KEY` | 02 Scam Shield optional LLM assist (Phase 2) |

## Credentials to create in n8n

| Credential | Type | Where |
| --- | --- | --- |
| Airtable Bearer | `HTTP Header Auth` (name=`Authorization`, value=`Bearer <AIRTABLE_API_KEY>`) | All workflows |
| HIBP v3 | `HTTP Header Auth` (name=`hibp-api-key`, value=`<HIBP_API_KEY>`) | 01 |
| OCR | provider-specific | 02 |
| LLM | provider-specific (OpenAI/Anthropic/etc.) | 02 |

## Per-workflow notes

### 01 — Breach Monitor
- `HIBP Breach Check`: HIBP returns **429** on rate limit — wire an **Error Trigger** on this node to retry with backoff (e.g. wait 5s→30s→60s). 404 = no breach, 200 = breaches.
- `Log Alert to Airtable` / `Log Check to Airtable`: build the body from upstream JSON (fields: `user_id`, `type`, `result_summary`, `risk_level`, `message_sent`).
- Send the alert via the shared `send-message` sub-workflow (replace the `Build Alert Message` output usage).

### 02 — Scam Shield
- `OCR Screenshot (placeholder)`: replace with a real HTTP Request to your OCR provider when `hasImage` is true. If OCR fails, reply asking for text.
- `Keyword Scoring`: fill `LEXICON` from the Airtable `ScamLexicon` table (fetch once, or per-run; keep `is_active=true` only).
- `Domain Check (placeholder)`: replace with a WHOIS/domain-age API. If it fails, keep keyword-only score and set a fallback note.
- `LLM Assist`: optional. Must be wrapped so failure falls back to the rule-based risk.
- `Build Reply`: send via `send-message` sub-workflow.

### 03 — AI Privacy Guard
- Self-contained — redaction regex lives in the `Redact PII` Code node and mirrors `config/redaction-rules.json`. Only the logging node needs the Airtable credential.

### 04 — Weekly Digest
- `Gather 7-Day Counts`: replace placeholders with real Airtable queries (Checks filtered by `user_id` and `created_at >= now-7d`, summed by type).
- `Compose Digest` rotates tips by `userId % tips.length` — extend `tips` array for more variety.
- Send via `send-message` sub-workflow.

## Security reminder

- No secrets in these JSON files — credentials are stored in n8n's credential store and referenced by ID.
- `result_summary` in Checks: **never** write full scam message content; matched keywords + risk level only.