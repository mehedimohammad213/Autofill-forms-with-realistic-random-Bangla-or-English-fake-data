import { autofillPage } from "./autofill/index.js";
import { generateProfile } from "./data/generateProfile.js";
import type { Language } from "./types.js";

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.action !== "autofill") {
    return false;
  }

  const language = message.language as Language;

  if (language !== "bangla" && language !== "english") {
    sendResponse({ success: false, error: "Unknown language" });
    return false;
  }

  const profile = generateProfile(language);
  const filled = autofillPage(profile);
  sendResponse({ success: true, filled, language });
  return true;
});
