// MAILDO — Popup Settings Logic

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

const enabledToggle = document.getElementById("enabledToggle");
const controlsArea = document.getElementById("controlsArea");
const delayValue = document.getElementById("delayValue");
const delayRange = document.getElementById("delayRange");
const presetButtons = document.querySelectorAll("#presetGroup .chip");
const providerToggles = document.querySelectorAll(".provider-toggle");
const shortcutToggle = document.getElementById("shortcutToggle");
const warnCloseToggle = document.getElementById("warnCloseToggle");
const statUndone = document.getElementById("statUndone");
const statSent = document.getElementById("statSent");
const resetStatsBtn = document.getElementById("resetStatsBtn");

let currentState = structuredClone(DEFAULT_SETTINGS);

function render() {
  enabledToggle.checked = currentState.enabled;
  controlsArea.classList.toggle("disabled", !currentState.enabled);

  delayRange.value = currentState.delaySeconds;
  delayValue.textContent = `${currentState.delaySeconds}s`;

  presetButtons.forEach((btn) => {
    const val = Number(btn.dataset.delay);
    btn.classList.toggle("active", val === currentState.delaySeconds);
  });

  providerToggles.forEach((input) => {
    const key = input.dataset.provider;
    input.checked = currentState.providers[key] !== false;
  });

  shortcutToggle.checked = currentState.interceptShortcuts !== false;
  warnCloseToggle.checked = currentState.warnOnClose !== false;

  statUndone.textContent = currentState.stats.undone ?? 0;
  statSent.textContent = currentState.stats.sent ?? 0;
}

function save(partial) {
  currentState = {
    ...currentState,
    ...partial,
    providers: {
      ...currentState.providers,
      ...(partial.providers || {})
    },
    stats: {
      ...currentState.stats,
      ...(partial.stats || {})
    }
  };
  chrome.storage.local.set(currentState);
  render();
}

chrome.storage.local.get(null, (data) => {
  currentState = {
    ...DEFAULT_SETTINGS,
    ...data,
    providers: {
      ...DEFAULT_SETTINGS.providers,
      ...(data?.providers || {})
    },
    stats: {
      ...DEFAULT_SETTINGS.stats,
      ...(data?.stats || {})
    }
  };
  render();
});

enabledToggle.addEventListener("change", () => {
  save({ enabled: enabledToggle.checked });
});

delayRange.addEventListener("input", () => {
  const secs = Number(delayRange.value);
  save({ delaySeconds: secs });
});

presetButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const secs = Number(btn.dataset.delay);
    save({ delaySeconds: secs });
  });
});

providerToggles.forEach((input) => {
  input.addEventListener("change", () => {
    const key = input.dataset.provider;
    save({ providers: { [key]: input.checked } });
  });
});

shortcutToggle.addEventListener("change", () => {
  save({ interceptShortcuts: shortcutToggle.checked });
});

warnCloseToggle.addEventListener("change", () => {
  save({ warnOnClose: warnCloseToggle.checked });
});

resetStatsBtn.addEventListener("click", () => {
  save({ stats: { undone: 0, sent: 0 } });
});
