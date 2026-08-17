# Android App — Plan (do this later)

Goal: package PocketShield as an installable Android app.

## Reality check (why it's not "just an APK")

- The app = `server.js` (backend + JSON file storage) + web chat UI (`app/public/index.html`).
- `lib/*.js` uses Node (`require`, `fs`) — cannot run inside an APK as-is.
- Storage is `data/*.json` files — no filesystem like that on Android.
- "Real-time" alerts have **no push channel** — nothing can reach the phone until the app is opened.
- Breach checking (real HIBP) needs an API key server-side — keys cannot be hidden inside an APK.

## Recommended route: WebView wrapper (Capacitor)

Fastest path to a real installable APK. The server keeps running somewhere (PC for testing, VPS for real users); the app talks to it over the internet.

### Prerequisites

1. Node.js (have it — v24).
2. Android Studio + Android SDK (ANDROID_HOME set). **Check: not installed yet.**
3. Java 17 (bundled with Android Studio).
4. Emulator or a physical Android phone (enable Developer Options + USB debugging).

### Steps

1. **Install Capacitor + CLI**
   ```
   cd E:\git-repos\sentinel-one
   npm init -y
   npm install @capacitor/core @capacitor/cli
   npx cap init "PocketShield" com.pocketshield.app --web-dir=app/public
   npx cap add android
   ```

2. **Make the chat reachable from the app**
   - The web chat calls `/api/chat` (same-origin). On a phone that means `http://localhost:3000` = the phone itself.
   - Point the app at the server's real address. Options:
     - **Testing:** run `server.js` on the PC, allow port 3000 through Windows Firewall, reach it from the phone via `http://<PC-LAN-IP>:3000` (PC and phone on same Wi-Fi). Get LAN IP with `ipconfig`.
     - **Real users:** host `server.js` on a VPS with a domain + HTTPS, then point the app at `https://yourdomain.com`.
   - Change the API base in `app/public/index.html` (currently hardcoded relative `/api/...`). Make it a config value, e.g. `const API_BASE = "http://192.168.1.10:3000";` and use `` `${API_BASE}/api/chat` ``.

3. **Allow cleartext (HTTP) traffic for local testing** in `android/app/src/main/AndroidManifest.xml`:
   ```xml
   <application android:usesCleartextTraffic="true" ...>
   <uses-permission android:name="android.permission.INTERNET"/>
   ```
   Remove `usesCleartextTraffic` once on HTTPS.

4. **Build the APK**
   ```
   npx cap sync
   cd android
   .\gradlew assembleDebug
   ```
   APK lands at `android/app/build/outputs/apk/debug/app-debug.apk`.

5. **Install** on phone (transfer the APK) or run in emulator.

### Issues you will hit

- **Sideload warning:** Android warns about "unknown sources" and Play Protect may flag the unsigned APK. For a security product this is a poor look — a Play Store release (signed APK, $25 one-time dev account) is the legit path for real users.
- **Android-only:** no iPhone. iOS needs a Mac + Apple developer account.
- **Push ("real-time"):** not present today. Needs Firebase Cloud Messaging (FCM) added to the app + server-side code to send alerts. Until then, "real-time" means the app shows alerts when the user opens it and triggers `/api/breach-check`.
- **Shared session:** the web chat uses localStorage for the session ID. On Android, use the Capacitor Preferences plugin instead so each install gets a stable ID. No real auth — fine for MVP.

## Later upgrades (if this route works out)

- **FCM push notifications** for breach alerts and weekly digests.
- **On-device logic:** port `scam.js` + `redact.js` (pure JS, no fs) into the app so Scam Shield + Privacy Guard work offline, without the server.
- **Play Store release:** sign the APK, fill data-safety form (a security app must be transparent about what it collects).
- **HTTPS + VPS host** for `server.js` before any real users install the app.

## Decisions to make later (when you pick this up)

- [ ] PC-local testing only, or VPS hosting from the start?
- [ ] Sideload the APK, or go straight for Play Store release?
- [ ] Include FCM push in v1, or ship without and add it later?

## Time estimate

- WebView APK working against a local server: ~half a day (mostly Android SDK setup).
- Add HTTPS + VPS hosting: ~1 day.
- Add FCM push: ~1–2 days.