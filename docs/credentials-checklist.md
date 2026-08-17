# Credentials Checklist — PocketShield

Every secret lives in n8n credentials or environment variables. **Never** in workflow JSON, git, or chat.

## Have / will have

| # | Item | Where to get it | Cost | Needed in | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | n8n instance | n8n Cloud (n8n.io) or small VPS + Docker | Free trial / ~US$5 VPS | Phase 1 | ⬜ |
| 2 | Airtable API key + base ID | airtable.com → Account → API; base → API docs | Free tier | Phase 1 | ⬜ |
| 3 | Web-chat link / tunnel | n8n webhook URL or your chat widget host | Included with #1 | Phase 1 | ⬜ |
| 4 | Have I Been Pwned API key | haveibeenpwned.com/API/Key | ~US$3.50/mo | Phase 2 | ⬜ |
| 5 | OCR API key (for screenshots) | OCR.space (free tier) or vision LLM | Free tier OK | Phase 2 | ⬜ |
| 6 | LLM API key (optional, scam assist) | OpenAI/Anthropic/Google | Pay-per-use | Phase 2 | ⬜ |
| 7 | Razorpay account | razorpay.com (sign up, KYC) | Free (per-transaction fees) | Phase 3 | ⬜ |
| 8 | Instagram account | Existing | Free | Phase 4 | ⬜ |

## To decide

- **n8n Cloud vs. self-hosted VPS** — Cloud: fastest, ~US$20+/mo at scale, trial available. Self-hosted: ~US$5/mo VPS + Docker, more setup. MVP with 10–30 users: either works; self-hosted is cheaper.
- **OCR provider** — OCR.space free tier is fine for MVP screenshots.

## Storage rules

- All items above → password manager (e.g. Bitwarden/1Password).
- n8n: store as **Credentials** (not env vars in workflow JSON) where possible; env vars for base IDs.
- Never screenshot or paste tokens into the chat/DMs.