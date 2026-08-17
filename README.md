# PocketShield

All-in-one personal security automation for layman users in India.

> "We run 24/7 automations so you don't get scammed, hacked, or doxxed."

## What it does

A single shared chat link (no app install) where users can:

| Module | User does | Bot does |
| --- | --- | --- |
| 🔍 Scam Shield | Paste/forward a message, link, or screenshot | Returns verdict: Likely scam / Suspicious / Looks okay + reason + safety advice |
| 🧹 AI Privacy Guard | Paste text before putting it into ChatGPT/Gemini | Returns cleaned text with `[PHONE]`, `[EMAIL]`, `[AADHAAR]`, `[PAN]`, `[BANK_ACCOUNT]`, `[IFSC]` tokens + per-type counts |
| 🔔 Breach Monitor | Adds up to 3 emails | Checks daily against Have I Been Pwned; alerts with a "do this now" checklist on a new breach |
| 📊 Weekly Digest | Nothing | Sunday summary: breach status, weekly activity counts, rotating safety tips |

Plus: **7-day free trial → ₹199/month** via Razorpay Payment Link → manual activation.

## Tech stack

- **Interface:** shared web-chat link (n8n chat widget) — works from any platform (Instagram bio, WhatsApp, YouTube, X). WhatsApp-native bot = v2.
- **Automation:** n8n (Cloud or self-hosted Docker). All workflows exported as JSON in `workflows/`.
- **Storage:** Airtable (schema in `schema/`).
- **External APIs:** Have I Been Pwned v3 (breaches), domain-age/reputation check (heuristics fallback), optional LLM assist with rule-based fallback.
- **Payments:** Razorpay Payment Link (₹199/month, manual activation for MVP).

## Folder layout

```
pocketshield/
├── README.md                      ← this file
├── master-prompt.md               ← revised layman-first master prompt (copy-paste)
├── schema/
│   ├── airtable-schema.md         ← exact tables/fields + click-by-click setup
│   └── scam-lexicon.csv           ← editable India scam keyword lexicon
├── config/
│   ├── redaction-rules.json       ← regex patterns for PII detection
│   └── bot-copy.json              ← all bot message copy (editable)
├── workflows/
│   ├── 01-breach-monitor.json
│   ├── 02-scam-shield.json
│   ├── 03-privacy-guard.json
│   ├── 04-weekly-digest.json
│   └── README.md                  ← import + env var + credential setup
├── tests/
│   └── test-cases.md              ← the 6 required test samples
├── runbooks/
│   ├── onboarding-and-payments.md ← /start flow, Razorpay guide, manual activation
│   └── pilot-runbook.md           ← Instagram recruitment + launch copy + DM script
└── docs/
    ├── credentials-checklist.md
    └── user-flow.md
```

## Build phases (from the plan)

1. **Phase 1 – Foundations:** n8n running, chat link live, Airtable base created, credentials checklist, workflow skeletons.
2. **Phase 2 – Core workflows:** all 4 modules working end-to-end with you as the test user.
3. **Phase 3 – Onboarding & payments:** full onboarding, Razorpay link, manual activation, paywall.
4. **Phase 4 – Pilot hardening:** logging review, error handling, lexicon tuning, copy polish, feedback survey, pilot runbook.

## Security basics

- No passwords/OTPs stored anywhere. Scam messages logged as signals only (risk level + matched keywords), never full content.
- Redaction logs only counts; original unredacted text is never stored.
- All secrets live in n8n credentials or environment variables — never in workflow JSON.
- Treat every webhook/API input as hostile: validate and sanitize.