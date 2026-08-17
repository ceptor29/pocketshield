# Pilot Runbook — Recruiting 10–30 Beta Users from Instagram

## Goal
Recruit 10–30 early-access users (₹199/mo or trial) from Instagram, onboard them, and collect feedback in 4 weeks.

## Positioning (what we sell, not what it is)
Lead with **Scam Shield** (UPI/refund/KYC fraud) — that's the pain laymen feel. Breach monitor + redaction are the bonus. Never lead with "data breach monitoring" — laymen don't care until it happens to them.

## 1. Launch post copy (English, short — Indian Instagram style)

> 🛡️ UPI payments blocked? "RBI" calling about your Aadhaar? Amazon "lottery" wins?
>
> Scams are getting smarter — and they target YOU, not techies.
>
> I built PocketShield — a personal security bot that works in your phone's browser, no app install:
>
> 🔍 Forward any scam message/screenshot → instant "Scam or safe?" verdict
> 🧹 Clean your text before pasting into ChatGPT — hides phone/Aadhaar/PAN
> 🔔 Checks your emails daily against leaked-data lists
> 📊 Weekly safety digest
>
> 7-day free trial. Then ₹199/month. Cancel anytime.
>
> 🎁 Only 20 early-access spots at this price. DM me "SAFE" to get your link.
>
> #UPIscam #KYCfraud #onlinescam #AadhaarScam #onlinefraudIndia

## 2. DM onboarding script

> Hi [name]! Thanks for reaching out. 🛡️
> Here's your free 7-day trial of PocketShield: [PAYMENT_LINK]
>
> After the trial it's ₹199/month — cancel anytime.
>
> 3 things to try in the next 2 minutes:
> 1. Forward me any scam SMS or WhatsApp message you've received (or a screenshot)
> 2. Add an email you're worried about: tap "🔔 My emails"
> 3. Paste some text with your phone number into "🧹 Clean text for AI"
>
> Any questions — just reply here! 😊

## 3. Outreach tactics

- **Your own account:** bio link = chat link. Pin a "Try it free" post. Post 3–4x/week (real scam examples, anonymized).
- **Story swipe-up / link sticker:** short demo clip of the verdict reply.
- **Reels hook:** "A scam message just tried to steal this person's money — watch the bot catch it."
- **Comment outreach (low volume, high relevance):** on posts about UPI scams/KYC fraud, reply "This is exactly what my free bot catches — link in bio." (Keep volume low to avoid shadowban.)

## 4. Track signups

In Airtable Users, record `channel` + `instagram_handle` per user. Aim for: DM → trial → pay conversion ≥ 40% within 7 days.

## 5. Feedback loop (from Phase 4)

- After 5–7 days, bot sends the 1–5 rating, then asks: "What feature did you use most?" / "What felt confusing?" / "One thing you wish it did?"
- Talk to 3–5 users directly (voice note/call).
- Log everything to the Checks table (type=`feedback`) — no PII in the message.

## 6. Weekly pilot checkpoints

| Week | Check |
| --- | --- |
| 1 | # trial signups, # who did first scam check |
| 2 | # who paid, # who hit paywall |
| 3 | Scam lexicon false positives (from user flags), slow replies |
| 4 | Pay → active conversion, churn, one feature to double down on |

## 7. Guardrails

- Never post a user's real messages/screenshots without explicit written permission — always anonymize.
- Reply to every DM within a few hours; activation is manual, so keep a daily Razorpay→Airtable check habit.
- If a user pays but isn't activated within 24h, refund them — goodwill is everything in a trust product.