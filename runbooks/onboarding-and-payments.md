# Onboarding, Payments & Activation — Runbook

## 1. Welcome / onboarding flow (first message from a new user)

Chat auto-detects a new session → runs:

1. Welcome message (2-line pitch) + module list (`config/bot-copy.json` → `welcome`).
2. Collects, in order: **name** → **phone** → **email(s)** (up to 3).
   - Create the Airtable Users row (status=`trial`, plan=`early_access`, channel=`web-chat`) after name+phone.
   - Create Emails rows as they're added (validate format, enforce cap of 3).
3. Confirms: "You're on a FREE 7-day trial. 🎉"
4. Shows the 4 menu buttons.

Data validation rules: name = 1–50 chars; phone = India format (`+91`/`91`/`0` optional + 10 digits, starts 6–9); email = standard regex; cap = 3.

## 2. Razorpay Payment Link — click-by-click setup

1. Go to https://dashboard.razorpay.com → sign up / log in (KYC needed for payout, but **not** to create payment links).
2. Left menu → **Payment Links** → **Create Payment Link**.
3. Fill:
   - **Amount:** `199` INR
   - **Type:** `Subscription` (frequency: Monthly) — or `One-time` if you prefer to bill monthly manually. For MVP, One-time at ₹199 is simplest.
   - **Label / Purpose:** `PocketShield – Early Access`
   - **Customer details:** leave blank (each user pays their own link).
   - **Payment expiry:** leave default.
   - **Notes:** add `plan=early_access` for reconciliation.
4. **Create** → copy the generated link (short, shareable). This is your `PAYMENT_LINK`.
5. Optionally enable **SMS/Email** receipts if you want auto-reminders.

> Your customers see a clean page with the ₹199 amount and the plan label. No dashboard access needed by them.

## 3. Manual activation runbook

1. User taps "💳 Pay ₹199 →" in chat → bot sends the payment link.
2. User pays. You receive a Razorpay notification (email + dashboard entry).
3. In Razorpay dashboard → **Payments** → find the ₹199 payment → verify payer (match name/phone you see on the payment with the Airtable user).
4. In Airtable `Users` → set that user's `status` = `active`.
5. Bot confirms to user: "✅ Payment received! Your plan is ACTIVE." (Can be a manual reply, or a workflow you trigger after flipping the status.)

**Runbook decision rule:** activate ONLY after a successful, matched payment. If payment fails/refunds → status stays `trial` until it expires, then `cancelled`.

## 4. Trial expiry & paywall behavior

- Scheduled workflow (daily): any user with `status=trial` and `created_at` older than 7 days → flip to `past_due` and send the "trial ending" message with the payment link.
- `past_due`: core module buttons still show the paywall copy (payment link + benefits + guarantee) instead of running. `/help` and welcome remain free.
- After 7 more days with no payment → `cancelled`. Optionally stop monitoring their emails.
- If they pay while `past_due` or `cancelled` → activate and resume.

## 5. Scaffolded webhook (for later automated activation)

Create a webhook workflow `payment-webhook` listening for Razorpay's `payment.authorized` event (Razorpay dashboard → **Settings** → **Webhooks** → add `https://<your-n8n>/webhook/razorpay` with the `payment.authorized` event, signing secret stored as an n8n credential). On event:
- Validate the signature (Razorpay uses `x-razorpay-signature` + your webhook secret).
- Find the user by phone/notes → set status `active`.
- Notify the user + log an Alert (type=`payment`).

Not required for MVP — the manual runbook above is the MVP path.