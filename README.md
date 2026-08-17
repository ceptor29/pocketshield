# PocketShield

PocketShield is an all-in-one personal security automation MVP for layman users in India: scam detection, AI privacy redaction, and breach monitoring from a single web-chat link — no app install.

> "We run 24/7 automations so you don't get scammed, hacked, or doxxed."

## What it does

A single shared chat link where users can:

| Module | User does | Bot does |
| --- | --- | --- |
| 🔍 Scam Shield | Paste/forward a message, link, or screenshot | Returns verdict: Likely scam / Suspicious / Looks okay + reason + safety advice |
| 🧹 AI Privacy Guard | Paste text before putting it into ChatGPT/Gemini | Returns cleaned text with `[PHONE]`, `[EMAIL]`, `[AADHAAR]`, `[PAN]`, `[BANK_ACCOUNT]`, `[IFSC]` tokens + per-type counts |
| 🔔 Breach Monitor | Adds up to 3 emails | Checks against breach data; alerts with a "do this now" checklist on a new breach |
| 📊 Weekly Digest | Nothing | Weekly summary: breach status, activity counts, safety tips |

## Stack

- **App (this repo):** zero-dependency Node.js HTTP server + vanilla JS web-chat UI. No install, no build step — `node server.js` and it runs.
- **Production plan:** n8n workflows (`workflows/`), Airtable schema (`schema/`), Razorpay payments (₹199/month, manual activation). See the plan docs.

## Getting started

Requires Node.js 18+.

```bash
cd app
node server.js
```

Open http://localhost:3000. Type your name to onboard, then use the buttons or just paste any suspicious message/link.

Manual triggers (curl-able):
- `POST /api/breach-check` — run breach checks now
- `POST /api/digest` — send weekly digests now
- `POST /api/reset` — wipe demo data (`app/data/`)

## Features

- **Scam Shield** — India scam lexicon scoring (KYC/UPI/refund/lottery/courier), suspicious-domain heuristics, plain-language verdict + safety advice. Logs matched signals only — never full message content.
- **AI Privacy Guard** — regex redaction for Indian phone numbers, emails, Aadhaar, PAN, bank accounts, IFSC → `[TOKEN]` replacement + per-type counts. Original text is never stored.
- **Breach Monitor** — 3-emails-per-user cap, daily checks (mock breach DB ships; swap `app/lib/breach.js` for the Have I Been Pwned v3 API — one-file change).
- **Weekly Digest** — per-user 7-day summary with rotating safety tips.
- Onboarding flow (name → phone → emails), menu buttons, no paywall in the local MVP.

## Project structure

```
pocketshield/
├── app/
│   ├── server.js              ← zero-dependency HTTP server (:3000)
│   ├── lib/
│   │   ├── bot.js             ← conversation engine (onboarding, modules)
│   │   ├── scam.js            ← lexicon + domain scoring
│   │   ├── redact.js          ← PII regex redaction
│   │   ├── breach.js          ← mock HIBP (swap for real API here)
│   │   └── store.js           ← JSON-file storage (app/data/, git-ignored)
│   └── public/index.html      ← web-chat UI
├── config/                    ← bot copy + redaction rules (editable)
├── schema/                    ← Airtable schema + scam lexicon CSV
├── workflows/                 ← n8n production workflows (importable JSON)
├── runbooks/                  ← onboarding/payments + pilot runbook
├── docs/                      ← credentials checklist, user flow, Android plan
└── tests/test-cases.md        ← the required test samples
```

## Status

- **Local MVP (this repo):** complete — all 4 modules work end-to-end in the chat.
- Next: n8n/Airtable/Razorpay production wiring (Phases 1–4 in the plan docs), then Android packaging (`docs/android-app-plan.md`).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). All participants must follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Security

See [SECURITY.md](SECURITY.md). Report vulnerabilities privately — never in public issues.

## License

[MIT](LICENSE) © 2026 ceptorboss