<div align="center">

<img src="icons/icon128.png" alt="MAILDO Logo" width="84" />

# MAILDO
### Universal "Undo Send" Safety Buffer for Gmail, Outlook, Yahoo & Proton Mail

Hold outgoing emails in your browser for **3s–120s** before they ever touch the network — with 1-click **Undo**, **+10s** extension, **Send Now**, keyboard shortcut protection, and zero external servers.

<br/>

[![Chrome MV3](https://img.shields.io/badge/Chrome-Manifest%20V3-2563EB?style=for-the-badge&logo=googlechrome&logoColor=white)](manifest.json)
[![Undo Window](https://img.shields.io/badge/Undo%20Delay-3s%E2%80%93120s-EF4444?style=for-the-badge)](#-features)
[![Privacy](https://img.shields.io/badge/Privacy-100%25%20Local-22C55E?style=for-the-badge)](#-privacy--permissions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

<br/>

[Previews](#-live-previews) · [Features](#-features) · [Install](#-quick-install) · [Providers](#-supported-webmail) · [Architecture](#-system-architecture) · [Privacy](#-privacy--permissions)

</div>

---

## 🖥️ Live Previews

### Pre-Network Interception & Instant Undo (Gmail)

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="screenshots/countdown-toast.png" alt="MAILDO Countdown Toast in Gmail" width="100%" />
      <br/>
      <sub><strong>1. Intercepted & Queued</strong> — Send button dims while an isolated Shadow DOM toast counts down (<code>59s</code>) with <code>↩ Undo Send</code>, <code>+10s</code>, and <code>Send Now</code>.</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="screenshots/undo-confirmation.png" alt="MAILDO Send Cancelled Confirmation" width="100%" />
      <br/>
      <sub><strong>2. Cancelled Cleanly</strong> — Clicking <code>↩ Undo Send</code> aborts dispatch, restores the Send button, and keeps your draft open and focused.</sub>
    </td>
  </tr>
</table>

<br/>

### Toolbar Control Center

<table>
  <tr>
    <td width="320" align="center">
      <img src="screenshots/popup-settings.png" alt="MAILDO Toolbar Settings Popup" width="290" />
    </td>
    <td valign="top">
      <h4>Control everything in one click</h4>
      <ul>
        <li><strong>Live Toolbar Badge</strong> — Always shows your active buffer (<code>60s</code>) or <code>OFF</code> right on the Chrome icon.</li>
        <li><strong>3s–120s Delay Dial</strong> — Quick chips (<code>5s</code>, <code>10s</code>, <code>15s</code>, <code>30s</code>, <code>60s</code>) plus a continuous slider up to 2 minutes.</li>
        <li><strong>Per-Provider Toggles</strong> — Enable or pause Gmail, Outlook Web, Yahoo Mail, and Proton Mail independently.</li>
        <li><strong>Safety Guards</strong> — Toggle <code>Ctrl/Cmd + Enter</code> interception and tab-close warnings while drafts are queued.</li>
        <li><strong>Saved Counter</strong> — Tracks lifetime <em>Mails Undone</em> vs. <em>Mails Sent</em> locally in your browser.</li>
      </ul>
    </td>
  </tr>
</table>

---

## ✨ Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h4>⏱️ 3s–120s Custom Countdown</h4>
      Go 4× beyond Gmail's 30-second cap with quick presets or exact second-by-second control.
    </td>
    <td width="50%" valign="top">
      <h4>🛑 True Pre-Network Blocking</h4>
      Stops sends in the browser DOM <em>before</em> any API call fires — your compose draft never closes.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h4>↩️ Undo, +10s & Send Now</h4>
      Cancel and refocus your draft, buy 10 extra seconds to check attachments, or skip the wait instantly.
    </td>
    <td width="50%" valign="top">
      <h4>⌨️ Smart Shortcut Protection</h4>
      Catches Send clicks, <code>Ctrl/Cmd + Enter</code>, and focused <code>Enter/Space</code> while ignoring <em>Schedule send</em> menus.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h4>📚 Multi-Draft Queue & Tab Guard</h4>
      Queue multiple emails simultaneously with stacked toasts and a <code>beforeunload</code> warning before closing tabs.
    </td>
    <td width="50%" valign="top">
      <h4>🧩 Shadow DOM Isolation</h4>
      Zero CSS conflicts across Gmail, Outlook, Yahoo, and Proton with live <code>chrome.storage</code> sync (no reloads needed).
    </td>
  </tr>
</table>

<details>
<summary><strong>🔧 How it works under the hood (Technical Internals)</strong></summary>

<br/>

- **Capture-Phase Interception (`content.js`)**: Attaches `useCapture = true` listeners on `pointerdown`, `mousedown`, `pointerup`, `mouseup`, `click`, and `keydown` to call `preventDefault()` + `stopImmediatePropagation()` before webmail SPA handlers execute.
- **Synthetic Click Replay**: When the countdown hits `0s` (or **Send Now** is clicked), the target button is temporarily whitelisted in a `WeakSet` (`bypassButtons`) and re-dispatched with a full pointer + mouse event sequence.
- **Orphaned Draft Cleanup**: An 80ms ticker updates each toast's progress bar and automatically clears any queued timer if its compose modal is discarded or closed (`!document.contains(button)`).
- **Live Badge & Telemetry (`background.js`)**: Listens to `chrome.storage.onChanged` to sync the toolbar badge (`10s` / `OFF`) and handles `INCREMENT_STAT` messages for local Undo/Sent counts.

</details>

---

## 🚀 Quick Install

Works on **Google Chrome**, **Brave**, **Edge**, **Arc**, and any Chromium browser (Manifest V3).

1. **Clone the repository**
   ```bash
   git clone https://github.com/harinarayana1457-cmyk/MAILDO.git
   ```
2. **Load unpacked in Chrome**
   - Open `chrome://extensions` and enable **Developer mode** (top right).
   - Click **Load unpacked** and select the `MAILDO` folder.
3. **Pin & refresh**
   - Pin **MAILDO** to your toolbar and refresh any already-open Gmail, Outlook, Yahoo, or Proton tab once.

---

## 🌐 Supported Webmail

| Provider | Domains | Send & Schedule Detection | Shortcut Guard | Toast Preview (`To` & `Subject`) |
| :--- | :--- | :--- | :---: | :---: |
| **Gmail** | `mail.google.com` | Primary Send (excludes *Schedule send*) | ✅ | ✅ |
| **Outlook / M365** | `outlook.live.com`, `outlook.office.com`, `outlook.office365.com` | `ComposeSendButton` (excludes schedule) | ✅ | ✅ |
| **Yahoo Mail** | `mail.yahoo.com` | `compose-send-button` | ✅ | ✅ |
| **Proton Mail** | `mail.proton.me` | `composer:send-button` | ✅ | ✅ |

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph Webmail["Webmail Compose Page (Gmail, Outlook, Yahoo, Proton)"]
        TRIGGER["User Send Trigger - Click or Ctrl/Cmd+Enter"]
        NATIVE["Native Webmail Send Handler"]
    end

    subgraph ContentScript["Capture-Phase Interceptor (content.js)"]
        ADAPTER["Provider Adapter - Host & Send Button Detection"]
        BYPASS{"Bypass WeakSet?"}
        QUEUE["Block Event & Queue Job (pendingByButton Map)"]
        GUARD["Tab-Close Guard (beforeunload)"]
        TOAST["Shadow DOM Countdown Toast (3s-120s)"]
        UNDO["Undo Send - Cancel & Refocus Editor"]
        EXTEND["+10s - Extend Deadline"]
        DISPATCH["Send Now or Timer 0s - Synthetic Click Replay"]
    end

    subgraph Extension["Extension Core (MV3)"]
        POPUP["Toolbar Settings Popup (popup.js)"]
        STORAGE[("chrome.storage.local")]
        WORKER["Background Service Worker (background.js)"]
        BADGE["Live Toolbar Badge (10s / OFF)"]
    end

    TRIGGER -->|"Capture Phase"| ADAPTER
    ADAPTER --> BYPASS
    BYPASS -->|"Yes"| NATIVE
    BYPASS -->|"No"| QUEUE

    QUEUE --> GUARD
    QUEUE --> TOAST
    TOAST --> UNDO
    TOAST --> EXTEND
    TOAST --> DISPATCH

    EXTEND -->|"Add 10s"| QUEUE
    DISPATCH -->|"Bypass Flag Set"| NATIVE

    POPUP <-->|"Settings & Stats"| STORAGE
    STORAGE -->|"Live Sync"| ADAPTER
    STORAGE <--> WORKER
    WORKER --> BADGE
    UNDO -->|"Increment Undone"| WORKER
    DISPATCH -->|"Increment Sent"| WORKER
```

---

## 🔒 Privacy & Permissions

- **Single Permission (`storage`)**: Only saves your delay setting, provider toggles, and Undo/Sent counters locally in `chrome.storage.local`.
- **Zero Network Calls**: No external APIs, no analytics, no tracking — email content is never read, stored, or transmitted.
- **Scoped Strictly to Webmail**: Content scripts only run on the 6 supported webmail domains listed above.

---

## 📂 Project Structure

```text
MAILDO/
├── manifest.json          # Chrome Extension Manifest V3 config
├── background.js          # Service worker: live badge & Undo/Sent stats
├── content.js             # Capture-phase interceptor, provider adapters & Shadow DOM toasts
├── popup.html / .css / .js# Toolbar settings UI & live storage sync
├── icons/                 # Extension icons (16, 32, 48, 128px)
└── screenshots/           # Gmail & popup visual previews
```

---

## 🔗 Connect & Author

**Harinarayana Avvari**

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Harinarayana%20Avvari-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/hari-narayana-035ba1389/)
[![GitHub](https://img.shields.io/badge/GitHub-harinarayana1457--cmyk-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/harinarayana1457-cmyk)

---

Licensed under the [MIT License](LICENSE).
