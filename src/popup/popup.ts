import type { Language } from "../types.js";

const languageSelect = document.getElementById("language") as HTMLSelectElement;
const autofillBtn = document.getElementById("autofill-btn") as HTMLButtonElement;
const statusEl = document.getElementById("status") as HTMLParagraphElement;

const STORAGE_KEY = "selectedLanguage";

async function loadSavedLanguage(): Promise<void> {
  const result = await chrome.storage.sync.get(STORAGE_KEY);
  const saved = result[STORAGE_KEY] as Language | undefined;
  if (saved === "bangla" || saved === "english") {
    languageSelect.value = saved;
  }
}

function setStatus(message: string, type: "success" | "error" | "info" = "info"): void {
  statusEl.textContent = message;
  statusEl.className = `status ${type}`;
}

async function autofillActiveTab(): Promise<void> {
  const language = languageSelect.value as Language;
  await chrome.storage.sync.set({ [STORAGE_KEY]: language });

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) {
    setStatus("No active tab found.", "error");
    return;
  }

  try {
    const response = await chrome.tabs.sendMessage(tab.id, {
      action: "autofill",
      language,
    });

    if (response?.success) {
      const label = language === "bangla" ? "Bangla" : "English";
      setStatus(`Filled ${response.filled} field(s) with random ${label} data.`, "success");
    } else {
      setStatus(response?.error ?? "Autofill failed.", "error");
    }
  } catch {
    setStatus("Cannot autofill this page. Try refreshing the tab.", "error");
  }
}

autofillBtn.addEventListener("click", () => {
  void autofillActiveTab();
});

void loadSavedLanguage();
