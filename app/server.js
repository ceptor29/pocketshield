"use strict";
const http = require("http");
const fs = require("fs");
const path = require("path");
const bot = require("./lib/bot");

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");
const MIME = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png" };

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const route = url.pathname;

  // health check
  if (route === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true, name: bot.BOT_NAME }));
    return;
  }

  // chat API
  if (route === "/api/chat" && req.method === "POST") {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      try {
        const payload = JSON.parse(body || "{}");
        const sessionId = payload.sessionId || "demo-user";
        const replies = bot.handleMessage(sessionId, payload);
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ replies }));
      } catch (err) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  // scheduled jobs (curl-able: manual trigger)
  if (route === "/api/breach-check" && req.method === "POST") {
    const alerts = bot.runBreachChecks();
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ alertsSent: alerts.length, alerts }));
    return;
  }
  if (route === "/api/digest" && req.method === "POST") {
    const digests = bot.runWeeklyDigest();
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ digestsSent: digests.length, digests }));
    return;
  }

  // demo data reset
  if (route === "/api/reset" && req.method === "POST") {
    const store = require("./lib/store");
    for (const t of store.TABLES) store.save(t, []);
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  // static files
  let filePath = path.join(PUBLIC_DIR, route === "/" ? "index.html" : route);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not found");
    return;
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, () => {
  console.log("");
  console.log("  🛡️  PocketShield — local MVP");
  console.log(`  Open the chat:  http://localhost:${PORT}`);
  console.log(`  Manual triggers: POST /api/breach-check | POST /api/digest`);
  console.log(`  Reset demo data: POST /api/reset`);
  console.log("");
});