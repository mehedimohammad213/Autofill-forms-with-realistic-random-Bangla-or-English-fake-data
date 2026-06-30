import { queryAllDeep } from "./domQuery.js";
import {
  fillByHints,
  fillByProfileField,
  fillCheckbox,
  fillContentEditable,
  fillRadio,
  fillSelectFallback,
  fillTextControl,
} from "./fillers.js";
import {
  getFieldHints,
  isAgreementField,
  isDateField,
  isSkippableInput,
  isVisible,
} from "./fieldHints.js";
import { getFallbackValue, matchProfileField } from "./fieldMatch.js";
import type { AutofillProfile, AutofillStats } from "../types.js";

const INPUT_SELECTOR =
  "input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset]):not([type=image]):not([type=file]), textarea, select, [contenteditable='true'], [role='textbox'], [role='combobox']";

function createStats(): AutofillStats {
  return { filled: 0, inputs: 0, selects: 0, checkboxes: 0, radios: 0, dates: 0, custom: 0, fallback: 0 };
}

function mark(stats: AutofillStats, kind: keyof Omit<AutofillStats, "filled">): void {
  stats[kind] += 1;
  stats.filled += 1;
}

export function autofillPage(profile: AutofillProfile): number {
  const stats = createStats();
  const filledElements = new WeakSet<Element>();

  const elements = queryAllDeep<Element>(INPUT_SELECTOR);

  // Pass 1: text inputs, textareas, selects, contenteditable with known field names
  elements.forEach((element) => {
    if (!isVisible(element) || filledElements.has(element)) return;

    if (element instanceof HTMLInputElement) {
      if (isSkippableInput(element)) return;

      if (element.type === "checkbox") return;
      if (element.type === "radio") return;

      const hints = getFieldHints(element);
      const matched = matchProfileField(hints);
      const isDate = element.type === "date" || element.type === "datetime-local" || isDateField(hints);

      if (matched && fillByProfileField(element, profile, matched)) {
        filledElements.add(element);
        mark(stats, isDate ? "dates" : "inputs");
        return;
      }

      if (isDate && fillByProfileField(element, profile, "birthDate")) {
        filledElements.add(element);
        mark(stats, "dates");
        return;
      }
    }

    if (element instanceof HTMLSelectElement) {
      const hints = getFieldHints(element);
      const matched = matchProfileField(hints);
      if (matched ? fillByProfileField(element, profile, matched) : fillSelectFallback(element, profile)) {
        filledElements.add(element);
        mark(stats, "selects");
      }
      return;
    }

    if (element instanceof HTMLTextAreaElement) {
      if (fillByHints(element, profile)) {
        filledElements.add(element);
        mark(stats, "inputs");
      }
      return;
    }

    if (element.getAttribute("contenteditable") === "true" || element.getAttribute("role") === "textbox") {
      if (fillByHints(element, profile)) {
        filledElements.add(element);
        mark(stats, "custom");
      }
    }
  });

  // Pass 2: checkboxes (terms/agreements + empty optional boxes)
  queryAllDeep<HTMLInputElement>("input[type='checkbox']").forEach((checkbox) => {
    if (!isVisible(checkbox) || filledElements.has(checkbox)) return;

    const hints = getFieldHints(checkbox);
    if (isAgreementField(hints) || !checkbox.checked) {
      if (fillCheckbox(checkbox)) {
        filledElements.add(checkbox);
        mark(stats, "checkboxes");
      }
    }
  });

  // Pass 3: radio groups — pick one per group
  const radioGroups = new Map<string, HTMLInputElement[]>();
  queryAllDeep<HTMLInputElement>("input[type='radio']").forEach((radio) => {
    if (!isVisible(radio) || !radio.name) return;
    const group = radioGroups.get(radio.name) ?? [];
    group.push(radio);
    radioGroups.set(radio.name, group);
  });

  radioGroups.forEach((radios) => {
    if (radios.some((r) => r.checked)) return;
    const enabled = radios.filter((r) => !r.disabled);
    const pick = enabled[Math.floor(Math.random() * enabled.length)] ?? enabled[0];
    if (pick && fillRadio(pick)) {
      filledElements.add(pick);
      mark(stats, "radios");
    }
  });

  // Pass 4: fallback for oddly named empty fields
  elements.forEach((element) => {
    if (!isVisible(element) || filledElements.has(element)) return;

    if (element instanceof HTMLInputElement) {
      if (isSkippableInput(element) || element.type === "checkbox" || element.type === "radio") return;
      if (element.value.trim()) return;

      const hints = getFieldHints(element);
      const fallback = getFallbackValue(element, hints, profile, false);
      if (fillTextControl(element, fallback)) {
        filledElements.add(element);
        mark(stats, "fallback");
      }
      return;
    }

    if (element instanceof HTMLSelectElement && !element.value) {
      if (fillSelectFallback(element, profile)) {
        filledElements.add(element);
        mark(stats, "fallback");
      }
      return;
    }

    if (element instanceof HTMLTextAreaElement && !element.value.trim()) {
      const hints = getFieldHints(element);
      const fallback = getFallbackValue(element, hints, profile, true);
      if (fillTextControl(element, fallback)) {
        filledElements.add(element);
        mark(stats, "fallback");
      }
      return;
    }

    if (
      (element.getAttribute("contenteditable") === "true" || element.getAttribute("role") === "textbox") &&
      !element.textContent?.trim()
    ) {
      const hints = getFieldHints(element);
      const fallback = getFallbackValue(element, hints, profile, true);
      if (fillContentEditable(element, fallback)) {
        filledElements.add(element);
        mark(stats, "fallback");
      }
    }
  });

  return stats.filled;
}
