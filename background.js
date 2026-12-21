// MAILDO — Background Service Worker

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
  },
  stats: {
    undone: 0,
    sent: 0
  }
};

chrome.runtime.onInstalled.addListener(async () => {
  const existing = await chrome.storage.local.get(null);
  const merged = {
    ...DEFAULT_SETTINGS,
    ...existing,
    providers: {
      ...DEFAULT_SETTINGS.providers,
      ...(existing.providers || {})
    },
    stats: {
      ...DEFAULT_SETTINGS.stats,
      ...(existing.stats || {})
    }
  };
  await chrome.storage.local.set(merged);
  updateBadge(merged.enabled, merged.delaySeconds);
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local") return;
  if (changes.enabled || changes.delaySeconds) {
    chrome.storage.local.get(["enabled", "delaySeconds"], (data) => {
      updateBadge(data.enabled !== false, data.delaySeconds ?? 10);
    });
  }
});

function updateBadge(enabled, delaySeconds) {
  if (!enabled) {
    chrome.action.setBadgeText({ text: "OFF" });
    chrome.action.setBadgeBackgroundColor({ color: "#64748b" });
  } else {
    chrome.action.setBadgeText({ text: `${delaySeconds}s` });
    chrome.action.setBadgeBackgroundColor({ color: "#2563eb" });
  }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "INCREMENT_STAT" && (message.stat === "undone" || message.stat === "sent")) {
    chrome.storage.local.get(["stats"], (data) => {
      const stats = { ...DEFAULT_SETTINGS.stats, ...(data.stats || {}) };
      stats[message.stat] = (stats[message.stat] || 0) + 1;
      chrome.storage.local.set({ stats }, () => {
        sendResponse({ ok: true, stats });
      });
    });
    return true;
  }
});
