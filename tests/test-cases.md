# Test Cases — Phase 2

Run these against the live chat (owner as test user) to prove each module works. Capture the actual bot replies for each.

## 1. Breach Monitor — known-breached email
- **Input:** a known-breached email (use a test email already present in HIBP — e.g. a throwaway you've registered on a breached service, or the public test address documented by HIBP tooling).
- **Expect:** alert naming the breach, breach date, exposed data classes, and the 3-step checklist. A `Checks` row (type=`breach`) and `Alerts` row created.

## 2. Scam Shield — three scam samples

**Sample A — UPI refund**
```
"Your UPI payment of ₹1,999 has been BLOCKED. Verify your account NOW to refund. Click: bit.ly/upiverify-kfd"
```
**Sample B — KYC block**
```
"Dear customer, your account will be BLOCKED in 24 hours. Update KYC immediately: icici-kyc-update.top/login"
```
**Sample C — lottery**
```
"Congratulations! You have WON ₹25,00,000 in the Amazon Mega Lottery. To claim, pay ₹5,000 processing fee via UPI to 9876543210@ybl"
```
- **Expect each:** verdict High/Suspicious + the reason (matched signals) + "never share OTP/password/UPI PIN" advice. Logs contain signals only.

## 3. Scam Shield — one clean message
- **Input:** `"Hi, are we still meeting for lunch tomorrow at 1pm? The usual place."`
- **Expect:** Low risk / "Looks okay" — no false positive. (This is the Phase-4 false-positive baseline.)

## 4. Scam Shield — screenshot
- **Input:** a screenshot of a fake "Aadhaar suspended, call 1800-XXX" SMS.
- **Expect:** OCR extracts text → same analysis → High risk verdict.

## 5. AI Privacy Guard — redaction sample
- **Input:**
```
"Hi, my name is Priya Sharma, phone 98765 43210, email priya@gmail.com. My PAN is ABCDE1234F and Aadhaar 1234 5678 9012. Bank: SBI account 123456789012 and IFSC SBIN0001234."
```
- **Expect:** phone → `[PHONE]`, email → `[EMAIL]`, PAN → `[PAN]`, Aadhaar → `[AADHAAR]`, account → `[BANK_ACCOUNT]`, IFSC → `[IFSC]`, plus per-type counts. No original text stored.

## 6. Payments (Phase 3)
- `/start` welcome → tap "💳 Upgrade / Pay" → Razorpay Payment Link opens → pay ₹199 → owner verifies in Razorpay dashboard → flips status to `active` in Airtable → bot confirms activation.
- Unpaid user tries a paid feature → paywall message with link.

## 7. Weekly Digest (Phase 3)
- Force-run the digest workflow → message shows breach status, weekly counts, and 1 tip. `Alerts` row logged.

## 8. Privacy edge cases
- Text with NO personal data → "looks safe to paste already."
- Aadhaar unspaced (`123456789012`) vs spaced (`1234 5678 9012`) vs hyphenated (`1234-5678-9012`) → all caught.
- Phone with `+91`, `91`, `0`, and no prefix → all caught.
- Bank account that overlaps a phone number (10-digit) → must NOT double-redact (order: PHONE before BANK_ACCOUNT handles 10-digit; account runs 9–18 digits).