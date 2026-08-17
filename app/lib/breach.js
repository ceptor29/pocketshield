"use strict";

// LOCAL MOCK breach database.
// Swapping in the real Have I Been Pwned v3 API is a one-file change:
// replace lookupEmail() to call https://haveibeenpwned.com/api/v3/breachedaccount/<email>
// with header `hibp-api-key: <KEY>`. 200 = breaches, 404 = none, 429 = rate limit (retry w/ backoff).

const MOCK_BREACHES = {
  "test@example.com": [
    {
      Name: "MockDataLeak 2024",
      BreachDate: "2024-06-15",
      DataClasses: ["Email addresses", "Passwords", "Names", "Phone numbers"],
    },
  ],
  "priya@gmail.com": [
    {
      Name: "SampleStore Breach",
      BreachDate: "2025-03-02",
      DataClasses: ["Email addresses", "Names", "Physical addresses"],
    },
  ],
};

function lookupEmail(email) {
  return MOCK_BREACHES[email.toLowerCase()] || null;
}

module.exports = { lookupEmail };