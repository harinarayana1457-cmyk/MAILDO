<div align="center">

<img src="icons/icon128.png" alt="MAILDO Logo" width="92" />

# ✉️ MAILDO
### *Universal Client-Side "Undo Send" Interceptor & Safety Buffer for Webmail*

A lightweight, privacy-first **Chrome Manifest V3** extension that intercepts outgoing emails across **Gmail**, **Outlook Web / Microsoft 365**, **Yahoo Mail**, and **Proton Mail** *before* they ever leave your browser — holding dispatches inside an isolated Shadow DOM countdown queue (`3s`–`120s`) with 1-click **Undo**, **+10s** extension, **Send Now**, shortcut protection, and tab-close guards.

---

[![Chrome MV3](https://img.shields.io/badge/Chrome%20Extension-Manifest%20V3-2563EB?style=for-the-badge&logo=googlechrome&logoColor=white)](manifest.json)
[![JavaScript ES2022](https://img.shields.io/badge/JavaScript-Vanilla%20ES2022-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](content.js)
[![Delay Range](https://img.shields.io/badge/Undo%20Window-3s%20to%20120s-EF4444?style=for-the-badge)](#-key-highlights)
[![Shadow DOM](https://img.shields.io/badge/UI%20Isolation-Shadow%20DOM%20Toast-3B82F6?style=for-the-badge)](#3-isolated-shadow-dom-countdown-toast-ui)
[![Providers](https://img.shields.io/badge/Webmail-Gmail%20%7C%20Outlook%20%7C%20Yahoo%20%7C%20Proton-0EA5E9?style=for-the-badge)](#-supported-webmail-providers)
[![Privacy](https://img.shields.io/badge/Privacy-100%25%20Client--Side-22C55E?style=for-the-badge)](#-permissions--privacy-guarantee)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

<br/>

[Overview](#-overview) • [Live Visual Previews](#-live-visual-previews) • [Supported Providers](#-supported-webmail-providers) • [System Architecture](#-system-architecture) • [Key Highlights](#-key-highlights) • [Feature Deep Dive](#-feature-deep-dive) • [Installation & Quickstart](#-installation--quickstart) • [Permissions & Privacy](#-permissions--privacy-guarantee) • [Project Structure](#-project-structure) • [Connect & Author](#-connect--author)

---

</div>

<br/>

## 📖 Overview

Built-in webmail "Undo Send" features are inconsistent across providers — capped at 30 seconds in Gmail, buried or disabled by default in Outlook and Proton Mail, and easy to lose the moment you click elsewhere in the inbox. Worse, server-side delays transmit your draft payload immediately and rely on remote queue cancellation.

**MAILDO** enforces a universal, **pre-network safety gate** right inside the browser DOM:
- By capturing click, pointer, and keyboard (`Ctrl+Enter` / `Cmd+Enter`) send triggers in the **DOM capture phase**, MAILDO halts dispatch *before* the webmail application fires any network request.
- Your original compose window stays open, intact, and editable — clicking **↩ Undo Send** cancels the timer and immediately returns cursor focus to your draft body so you can fix a missing attachment, typo, or wrong recipient in seconds.

---

## 🖥️ Live Visual Previews

### 1. Pre-Network Interception & Instant Undo Flow (Gmail)
When you click **Send** or press `Ctrl/Cmd + Enter`, MAILDO dims the native Send button, holds dispatch locally in the browser, and renders an isolated Shadow DOM countdown card — letting you cancel cleanly without ever losing your open draft:

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="screenshots/countdown-toast.png" alt="MAILDO Interactive Countdown Toast in Gmail" width="100%" />
      <br/>
      <sub><strong>1. Intercepted & Queued</strong> — Native Send button dimmed while the Shadow DOM toast displays subject metadata, live countdown (<code>59s</code>), progress bar, and <code>↩ Undo Send</code> · <code>+10s</code> · <code>Send Now</code> actions.</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="screenshots/undo-confirmation.png" alt="MAILDO Send Cancelled Confirmation in Gmail" width="100%" />
      <br/>
      <sub><strong>2. Send Cancelled</strong> — Clicking <code>↩ Undo Send</code> immediately aborts dispatch, restores the Send button, refocuses your draft editor, and confirms <em>"Send cancelled — your draft is still open."</em></sub>
    </td>
  </tr>
</table>

<br/>

### 2. Toolbar Control Center & Live Delay Badge

<table>
  <tr>
    <td width="340" align="center">
      <img src="screenshots/popup-settings.png" alt="MAILDO Toolbar Settings Popup & Live 60s Badge" width="310" />
    </td>
    <td valign="top">
      <h4>⚡ Real-Time Extension Controls</h4>
      <ul>
        <li><strong>Live Toolbar Badge</strong>: Displays your active undo buffer directly on the Chrome extension icon (e.g. <code>60s</code> in blue, or <code>OFF</code> when paused).</li>
        <li><strong>Precision Delay Dial</strong>: Pick 1-click presets (<code>5s</code>, <code>10s</code>, <code>15s</code>, <code>30s</code>, <code>60s</code>) or slide smoothly anywhere from <code>3s</code> to <code>120s</code>.</li>
        <li><strong>Per-Provider Switches</strong>: Independently toggle protection for <strong>Gmail</strong>, <strong>Outlook Web</strong>, <strong>Yahoo Mail</strong>, and <strong>Proton Mail</strong>.</li>
        <li><strong>Safety Guards</strong>: Toggle <code>Ctrl/Cmd + Enter</code> keyboard interception and accidental tab-close warnings while emails are queued.</li>
        <li><strong>Local Telemetry</strong>: Track lifetime <strong>Mails Undone</strong> vs. <strong>Mails Sent</strong> with 1-click counter reset — synced live with zero page reloads.</li>
      </ul>
    </td>
  </tr>
</table>

---

## 🌐 Supported Webmail Providers

| Provider | Matched Domains | Button & Split-Menu Detection | Keyboard Shortcut Guard | Metadata Preview (`To` & `Subject`) |
| :--- | :--- | :--- | :--- | :--- |
| **Gmail** | `mail.google.com` | Primary Send button (excludes *Schedule send* / *More send options*) | `Ctrl/Cmd + Enter` + Focused `Enter/Space` | ✅ Recipient chips + Subject box |
| **Outlook Web & Microsoft 365** | `outlook.live.com`<br/>`outlook.office.com`<br/>`outlook.office365.com` | `ComposeSendButton` & `aria-label` (excludes schedule dropdowns) | `Ctrl/Cmd + Enter` + Focused `Enter/Space` | ✅ Persona pills + Subject input |
| **Yahoo Mail** | `mail.yahoo.com` | `compose-send-button` & accessible Send triggers | `Ctrl/Cmd + Enter` + Focused `Enter/Space` | ✅ Recipient pills + Subject input |
| **Proton Mail** | `mail.proton.me` | `composer:send-button` & composer Send controls | `Ctrl/Cmd + Enter` + Focused `Enter/Space` | ✅ Address labels + Subject input |

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    subgraph Input["1. Webmail Compose"]
        direction TB
        TRIG["Send Click or\nCtrl / Cmd + Enter"]:::trigger
        ADAPT["Provider Adapter\nGmail · Outlook · Yahoo · Proton"]:::adapter
        TRIG --> ADAPT
    end

    subgraph Gate["2. Pre-Network Interceptor (content.js)"]
        direction TB
        CHK{"Bypass\nWeakSet?"}:::decision
        QUEUE["Capture Block & Queue\nDim Button · Tab-Close Guard"]:::queue
        TOAST["Shadow DOM Toast\n3s–120s Countdown"]:::toast
        CHK -->|"No · Intercept"| QUEUE
        QUEUE --> TOAST
    end

    subgraph Actions["3. Toast Actions"]
        direction TB
        UNDO["Undo Send\nCancel & Refocus Draft"]:::undo
        EXT["+10s\nExtend Deadline"]:::extend
        NOW["Send Now / 0s\nSynthetic Click Replay"]:::dispatch
    end

    subgraph Output["4. Webmail Dispatch"]
        direction TB
        SEND(["Native Webmail Send\nEmail Transmitted"]):::sent
    end

    subgraph Core["5. Extension Core (MV3)"]
        direction LR
        POP["Toolbar Popup\n3s–120s · Toggles"]:::core
        STORE[("chrome.storage.local\nSettings & Counters")]:::store
        SW["Service Worker\nLive Badge & Stats"]:::core
        POP <--> STORE
        STORE <--> SW
    end

    ADAPT -->|"useCapture"| CHK
    CHK -->|"Yes"| SEND

    TOAST --> UNDO
    TOAST --> EXT
    TOAST --> NOW

    EXT -.->|"Add 10s"| QUEUE
    NOW -->|"Bypass Flag"| SEND

    STORE -.->|"Live Config Sync"| ADAPT
    UNDO -.->|"Undone +1"| SW
    NOW -.->|"Sent +1"| SW

    classDef trigger fill:#1e293b,stroke:#64748b,color:#f8fafc,stroke-width:1.5px
    classDef adapter fill:#1e3a8a,stroke:#3b82f6,color:#eff6ff,stroke-width:1.5px
    classDef decision fill:#312e81,stroke:#818cf8,color:#eef2ff,stroke-width:2px
    classDef queue fill:#0f172a,stroke:#38bdf8,color:#e0f2fe,stroke-width:1.5px
    classDef toast fill:#172554,stroke:#60a5fa,color:#f8fafc,stroke-width:2px
    classDef undo fill:#7f1d1d,stroke:#ef4444,color:#fef2f2,stroke-width:2px
    classDef extend fill:#334155,stroke:#94a3b8,color:#f1f5f9,stroke-width:1.5px
    classDef dispatch fill:#1d4ed8,stroke:#60a5fa,color:#ffffff,stroke-width:2px
    classDef sent fill:#14532d,stroke:#22c55e,color:#f0fdf4,stroke-width:2px
    classDef core fill:#0f172a,stroke:#6366f1,color:#e0e7ff,stroke-width:1.5px
    classDef store fill:#1e293b,stroke:#38bdf8,color:#e0f2fe,stroke-width:1.5px
```

---

## ✨ Key Highlights

- **⏱️ 3s to 120s Precision Undo Window**: Choose 1-click presets (`5s`, `10s`, `15s`, `30s`, `60s`) or dial any custom countdown up to **2 full minutes (`120s`)** — 4× longer than Gmail's native 30-second ceiling.
- **🛑 True Pre-Network Interception**: Halts outgoing sends in the DOM capture phase before the webmail client initiates an API call, keeping your compose draft live in place.
- **🎛️ Interactive 3-Action Shadow DOM Toast**:
  - **↩ Undo Send**: Cancels dispatch immediately and restores cursor focus directly inside your compose editor.
  - **+10s**: Adds 10 extra seconds mid-countdown whenever you need more time to verify an attachment or recipient list.
  - **Send Now**: Skips the remaining timer and dispatches the email immediately.
- **⌨️ Hotkey & Split-Button Intelligence**: Protects `Ctrl+Enter`, `Cmd+Enter`, and focused `Enter`/`Space` presses while intelligently ignoring *Schedule send* / *More send options* menus.
- **🛡️ Accidental Tab-Close Protection**: Optional `beforeunload` guard warns you before closing or refreshing a browser tab while one or more emails are still counting down.
- **📊 Per-Provider Toggles, Live Toolbar Badge & Stats**: Enable or pause MAILDO per webmail client, monitor your active delay (`10s` / `OFF`) right on the Chrome toolbar badge, and track lifetime **Mails Undone** vs. **Mails Sent**.

---

## 🔍 Feature Deep Dive

### 1. Capture-Phase Event Blocking & Synthetic Replay
In [`content.js`](content.js), MAILDO registers capture-phase listeners (`addEventListener(..., true)`) across `pointerdown`, `mousedown`, `pointerup`, `mouseup`, `click`, and `keydown`.
- When a real user send gesture is detected, `blockEvent()` invokes `preventDefault()`, `stopPropagation()`, and `stopImmediatePropagation()` so the webmail framework's React/Closure listeners never fire.
- Once the countdown reaches `0s` (or the user clicks **Send Now**), `dispatchRealSend()` temporarily registers the button inside a `WeakSet` (`bypassButtons`) and dispatches a full `PointerEvent` + `MouseEvent` sequence (`pointerdown` → `mousedown` → `pointerup` → `mouseup` → `click`) so modern webmail UIs execute their native send pipeline cleanly.

### 2. Multi-Draft Queueing & Metadata Extraction
Each compose window's Send button is tracked independently in `pendingByButton` (`Map<Element, PendingJob>`):
- Queueing multiple drafts in parallel stacks clean, independent countdown cards in the bottom-right corner.
- Provider-specific `extractMetadata(root)` adapters read recipient chips (`To: team@company.com, lead@company.com +3`) and the subject line to label each toast unambiguously.
- If a user manually discards or closes a compose dialog mid-countdown, the 80ms health check detects `!document.contains(button)` and cleans up the orphaned timer automatically.

### 3. Isolated Shadow DOM Countdown Toast UI
All in-page notifications mount inside `#mailundo-toast-host` via `attachShadow({ mode: "open" })`. Complete style encapsulation guarantees zero CSS bleed into or out of complex webmail stylesheets while rendering smooth cubic-bezier entrance/exit transitions and a 60 FPS linear progress bar.

### 4. Live Storage Sync & Toolbar Telemetry
Changes made in [`popup.js`](popup.js) persist to `chrome.storage.local` and propagate instantaneously via `chrome.storage.onChanged` to both [`background.js`](background.js) (updating the toolbar badge between `#2563eb` active delay text like `15s` and `#64748b` `OFF`) and every open webmail tab — no page reload required.

---

## 🚀 Installation & Quickstart

### Prerequisites
- **Browser**: Google Chrome, Brave, Microsoft Edge, Arc, or any Chromium-based browser supporting **Manifest V3**.

### 1. Clone the Repository
```bash
git clone https://github.com/harinarayana1457-cmyk/MAILDO.git
cd MAILDO
```

### 2. Load Unpacked in Chrome
1. Open Chrome and navigate to `chrome://extensions/`.
2. Enable **Developer mode** using the toggle in the top-right corner.
3. Click **Load unpacked** and select the cloned `MAILDO` directory (containing `manifest.json`).
4. Pin **MAILDO** (`✉️`) to your Chrome toolbar for instant access to delay presets and stats.

> [!TIP]
> If you already had Gmail, Outlook, Yahoo Mail, or Proton Mail open prior to installation, refresh those tabs once so `content.js` attaches to the page.

---

## 🔒 Permissions & Privacy Guarantee

MAILDO is engineered with a **strict minimal-privilege footprint**:

| Permission / Scope | Usage in MAILDO |
| :--- | :--- |
| `storage` | The **only** Chrome API permission requested — stores your delay duration, provider toggles, and local Undo/Sent counters in `chrome.storage.local`. |
| **Content Script Matches** | Scoped strictly to `mail.google.com`, `outlook.live.com`, `outlook.office.com`, `outlook.office365.com`, `mail.yahoo.com`, and `mail.proton.me`. |
| **Zero Network Access** | **0 external API calls, 0 analytics scripts, and 0 remote servers.** Email bodies are never read, stored, or transmitted anywhere by MAILDO. |

---

## 📂 Project Structure

```text
MAILDO/
├── icons/
│   ├── icon16.png          # Toolbar & favicon 16×16 asset
│   ├── icon32.png          # Retina toolbar 32×32 asset
│   ├── icon48.png          # Popup header & Extensions page 48×48 asset
│   └── icon128.png         # Chrome Web Store & brand mark (128×128)
├── screenshots/
│   ├── popup-settings.png      # Toolbar settings popup screenshot
│   ├── countdown-toast.png     # Live countdown toast screenshot in Gmail
│   └── undo-confirmation.png   # Send cancelled confirmation toast screenshot
├── manifest.json           # Chrome Extension Manifest V3 configuration
├── background.js           # MV3 service worker: default state init, live toolbar badge & stat counters
├── content.js              # Capture-phase send interceptor, 4 provider adapters & Shadow DOM toast stack
├── popup.html              # Extension toolbar settings UI & lifetime stats card
├── popup.css               # Clean modern popup styling, switches, preset chips & range slider
├── popup.js                # Real-time settings state sync & counter reset controller
├── LICENSE                 # MIT License
└── README.md               # Architecture, provider matrix & installation documentation
```

---

## 🔗 Connect & Author

**Harinarayana Avvari**

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Harinarayana%20Avvari-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/hari-narayana-035ba1389/)
[![GitHub](https://img.shields.io/badge/GitHub-harinarayana1457--cmyk-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/harinarayana1457-cmyk)

---

## 📄 License

This project is licensed under the terms of the [MIT License](LICENSE).
