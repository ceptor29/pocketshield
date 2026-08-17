# User Flow — PocketShield

## High-level

```
[Instagram bio / post / DM]
          │  tap shared chat link
          ▼
┌────────────────────────────┐
│  WEB CHAT (browser, any    │
│  platform — no app install)│
└────────────────────────────┘
          │
          ▼
┌──────────────────────────────────────────────┐
│ WELCOME (name → phone → up to 3 emails)      │
│ status = trial · 7-day free trial            │
└──────────────────────────────────────────────┘
          │  menu buttons
          ▼
┌────────────┬──────────────┬────────────┬──────────────┐
│ 🔍 Scam    │ 🧹 Clean     │ 🔔 My      │ 💳 Upgrade / │
│ Shield     │ text for AI  │ emails     │ Pay          │
│            │ (Redact)     │ (Breach)   │              │
└─────┬──────┴──────┬───────┴─────┬──────┴──────┬───────┘
      │             │             │             │
      ▼             ▼             ▼             ▼
[text/link/  [paste text]  [add/remove  [trial end  [7 days]
 screenshot]              up to 3]     → paywall]  → weekly
      │             │       │             │        digest
      ▼             ▼       ▼             ▼        (scheduled)
[verdict:    [sanitized  [daily HIBP  [Razorpay   ┌──────────┐
 scam/safe]  + counts]   check →      Payment     │ User taps │
      │             │     alert +    Link]       │ pay link  │
      ▼             ▼     checklist   │           └────┬─────┘
[log signals] [log counts]│            ▼               ▼
                           ▼      [manual verify in    [Razorpay
                        [alert]   Razorpay dashboard]  dashboard]
                                     │
                                     ▼
                          [flip status=active in Airtable]
                                     │
                                     ▼
                          [bot: "plan ACTIVE" ✅]
                                     │
                                     ▼
                          [weekly digest continues]
```

## The 4 modules at a glance

| Module | Trigger | External call | Output |
| --- | --- | --- | --- |
| Scam Shield | any message/link/screenshot | lexicon + domain check + (optional) LLM | verdict + reason + advice |
| Privacy Guard | "clean: <text>" or button | none (local regex) | sanitized text + counts |
| Breach Monitor | daily schedule | HIBP v3 | alert + 3-step checklist |
| Weekly Digest | weekly schedule | Airtable counts | summary message |

## Paywall rule

```
status = trial (≤7d)  → full features
status = past_due     → paywall on modules, welcome/help free
status = active       → full features
status = cancelled    → no monitoring, welcome/help free
```

## Data write path (every action logs)

```
action → Checks (type, result_summary, risk_level, created_at)
alert  → Alerts (type, message_sent, sent_at)
```
No passwords, OTPs, or full message content are ever stored.