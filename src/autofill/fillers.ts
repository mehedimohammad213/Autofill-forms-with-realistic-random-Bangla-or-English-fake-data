import { getFieldHints, isLongTextField } from "./fieldHints.js";
import { getFallbackValue, getProfileValue, matchProfileField, pickSelectValue } from "./fieldMatch.js";
import type { AutofillProfile, ProfileField } from "../types.js";

function dispatchInputEvents(element: HTMLElement): void {
  element.dispatchEvent(new Event("input", { bubbles: true }));
  element.dispatchEvent(new Event("change", { bubbles: true }));
}

function setNativeValue(element: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  const prototype =
    element instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;

  if (setter) {
    setter.call(element, value);
  } else {
    element.value = value;
  }
}

export function fillTextControl(
  element: HTMLInputElement | HTMLTextAreaElement,
  value: string
): boolean {
  if (element.disabled || element.readOnly) return false;
  if (element.value.trim()) return false;

  element.focus();
  setNativeValue(element, value);
  dispatchInputEvents(element);
  return true;
}

export function fillContentEditable(element: HTMLElement, value: string): boolean {
  if (element.getAttribute("contenteditable") !== "true" && element.getAttribute("role") !== "textbox") {
    return false;
  }
  if (element.textContent?.trim()) return false;

  element.focus();
  element.textContent = value;
  dispatchInputEvents(element);
  return true;
}

export function fillSelect(select: HTMLSelectElement, value: string): boolean {
  if (select.disabled) return false;
  if (select.value && select.selectedIndex > 0) return false;

  const picked = pickSelectValue(select, value);
  if (!picked) return false;

  select.value = picked;
  dispatchInputEvents(select);
  return true;
}

export function fillCheckbox(input: HTMLInputElement): boolean {
  if (input.disabled || input.checked) return false;
  input.checked = true;
  dispatchInputEvents(input);
  return true;
}

export function fillRadio(input: HTMLInputElement): boolean {
  if (input.disabled || input.checked) return false;
  input.checked = true;
  dispatchInputEvents(input);
  return true;
}

export function fillByProfileField(
  element: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement,
  profile: AutofillProfile,
  field: ProfileField
): boolean {
  const value = getProfileValue(profile, field);
  if (!value) return false;

  if (element instanceof HTMLSelectElement) {
    return fillSelect(element, value);
  }

  if (element instanceof HTMLInputElement && ["date", "datetime-local", "month", "time"].includes(element.type)) {
    return fillTextControl(element, element.type === "datetime-local" ? `${profile.birthDate}T09:30` : value);
  }

  return fillTextControl(element, value);
}

export function fillByHints(
  element: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | HTMLElement,
  profile: AutofillProfile
): boolean {
  const hints = getFieldHints(element);
  const matched = matchProfileField(hints);

  if (matched && (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement)) {
    return fillByProfileField(element, profile, matched);
  }

  if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
    const longText = isLongTextField(element, hints);
    const fallback = getFallbackValue(element, hints, profile, longText);
    return fillTextControl(element, fallback);
  }

  if (element instanceof HTMLElement) {
    const longText = isLongTextField(element, hints);
    const fallback = getFallbackValue(element, hints, profile, longText);
    return fillContentEditable(element, fallback);
  }

  return false;
}

export function fillSelectFallback(select: HTMLSelectElement, profile: AutofillProfile): boolean {
  const hints = getFieldHints(select);
  const matched = matchProfileField(hints);
  const value = matched ? getProfileValue(profile, matched) : profile.genericText;
  return fillSelect(select, value);
}
