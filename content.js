// MAILDO — Content Script
// Intercepts email sends across Gmail, Outlook Web, Yahoo Mail, and Proton Mail,
// holding them for a configurable grace period with an interactive Undo toast.

(() => {
  if (window.__mailUndoInitialized) return;
  window.__mailUndoInitialized = true;

  const DEFAULT_SETTINGS = {
    enabled: true,
    delaySeconds: 10,
    interceptShortcuts: true,
    warnOnClose: true,
    providers: {
      gmail: true,
      outlook: true,
      yahoo: true,
      proton: true
    }
  };

  let settings = structuredClone(DEFAULT_SETTINGS);
  const bypassButtons = new WeakSet();
  const pendingByButton = new Map(); // button -> pendingJob
  let jobCounter = 0;

  // ---------------------------------------------------------------------------
  // Provider Adapters
  // ---------------------------------------------------------------------------
  const PROVIDERS = {
    gmail: {
      id: "gmail",
      matchHost: (h) => h === "mail.google.com",
      isSendButton(el) {
        if (!el || el.nodeType !== 1) return false;
        const aria = (el.getAttribute("aria-label") || "").trim();
        const tooltip = (el.getAttribute("data-tooltip") || "").trim();
        const role = el.getAttribute("role");

        // Exclude "More send options" / "Schedule send" dropdown buttons
        if (/more send options|schedule send/i.test(aria) || /more send options|schedule send/i.test(tooltip)) {
          return false;
        }
        if (el.getAttribute("aria-haspopup") === "true" && !/^send\b/i.test(aria)) {
          return false;
        }

        if (role === "button") {
          if (/^send(\s|$|\()/i.test(aria) || /^send(\s|$|\()/i.test(tooltip)) {
            return true;
          }
          if (el.classList.contains("aoO") && el.classList.contains("T-I")) {
            return true;
          }
        }
        return false;
      },
      getComposeRoot(el) {
        return (
          el.closest(".M9") ||
          el.closest('[role="dialog"]') ||
          el.closest(".nH.Hd") ||
          el.closest(".AD") ||
          el.closest("form") ||
          document.body
        );
      },
      findSendButtonInRoot(root) {
        const candidates = root.querySelectorAll('[role="button"]');
        for (const c of candidates) {
          if (this.isSendButton(c) && isVisible(c)) return c;
        }
        return null;
      },
      extractMetadata(root) {
        const subjectEl = root.querySelector('input[name="subjectbox"]');
        const subject = subjectEl?.value?.trim() || root.querySelector(".hP")?.textContent?.trim() || "";
        const emailEls = root.querySelectorAll('[name="to"] [email], div[aria-label="To"] [email], .vR span[email]');
        const recipients = [...new Set([...emailEls].map((n) => n.getAttribute("email") || n.textContent.trim()).filter(Boolean))];
        return { subject, recipients };
      },
      focusEditor(root) {
        const editor = root.querySelector('[role="textbox"][contenteditable="true"]');
        if (editor) editor.focus();
      }
    },

    outlook: {
      id: "outlook",
      matchHost: (h) =>
        h === "outlook.live.com" || h === "outlook.office.com" || h === "outlook.office365.com",
      isSendButton(el) {
        if (!el || el.nodeType !== 1) return false;
        const tag = el.tagName.toLowerCase();
        if (tag !== "button" && el.getAttribute("role") !== "button") return false;
        const aria = (el.getAttribute("aria-label") || "").trim();
        const title = (el.getAttribute("title") || "").trim();
        const testId = (el.getAttribute("data-testid") || "").trim();

        if (/more send options|schedule|dropdown/i.test(aria) || /more send options|schedule/i.test(title)) {
          return false;
        }
        if (testId === "ComposeSendButton") return true;
        if (/^send(\s*\(|$)/i.test(aria) || /^send(\s*\(|$)/i.test(title)) return true;
        return false;
      },
      getComposeRoot(el) {
        return (
          el.closest('[data-app-section="MailCompose"]') ||
          el.closest('[role="region"][aria-label*="Compose" i]') ||
          el.closest('[role="dialog"]') ||
          el.closest("form") ||
          document.body
        );
      },
      findSendButtonInRoot(root) {
        const candidates = root.querySelectorAll('button, [role="button"]');
        for (const c of candidates) {
          if (this.isSendButton(c) && isVisible(c)) return c;
        }
        return null;
      },
      extractMetadata(root) {
        const subjectEl = root.querySelector('input[aria-label*="subject" i], input[placeholder*="subject" i]');
        const subject = subjectEl?.value?.trim() || "";
        const pillEls = root.querySelectorAll('[aria-label*="To" i] span[title*="@"], .ms-Persona-primaryText');
        const recipients = [...new Set([...pillEls].map((n) => n.textContent.trim()).filter(Boolean))];
        return { subject, recipients };
      },
      focusEditor(root) {
        const editor = root.querySelector('[role="textbox"][contenteditable="true"], [contenteditable="true"]');
        if (editor) editor.focus();
      }
    },

    yahoo: {
      id: "yahoo",
      matchHost: (h) => h === "mail.yahoo.com",
      isSendButton(el) {
        if (!el || el.nodeType !== 1) return false;
        if (el.tagName.toLowerCase() !== "button" && el.getAttribute("role") !== "button") return false;
        const testId = el.getAttribute("data-test-id") || "";
        const aria = (el.getAttribute("aria-label") || "").trim();
        const title = (el.getAttribute("title") || "").trim();
        if (testId === "compose-send-button") return true;
        if (/^send(\s+this\s+email)?$/i.test(aria) || /^send(\s+this\s+email)?$/i.test(title)) return true;
        return false;
      },
      getComposeRoot(el) {
        return (
          el.closest('[data-test-id="compose-editor-container"]') ||
          el.closest('[data-test-id="compose"]') ||
          el.closest("form") ||
          document.body
        );
      },
      findSendButtonInRoot(root) {
        const candidates = root.querySelectorAll('button, [role="button"]');
        for (const c of candidates) {
          if (this.isSendButton(c) && isVisible(c)) return c;
        }
        return null;
      },
      extractMetadata(root) {
        const subjectEl = root.querySelector('input[data-test-id="compose-subject"]');
        const subject = subjectEl?.value?.trim() || "";
        const pillEls = root.querySelectorAll('[data-test-id="pill-text"]');
        const recipients = [...new Set([...pillEls].map((n) => n.textContent.trim()).filter(Boolean))];
        return { subject, recipients };
      },
      focusEditor(root) {
        const editor = root.querySelector('[data-test-id="rte"], [contenteditable="true"]');
        if (editor) editor.focus();
      }
    },

    proton: {
      id: "proton",
      matchHost: (h) => h === "mail.proton.me",
      isSendButton(el) {
        if (!el || el.nodeType !== 1) return false;
        if (el.tagName.toLowerCase() !== "button" && el.getAttribute("role") !== "button") return false;
        const testId = el.getAttribute("data-testid") || "";
        const aria = (el.getAttribute("aria-label") || "").trim();
        if (testId === "composer:send-button") return true;
        if (/^send$/i.test(aria)) return true;
        return false;
      },
      getComposeRoot(el) {
        return el.closest('[data-testid="composer"]') || el.closest(".composer") || document.body;
      },
      findSendButtonInRoot(root) {
        const candidates = root.querySelectorAll('button, [role="button"]');
        for (const c of candidates) {
          if (this.isSendButton(c) && isVisible(c)) return c;
        }
        return null;
      },
      extractMetadata(root) {
        const subjectEl = root.querySelector('input[data-testid="composer:subject"]');
        const subject = subjectEl?.value?.trim() || "";
        const pillEls = root.querySelectorAll('[data-testid="composer-addresses-item-label"]');
        const recipients = [...new Set([...pillEls].map((n) => n.textContent.trim()).filter(Boolean))];
        return { subject, recipients };
      },
      focusEditor(root) {
        const editor = root.querySelector('[contenteditable="true"]');
        if (editor) editor.focus();
      }
    }
  };

  function detectProvider() {
    const host = window.location.hostname;
    for (const p of Object.values(PROVIDERS)) {
      if (p.matchHost(host)) return p;
    }
    return null;
  }

  const activeProvider = detectProvider();
  if (!activeProvider) return;

  function isVisible(el) {
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function isActiveForCurrentSite() {
    if (!settings.enabled) return false;
    return settings.providers?.[activeProvider.id] !== false;
  }

  function findSendButton(target) {
    let node = target;
    let depth = 0;
    while (node && node !== document.body && depth < 8) {
      if (node.nodeType === 1 && activeProvider.isSendButton(node)) {
        return node;
      }
      node = node.parentElement;
      depth++;
    }
    return null;
  }

  // ---------------------------------------------------------------------------
  // Settings Sync
  // ---------------------------------------------------------------------------
  function loadSettings() {
    try {
      chrome.storage.local.get(null, (data) => {
        if (chrome.runtime.lastError || !data) return;
        settings = {
          ...DEFAULT_SETTINGS,
          ...data,
          providers: {
            ...DEFAULT_SETTINGS.providers,
            ...(data.providers || {})
          }
        };
      });
    } catch {
      // Extension context may be invalidated after reload
    }
  }

  loadSettings();

  try {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local") return;
      for (const [key, change] of Object.entries(changes)) {
        if (key === "providers") {
          settings.providers = { ...DEFAULT_SETTINGS.providers, ...(change.newValue || {}) };
        } else if (key in settings) {
          settings[key] = change.newValue;
        }
      }
    });
  } catch {
    // Ignore
  }

  function recordStat(stat) {
    try {
      chrome.runtime.sendMessage({ type: "INCREMENT_STAT", stat });
    } catch {
      // Ignore if service worker is inactive
    }
  }

  // ---------------------------------------------------------------------------
  // Shadow DOM Toast UI
  // ---------------------------------------------------------------------------
  let shadowRoot = null;
  let toastStack = null;

  function ensureToastContainer() {
    if (toastStack && document.documentElement.contains(shadowRoot?.host)) {
      return toastStack;
    }

    const host = document.createElement("div");
    host.id = "mailundo-toast-host";
    host.style.cssText =
      "position:fixed;bottom:24px;right:24px;z-index:2147483647;pointer-events:none;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;";
    document.documentElement.appendChild(host);

    shadowRoot = host.attachShadow({ mode: "open" });

    const style = document.createElement("style");
    style.textContent = `
      .stack {
        display: flex;
        flex-direction: column;
        gap: 12px;
        align-items: flex-end;
      }
      .toast {
        pointer-events: auto;
        width: 350px;
        max-width: calc(100vw - 32px);
        background: #0f172a;
        color: #f8fafc;
        border: 1px solid rgba(148, 163, 184, 0.22);
        border-radius: 14px;
        box-shadow: 0 18px 40px rgba(2, 6, 23, 0.45), 0 4px 12px rgba(2, 6, 23, 0.25);
        overflow: hidden;
        animation: mu-slide-in 0.22s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .toast.exiting {
        animation: mu-slide-out 0.18s ease forwards;
      }
      .toast-body {
        padding: 14px 16px 12px;
      }
      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 6px;
      }
      .title-wrap {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
        font-weight: 600;
        color: #f8fafc;
      }
      .dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #3b82f6;
        box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.25);
        flex-shrink: 0;
      }
      .dot.success {
        background: #22c55e;
        box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.25);
      }
      .countdown {
        font-variant-numeric: tabular-nums;
        font-size: 13px;
        font-weight: 700;
        color: #93c5fd;
        background: rgba(59, 130, 246, 0.16);
        padding: 2px 8px;
        border-radius: 999px;
      }
      .meta {
        font-size: 12px;
        color: #94a3b8;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        margin-bottom: 12px;
      }
      .actions {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      button {
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 600;
        border-radius: 8px;
        border: none;
        cursor: pointer;
        padding: 7px 12px;
        transition: background 0.15s ease, transform 0.1s ease, opacity 0.15s ease;
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      button:active {
        transform: scale(0.97);
      }
      .btn-undo {
        background: #ef4444;
        color: #ffffff;
        flex: 1;
        justify-content: center;
      }
      .btn-undo:hover {
        background: #dc2626;
      }
      .btn-extend {
        background: rgba(148, 163, 184, 0.16);
        color: #e2e8f0;
      }
      .btn-extend:hover {
        background: rgba(148, 163, 184, 0.28);
      }
      .btn-now {
        background: rgba(59, 130, 246, 0.18);
        color: #93c5fd;
      }
      .btn-now:hover {
        background: rgba(59, 130, 246, 0.3);
      }
      .progress-track {
        height: 4px;
        width: 100%;
        background: rgba(148, 163, 184, 0.16);
      }
      .progress-bar {
        height: 100%;
        width: 100%;
        background: linear-gradient(90deg, #3b82f6, #60a5fa);
        transform-origin: left center;
        transition: width 0.08s linear;
      }
      .notice {
        padding: 12px 16px;
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 13px;
        font-weight: 500;
        color: #e2e8f0;
      }
      @keyframes mu-slide-in {
        from { opacity: 0; transform: translateY(14px) scale(0.97); }
        to   { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes mu-slide-out {
        from { opacity: 1; transform: translateY(0) scale(1); }
        to   { opacity: 0; transform: translateY(10px) scale(0.97); }
      }
    `;

    toastStack = document.createElement("div");
    toastStack.className = "stack";
    shadowRoot.appendChild(style);
    shadowRoot.appendChild(toastStack);
    return toastStack;
  }

  function showBriefNotice(message) {
    const stack = ensureToastContainer();
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `
      <div class="notice">
        <span class="dot success"></span>
        <span>${escapeHtml(message)}</span>
      </div>
    `;
    stack.appendChild(el);
    setTimeout(() => {
      el.classList.add("exiting");
      setTimeout(() => el.remove(), 200);
    }, 2800);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ---------------------------------------------------------------------------
  // Send Queue & Dispatch
  // ---------------------------------------------------------------------------
  function dispatchRealSend(button) {
    if (!button || !document.contains(button)) return;
    bypassButtons.add(button);

    const common = { bubbles: true, cancelable: true, view: window, button: 0, buttons: 1 };
    try {
      button.dispatchEvent(new PointerEvent("pointerdown", common));
      button.dispatchEvent(new MouseEvent("mousedown", common));
      button.dispatchEvent(new PointerEvent("pointerup", common));
      button.dispatchEvent(new MouseEvent("mouseup", common));
      button.dispatchEvent(new MouseEvent("click", common));
    } catch {
      button.click();
    }

    setTimeout(() => {
      bypassButtons.delete(button);
    }, 200);
  }

  function setButtonPendingVisual(button, isPending) {
    if (!button) return;
    if (isPending) {
      button.dataset.mailundoOrigOpacity = button.style.opacity || "";
      button.style.opacity = "0.55";
    } else {
      button.style.opacity = button.dataset.mailundoOrigOpacity ?? "";
      delete button.dataset.mailundoOrigOpacity;
    }
  }

  function queueSend(button) {
    if (pendingByButton.has(button)) return;

    const totalMs = Math.max(1, Number(settings.delaySeconds) || 10) * 1000;
    const composeRoot = activeProvider.getComposeRoot(button);
    const meta = activeProvider.extractMetadata(composeRoot);
    const id = ++jobCounter;

    const metaParts = [];
    if (meta.recipients.length > 0) {
      const shown = meta.recipients.slice(0, 2).join(", ");
      const extra = meta.recipients.length > 2 ? ` +${meta.recipients.length - 2}` : "";
      metaParts.push(`To: ${shown}${extra}`);
    }
    if (meta.subject) {
      metaParts.push(`"${meta.subject}"`);
    }
    const metaText = metaParts.length > 0 ? metaParts.join(" · ") : "Email queued by MAILDO";

    const stack = ensureToastContainer();
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.dataset.jobId = String(id);
    toast.innerHTML = `
      <div class="toast-body">
        <div class="header">
          <div class="title-wrap">
            <span class="dot"></span>
            <span>Sending email…</span>
          </div>
          <span class="countdown"></span>
        </div>
        <div class="meta">${escapeHtml(metaText)}</div>
        <div class="actions">
          <button type="button" class="btn-undo" data-action="undo">↩ Undo Send</button>
          <button type="button" class="btn-extend" data-action="extend">+10s</button>
          <button type="button" class="btn-now" data-action="now">Send Now</button>
        </div>
      </div>
      <div class="progress-track">
        <div class="progress-bar"></div>
      </div>
    `;
    stack.appendChild(toast);

    const countdownEl = toast.querySelector(".countdown");
    const progressEl = toast.querySelector(".progress-bar");

    let durationMs = totalMs;
    let deadline = Date.now() + durationMs;
    let finished = false;

    setButtonPendingVisual(button, true);

    const cleanup = () => {
      if (finished) return;
      finished = true;
      clearInterval(timer);
      pendingByButton.delete(button);
      setButtonPendingVisual(button, false);
      toast.classList.add("exiting");
      setTimeout(() => toast.remove(), 200);
    };

    const undo = () => {
      cleanup();
      recordStat("undone");
      activeProvider.focusEditor(composeRoot);
      showBriefNotice("Send cancelled — your draft is still open.");
    };

    const sendNow = () => {
      cleanup();
      recordStat("sent");
      dispatchRealSend(button);
    };

    const extend = () => {
      if (finished) return;
      const extraMs = 10000;
      deadline += extraMs;
      durationMs = Math.max(durationMs, deadline - Date.now());
      updateUI();
    };

    const updateUI = () => {
      if (finished) return;
      if (!document.contains(button)) {
        // Compose window was closed/discarded while counting down
        cleanup();
        return;
      }
      const remainingMs = Math.max(0, deadline - Date.now());
      const remainingSec = Math.ceil(remainingMs / 1000);
      countdownEl.textContent = `${remainingSec}s`;
      const pct = Math.max(0, Math.min(100, (remainingMs / durationMs) * 100));
      progressEl.style.width = `${pct}%`;

      if (remainingMs <= 0) {
        sendNow();
      }
    };

    toast.addEventListener("click", (e) => {
      const action = e.target.closest("button")?.dataset?.action;
      if (action === "undo") undo();
      else if (action === "extend") extend();
      else if (action === "now") sendNow();
    });

    const timer = setInterval(updateUI, 80);
    updateUI();

    pendingByButton.set(button, { id, undo, sendNow, extend, cleanup });
  }

  // ---------------------------------------------------------------------------
  // Global Capture-Phase Event Listeners
  // ---------------------------------------------------------------------------
  function blockEvent(e) {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
  }

  for (const evtName of ["pointerdown", "mousedown", "pointerup", "mouseup", "click"]) {
    document.addEventListener(
      evtName,
      (e) => {
        if (!isActiveForCurrentSite()) return;
        if ((evtName === "mousedown" || evtName === "pointerdown") && e.button !== 0) return;

        const btn = findSendButton(e.target);
        if (!btn || bypassButtons.has(btn)) return;

        blockEvent(e);

        if (evtName === "mousedown" || evtName === "click") {
          queueSend(btn);
        }
      },
      true
    );
  }

  document.addEventListener(
    "keydown",
    (e) => {
      if (!isActiveForCurrentSite()) return;

      // 1. Enter / Space while Send button itself has focus
      if (e.key === "Enter" || e.key === " ") {
        const focusedBtn = findSendButton(document.activeElement);
        if (focusedBtn && !bypassButtons.has(focusedBtn)) {
          blockEvent(e);
          queueSend(focusedBtn);
          return;
        }
      }

      // 2. Ctrl+Enter / Cmd+Enter inside compose area
      if (settings.interceptShortcuts && (e.ctrlKey || e.metaKey) && e.key === "Enter") {
        const composeRoot = activeProvider.getComposeRoot(e.target);
        if (!composeRoot) return;
        const sendBtn = activeProvider.findSendButtonInRoot(composeRoot);
        if (sendBtn && !bypassButtons.has(sendBtn)) {
          blockEvent(e);
          queueSend(sendBtn);
        }
      }
    },
    true
  );

  // Warn before closing tab if an email is still counting down
  window.addEventListener("beforeunload", (e) => {
    if (settings.warnOnClose && pendingByButton.size > 0) {
      e.preventDefault();
      e.returnValue = "";
    }
  });
})();
