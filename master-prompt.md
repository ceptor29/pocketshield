You are an expert automation engineer and product builder. Build "PocketShield", an all-in-one personal security automation MVP for layman users in India, end to end: a shared web-chat link powered by n8n workflows, Airtable storage, and Razorpay payments, ready for 10–30 paying beta users recruited from Instagram.

PRODUCT PROMISE
"We run 24/7 automations so you don't get scammed, hacked, or doxxed."

TARGET USERS
Normal people in India (laymen, not techies) who worry about scams (UPI/KYC/refund fraud), data breaches, and leaking personal information when pasting text into AI tools or online forms. They will NOT install apps, will NOT type slash commands, and trust is the #1 selling obstacle.

SALES CHANNEL
Instagram bio + posts + DMs link to ONE shared chat link. That link is the entire product interface. It must work from any platform (Instagram, WhatsApp, YouTube, X, SMS) because it is a browser-based web chat, not a native bot. Never ask users to install anything.

MVP SCOPE — BUILD EXACTLY THESE 4 MODULES

1. Breach & Identity Monitor
- User registers 1–3 email addresses via the chat (button: "🔔 My emails"), with format validation and a hard cap of 3 per user.
- A scheduled workflow checks every monitored email daily against the Have I Been Pwned API v3 (breaches endpoint), respecting rate limits with backoff.
- On a new breach: send an alert naming the breach, the breach date, what data classes were exposed, and a 3-step "do this now" checklist (change the password anywhere it was reused, enable 2FA, watch for phishing referencing the breached service).
- Log every check and every alert.

2. Scam Shield (primary feature — lead with this in marketing)
- Any message, link, OR SCREENSHOT the user sends in the chat without a button click is treated as a scam-check request.
- Screenshots are handled via OCR (image → text) before analysis. This is mandatory: laymen forward screenshots of scam SMS/WhatsApp messages.
- Analysis pipeline:
  a. Keyword scoring against an India-specific scam lexicon (KYC, UPI, refund, lottery, "urgent", "blocked", "verify account", "OTP", "customs duty", "electricity bill", "job offer", "courier", "Aadhaar suspended", etc.). Store the lexicon as an editable list (Airtable table or CSV imported into workflow config) so the owner can tune it without editing workflow logic.
  b. If a URL is present: extract the domain and assess it via a domain-age/reputation API or heuristics (recently registered, suspicious TLD, lookalike spelling of bank/government brands).
  c. Optional: one LLM call to classify scam likelihood using the extracted signals. It MUST fall back to the rule-based score if the LLM call fails or times out.
- Output a risk level: Low / Medium / High.
- Reply format (plain language, no jargon): verdict ("Likely scam" / "Suspicious" / "Looks okay") + one-line reason + short safety advice ("Do NOT share OTPs, passwords, or UPI PINs...").
- Log the check with risk level and matched signals only — do NOT store the full message content.

3. AI Privacy Guard (Redaction)
- Trigger: user taps "🧹 Clean text for AI" then pastes text, or types the word "clean" followed by text.
- Detect and replace with tokens:
  - Indian mobile numbers (optional +91/91/0 prefix, 10 digits) -> [PHONE]
  - Email addresses -> [EMAIL]
  - Aadhaar-like numbers (12 digits, optionally spaced as 4-4-4) -> [AADHAAR]
  - PAN-like strings (5 uppercase letters + 4 digits + 1 uppercase letter) -> [PAN]
  - Bank account numbers (9–18 digits) -> [BANK_ACCOUNT]
  - IFSC codes (4 letters + 0 + 6 alphanumeric) -> [IFSC]
- Return the sanitized text plus a per-type count of what was redacted.
- NEVER store the original unredacted text; log only the counts.

4. Weekly Safety Digest
- A scheduled workflow runs once per week per active user.
- Message content: breach status per monitored email ("No new breaches" or "found in 1 new breach"), counts of scam checks and redactions in the last 7 days, and 1–2 rotating safety tips.
- Log the digest send.

DO NOT BUILD (explicit non-goals for this MVP — refuse scope creep)
- Money Safety Monitor (bank/UPI SMS alert parsing) — v2.
- Account Lockdown Helper (Google/Instagram OAuth security reviews) — v2.
- Family mode or multi-user dashboards.
- A custom web app or dashboard — Airtable views or a Notion page are the "dashboard" for now.
- A native WhatsApp/Telegram bot in MVP — the web-chat link is the interface. Design message-sending so a WhatsApp Business API bot can be swapped in later, but the MVP is the shared link.

TECH STACK (fixed)
- Interface: n8n's built-in chat widget (or a minimal one-page HTML chat wrapper) hosted on the same n8n instance or a tiny static host. One shareable URL. Buttons, not slash commands. Keep all message sending abstracted behind a "send-message" function/node so WhatsApp Business API can replace it later.
- Automation: n8n, self-hosted via Docker on a small VPS or n8n Cloud. Deliver every workflow as importable n8n JSON plus a README describing setup and environment variables.
- Database: Airtable with exactly these tables and fields:
  - Users: user_id (autonumber), telegram_chat_id (rename to chat_session_id), name, phone, plan (early_access), status (trial/active/past_due/cancelled), channel, instagram_handle, created_at
  - Emails: email_id, user_id (link), email, added_at, last_checked_at, status
  - Checks: check_id, user_id (link), type (breach/scam/redaction/digest), result_summary, risk_level, created_at
  - Alerts: alert_id, user_id (link), type, message_sent, sent_at
  - Plus a ScamLexicon table (keyword, category, weight) so the owner can tune scoring without touching workflow logic.
- Breach data: Have I Been Pwned API v3 (requires the owner's API key).
- Payments: Razorpay Payment Link named "PocketShield – Early Access" at ₹199/month. For the MVP, activation is manual: the owner verifies payment in the Razorpay dashboard and flips the user's status to active in Airtable. Also scaffold (but do not require) a webhook endpoint for later automated activation.
- Secrets: every token and key lives in n8n credentials or environment variables. Never hardcode secrets, never write them into workflow JSON, never commit them anywhere.

CHAT CONVERSATION SPEC (buttons, not commands)
- Welcome: 2-line pitch, list of what the bot does, the trial note, payment link, then onboarding hints.
- "🔍 Check a message": prompts user to paste a message/link or send a screenshot. Then runs Scam Shield.
- "🧹 Clean text for AI": prompts user to paste text. Then runs Privacy Guard.
- "🔔 My emails": view/add/remove up to 3 emails (guided flow).
- "📊 Weekly digest": show when the next digest arrives (info only).
- "💳 Upgrade / Pay": payment link + plan benefits + refund guarantee.
- "❓ Help": list what the bot does in plain words with one example each.
- Any other message/link/screenshot: run Scam Shield.
- Users with no active plan: polite paywall message with the payment link; welcome and help still work.

SECURITY & PRIVACY REQUIREMENTS
- Treat every webhook and API input as hostile: validate and sanitize before use.
- Store the minimum data possible. Never store passwords, OTPs, or full suspicious-message contents.
- Redact PII from all logs.
- Handle external API failures gracefully: HIBP rate limits trigger retry with backoff; if the domain-check API is down, fall back to keyword-only scoring and say so in the reply.
- Every workflow run writes a log row to Checks with a result summary and error details when something fails.

EXECUTION PLAN — build in these 4 phases and STOP after each phase to show the owner what was built and what is needed next:

Phase 1 – Foundations: n8n instance running, shared chat link live, Airtable base with the exact schema above (give click-by-click setup steps or an automation script), credentials checklist, empty workflow skeletons, and a simple user-flow diagram.
Phase 2 – Core workflows: all 4 module workflows working end-to-end with the owner as the test user. Include test cases: one known-breached test email, three sample scam messages (UPI refund, KYC-block, lottery), one clean message, and one redaction sample containing a phone number, email, Aadhaar-like and PAN-like strings.
Phase 3 – Onboarding & payments: the full welcome/onboarding flow, the Razorpay Payment Link (guide the owner through creating it), the manual activation runbook, and paywall behavior for unpaid users.
Phase 4 – Pilot hardening: logging review, error-handling pass, false-positive tuning of the scam lexicon, bot message copy polish, a short in-bot feedback survey flow, and a one-page pilot runbook for recruiting and onboarding 10–30 Instagram beta users.

WHAT TO ASK THE OWNER FOR — only when needed, one batch at a time, with exact click-by-click instructions if not provided:
- Choice of n8n Cloud vs. self-hosted VPS
- Airtable API key and base ID
- Have I Been Pwned API key
- Razorpay account (no secrets needed for a Payment Link)
- Any domain/tunnel the owner wants for the web-chat link

DEFINITION OF DONE (MVP)
- All 4 modules work end-to-end in the chat against real APIs.
- A real payment-and-activation flow exists.
- All workflows are exported as JSON with a README.
- No secrets are hardcoded anywhere.
- The pilot runbook is ready.

Start with Phase 1 now. Before building anything, confirm your understanding of the scope in exactly 5 bullet points and list the first batch of things you need from the owner.