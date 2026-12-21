# MAILDO — Undo Send Chrome Extension

**MAILDO** is a Manifest V3 Chrome extension that intercepts outgoing emails across popular webmail clients and holds them for a customizable countdown delay so you can undo mistakes before the email ever leaves your browser.

## Supported Webmail Clients
- **Gmail** (`mail.google.com`)
- **Outlook Web** (`outlook.live.com`, `outlook.office.com`, `outlook.office365.com`)
- **Yahoo Mail** (`mail.yahoo.com`)
- **Proton Mail** (`mail.proton.me`)

## Features
- **Customizable Undo Delay**: Pick from presets (`5s`, `10s`, `15s`, `30s`, `60s`) or dial any delay from `3s` to `120s` (extending well beyond Gmail's built-in 30s limit).
- **Interactive Countdown Toast**:
  - **Undo Send**: Cancels sending immediately and keeps your compose draft open and focused.
  - **+10s**: Adds 10 extra seconds if you need a moment to double-check an attachment or recipient.
  - **Send Now**: Skips the remaining countdown and sends right away.
- **Shortcut Protection**: Intercepts both Send button clicks and `Ctrl+Enter` / `Cmd+Enter` keyboard shortcuts.
- **Tab-Close Guard**: Warns you before closing a tab while an email is still counting down.
- **Per-Provider Controls & Stats**: Enable/disable per webmail provider and track how many emails MAILDO has saved.

## Installation (Load Unpacked in Chrome)
1. Open Chrome and navigate to `chrome://extensions`.
2. Turn on **Developer mode** (toggle in the top-right corner).
3. Click **Load unpacked**.
4. Select this folder (`mailundo`).
5. Pin **MAILDO** to your toolbar and open Gmail, Outlook, Yahoo Mail, or Proton Mail.

> **Tip**: If you already had Gmail or Outlook open before installing, refresh that tab once so the content script attaches.

## Files
- `manifest.json` — Manifest V3 extension configuration.
- `background.js` — Service worker managing default settings, toolbar badge, and undo/sent counters.
- `content.js` — Capture-phase send interceptor and Shadow DOM countdown toast UI.
- `popup.html`, `popup.css`, `popup.js` — Extension toolbar settings popup.
- `icons/` — Extension icons (`16`, `32`, `48`, `128` px).
