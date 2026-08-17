"use strict";
const store = require("./store");
const { redact } = require("./redact");
const { analyze } = require("./scam");
const { lookupEmail } = require("./breach");

const TRIAL_DAYS = 7;
const EMAIL_CAP = 3;
const PAYMENT_LINK = "https://rzp.io/l/pocketshield-early-access";
const BOT_NAME = "PocketShield";

// ---------- helpers ----------

function now() {
  return new Date().toISOString();
}

function logCheck(userId, type, summary, riskLevel) {
  store.insert("checks", { user_id: userId, type, result_summary: summary, risk_level: riskLevel || null });
}

function statusOf(user) {
  if (!user) return "unknown";
  return "active"; // FREE plan for now — no paywall, no trial expiry
}

// ---------- conversation engine ----------

function handleMessage(sessionId, payload) {
  let user = store.findBy("users", (u) => u.session_id === sessionId);
  const { text = "", button = "", imageUrl = "" } = payload;
  const input = (text || "").trim();
  const messages = [];

  // ---- brand new user ----
  if (!user) {
    if (!input && !button) {
      messages.push({ type: "bot", text: `${BOT_NAME} 🛡️ Welcome! I watch your back so you don't get scammed, hacked, or doxxed.` });
      messages.push({ type: "bot", text: `What's your name?` });
      return messages;
    }
    // onboarding step 1: name
    user = store.insert("users", {
      session_id: sessionId,
      name: input,
      status: "trial",
      plan: "early_access",
      channel: "web-chat",
      onboard_step: "phone",
    });
    messages.push({ type: "bot", text: `Nice to meet you, ${input}! 📱 Your phone number?` });
    return messages;
  }

  // ---- onboarding: phone ----
  if (user.onboard_step === "phone") {
    const phone = input.replace(/[\s-]/g, "");
    if (!/^(\+91|91|0)?[6-9]\d{9}$/.test(phone)) {
      messages.push({ type: "bot", text: "That doesn't look like a valid Indian phone number. Try again (e.g. 9876543210)." });
      return messages;
    }
    store.update("users", user.id, { phone, onboard_step: "email" });
    messages.push({ type: "bot", text: "Got it! 📧 Now — the email(s) you want me to watch for breaches. You can add up to 3. Send me one, or type 'skip'." });
    return messages;
  }

  // ---- onboarding: email ----
  if (user.onboard_step === "email") {
    const emails = store.findAll("emails", (e) => e.user_id === user.id && e.status === "active");
    if (input.toLowerCase() === "skip" || emails.length >= EMAIL_CAP) {
      store.update("users", user.id, { onboard_step: "done" });
      messages.push({ type: "bot", text: `You're all set, ${user.name}! 🎉 PocketShield is completely FREE — no trial, no payment.` });
      messages.push({ type: "menu" });
      return messages;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input)) {
      messages.push({ type: "bot", text: "That doesn't look like a valid email. Try again (e.g. name@gmail.com)." });
      return messages;
    }
    store.insert("emails", { user_id: user.id, email: input.toLowerCase(), status: "active" });
    logCheck(user.id, "breach", `registered email ${input.toLowerCase()}`, null);
    if (emails.length + 1 >= EMAIL_CAP) {
      store.update("users", user.id, { onboard_step: "done" });
      messages.push({ type: "bot", text: `✅ Saved ${input}. That's ${EMAIL_CAP} emails — the max. You're all set! 🎉` });
      messages.push({ type: "menu" });
    } else {
      messages.push({ type: "bot", text: `✅ Saved ${input}. Add another (${emails.length + 1}/${EMAIL_CAP}) or type 'skip'.` });
    }
    return messages;
  }

  // ---- menu buttons ----
  switch (button) {
    case "scam":
      messages.push({ type: "bot", text: "Send me the message, link, or screenshot you're worried about. I'll analyze it instantly. 🔍" });
      store.update("users", user.id, { context: "scam" });
      return messages;
    case "redact":
      messages.push({ type: "bot", text: "Paste any text before putting it into ChatGPT/Gemini. I'll hide phone, Aadhaar, PAN, and bank numbers. 🧹" });
      store.update("users", user.id, { context: "redact" });
      return messages;
    case "emails":
      return handleEmails(user);
    case "pay":
      messages.push({ type: "bot", text: "PocketShield is currently 100% FREE. 🎉 No charges now or later — you keep everything: scam checks, text cleaning, breach alerts, and the weekly digest." });
      messages.push({ type: "bot", text: "Just tap the buttons below to use it!" });
      messages.push({ type: "menu" });
      return messages;
    case "help":
      messages.push({ type: "bot", text: "Here's how to use me 👇\n\n🔍 Scam Shield — paste a message or link, or send a screenshot.\n🧹 AI Privacy Guard — tap 'Clean text for AI', then paste text.\n🔔 Breach Monitor — tap 'My emails' to view or add up to 3.\n💳 Plan — currently 100% FREE. Spread the word! 💜" });
      messages.push({ type: "menu" });
      return messages;
    case "pay-confirm":
      // mock payment: user "paid" locally. Swap with Razorpay webhook in production.
      store.update("users", user.id, { status: "active" });
      store.insert("alerts", { user_id: user.id, type: "payment", message_sent: true, sent_at: now() });
      messages.push({ type: "bot", text: "✅ Payment verified! Your plan is ACTIVE (₹199/mo). Thank you for trusting " + BOT_NAME + "! 🙏" });
      messages.push({ type: "menu" });
      return messages;
  }

  // ---- context-driven ----
  if (user.context === "redact") {
    const { redacted, counts } = redact(input);
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    store.update("users", user.id, { context: null });
    if (total === 0) {
      logCheck(user.id, "redaction", "no PII found (counts: 0)", null);
      messages.push({ type: "bot", text: "I couldn't find any phone numbers, emails, Aadhaar, PAN, or bank numbers in that text. It looks safe to paste already. ✅" });
    } else {
      const lines = Object.entries(counts).map(([k, v]) => `${k}: ${v}`);
      logCheck(user.id, "redaction", `counts: ${lines.join(", ")}`, null);
      messages.push({ type: "bot", text: "Cleaned ✨ Here's your safe version:" });
      messages.push({ type: "bot", text: redacted });
      messages.push({ type: "bot", text: `🛡️ Hidden: ${lines.join(" · ")}\nYour original text was NOT stored. Only the counts are logged. 🔒` });
    }
    messages.push({ type: "menu" });
    return messages;
  }

  if (user.context === "scam" || input) {
    // default: anything else = scam check
    store.update("users", user.id, { context: null });
    const result = analyze(input);
    const riskCopy = {
      high: "🚨 LIKELY SCAM — High risk",
      medium: "⚠️ SUSPICIOUS — Medium risk",
      low: "✅ LOOKS OKAY — Low risk",
    };
    const reason = result.reasons.length ? result.reasons.join("; ") : "no obvious warning signs found.";
    logCheck(user.id, "scam", `risk=${result.risk}; reasons=${result.reasons.join(" | ") || "none"}; url=${result.url || "none"}`, result.risk);
    messages.push({ type: "bot", text: `${riskCopy[result.risk]}\n\n⚠️ ${reason}` });
    messages.push({ type: "bot", text: "🛡️ Never share OTPs, passwords, or UPI PINs — even with 'bank officials'. Block the number and report it." });
    if (result.risk === "high") messages.push({ type: "bot", text: "🔴 This looks like a scam. Please don't click any link or reply." });
    messages.push({ type: "bot", text: "Stay safe! This was logged for your weekly digest. ✅" });
    messages.push({ type: "menu" });
    return messages;
  }

  messages.push({ type: "bot", text: "I didn't quite get that. Try one of these:" });
  messages.push({ type: "menu" });
  return messages;
}

function handleEmails(user) {
  const emails = store.findAll("emails", (e) => e.user_id === user.id && e.status === "active");
  const messages = [];
  if (!emails.length) {
    messages.push({ type: "bot", text: "You're not monitoring any emails yet. Send me one to add (max 3)." });
  } else {
    messages.push({ type: "bot", text: `You're monitoring ${emails.length}/${EMAIL_CAP}:\n${emails.map((e) => "📧 " + e.email).join("\n")}` });
    messages.push({ type: "bot", text: "Send me a new email to add it, or type 'check' to run a breach check now." });
  }
  store.update("users", user.id, { context: "emails" });
  messages.push({ type: "menu" });
  return messages;
}

function handlePay(user) {
  const messages = [];
  const status = statusOf(user);
  if (status === "active") {
    messages.push({ type: "bot", text: "Your plan is ACTIVE. Thanks for being a supporter! 🛡️" });
  } else if (status === "trial") {
    messages.push({ type: "bot", text: "EARLY ACCESS · ₹199/mo\n\n🔍 Unlimited scam checks\n🧹 Unlimited text cleaning\n🔔 3 emails monitored\n📊 Weekly digest\n⚡ 24/7 automations\n\nCancel anytime. No questions." });
    messages.push({ type: "bot", text: `Pay link: ${PAYMENT_LINK}`, buttons: [{ label: "✅ I've paid — activate me", value: "pay-confirm" }] });
  } else {
    messages.push({ type: "bot", text: "This feature needs an active plan. Subscribe for ₹199/mo to keep PocketShield watching your back. 🛡️" });
    messages.push({ type: "bot", text: `Pay link: ${PAYMENT_LINK}`, buttons: [{ label: "✅ I've paid — activate me", value: "pay-confirm" }] });
  }
  return messages;
}

// ---------- scheduled jobs (callable via API or a timer) ----------

function runBreachChecks() {
  const results = [];
  const emails = store.findAll("emails", (e) => e.status === "active");
  for (const rec of emails) {
    const user = store.findBy("users", (u) => u.id === rec.user_id);
    if (!user || statusOf(user) === "blocked") continue;
    const breaches = lookupEmail(rec.email);
    store.update("emails", rec.id, { last_checked_at: now() });
    if (breaches && breaches.length) {
      const b = breaches[0];
      const msg = `🚨 NEW BREACH\n\nYour email was found in: ${b.Name}\nBreach date: ${b.BreachDate}\nExposed: ${b.DataClasses.join(", ")}\n\nDo this now →\n1) Change the password anywhere you reused it\n2) Turn on 2-Factor Authentication (2FA)\n3) Watch for phishing emails pretending to be this service`;
      store.insert("alerts", { user_id: user.id, type: "breach", message_sent: true, sent_at: now() });
      logCheck(user.id, "breach", `found in ${b.Name}`, "high");
      results.push({ sessionId: user.session_id, message: msg });
    } else {
      logCheck(rec.user_id, "breach", `no breach for ${rec.email}`, "low");
    }
  }
  return results;
}

function runWeeklyDigest() {
  const results = [];
  const users = store.findAll("users", (u) => statusOf(u) === "active" || statusOf(u) === "trial");
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  for (const u of users) {
    const emails = store.findAll("emails", (e) => e.user_id === u.id && e.status === "active");
    const recent = store.findAll("checks", (c) => c.user_id === u.id && new Date(c.created_at).getTime() >= weekAgo);
    const scams = recent.filter((c) => c.type === "scam");
    const redacts = recent.filter((c) => c.type === "redaction");
    const newBreaches = store.findAll("alerts", (a) => a.user_id === u.id && a.type === "breach" && new Date(a.sent_at).getTime() >= weekAgo);
    const breachLine = newBreaches.length
      ? `🔔 Breaches: ${newBreaches.length} new — check your alerts!`
      : `🔔 Breaches: 0 new · ${emails.length} email(s) monitored, all clean`;
    const msg = `📊 WEEKLY DIGEST\n\nYour week, ${u.name} — safe & sound 🛡️\n\n${breachLine}\n🔍 Scam checks: ${scams.length} done\n🧹 Texts cleaned: ${redacts.length}\n\n💡 Tip: Government will never call asking for OTP. If "RBI" or "customs" calls you — hang up.`;
    store.insert("alerts", { user_id: u.id, type: "digest", message_sent: true, sent_at: now() });
    results.push({ sessionId: u.session_id, message: msg });
  }
  return results;
}

module.exports = { handleMessage, runBreachChecks, runWeeklyDigest, PAYMENT_LINK, BOT_NAME };