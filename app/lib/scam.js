"use strict";
const fs = require("fs");
const path = require("path");

const LEXICON_CSV = fs.readFileSync(
  path.join(__dirname, "..", "..", "schema", "scam-lexicon.csv"),
  "utf8"
);

function loadLexicon() {
  const lines = LEXICON_CSV.trim().split("\n").slice(1); // skip header
  return lines
    .filter((l) => l.trim())
    .map((l) => {
      const [keyword, category, weight] = l.split(",");
      return { keyword: keyword.trim().toLowerCase(), category: category.trim(), weight: parseFloat(weight) || 1 };
    });
}

const SUSPICIOUS_TLDS = /\.(xyz|top|click|ru|tk|buzz|club|vip|site|online|live)$/i;
const BRANDS = ["sbi", "icici", "hdfc", "axis", "kotak", "paytm", "phonepe", "gpay", "irctc", "amazon", "flipkart", "rbi", "aadhaar", "customs"];

function extractUrl(text) {
  const m = text.match(/https?:\/\/[^\s]+/gi);
  return m ? m[0] : "";
}

function assessDomain(url) {
  try {
    const host = new URL(url).hostname.replace(/^www\./i, "");
    const tldSuspicious = SUSPICIOUS_TLDS.test(host);
    const hasBrand = BRANDS.some((b) => host.toLowerCase().includes(b));
    const exactMatch = BRANDS.some((b) => host.toLowerCase() === `${b}.com` || host.toLowerCase() === `${b}.in` || host.toLowerCase() === `${b}.co.in`);
    const lookalike = hasBrand && !exactMatch;
    return { domain: host, tldSuspicious, lookalike, flag: tldSuspicious || lookalike };
  } catch {
    return { domain: "", tldSuspicious: false, lookalike: false, flag: false };
  }
}

function analyze(text, opts = {}) {
  const lower = (text || "").toLowerCase();
  const lexicon = loadLexicon();
  const matched = [];
  let score = 0;

  for (const entry of lexicon) {
    if (lower.includes(entry.keyword)) {
      score += entry.weight;
      matched.push(entry);
    }
  }

  const url = opts.url || extractUrl(text);
  let domain = null;
  if (url) domain = assessDomain(url);
  if (domain && domain.flag) score += 2;

  let risk = "low";
  if (score >= 3) risk = "high";
  else if (score >= 1) risk = "medium";

  const reasons = [];
  const cats = [...new Set(matched.map((m) => m.category))];
  if (cats.length) reasons.push(`matched scam keywords (${cats.join(", ")})`);
  if (domain && domain.flag) reasons.push(`suspicious domain ${domain.domain}`);
  if (domain && !domain.flag && url) reasons.push(`checked link (${domain.domain})`);

  return { score, risk, matched, domain, url, reasons, llmUsed: false, fallbackNote: null };
}

module.exports = { analyze, loadLexicon };