"use strict";
const fs = require("fs");
const path = require("path");

const RULES = JSON.parse(
  fs.readFileSync(path.join(__dirname, "..", "..", "config", "redaction-rules.json"), "utf8")
);

function redact(text) {
  const counts = {};
  let out = text;

  for (const key of RULES.processing_order) {
    const rule = RULES.patterns[key];
    const re = new RegExp(rule.regex, "g");
    const matches = out.match(re) || [];
    if (matches.length > 0) {
      counts[key] = matches.length;
      out = out.replace(re, RULES.replacement_tokens[key]);
    }
  }

  return { redacted: out, counts };
}

module.exports = { redact };