export function normalize(value: string): string {
  return value.toLowerCase().replace(/[\s_-]/g, "");
}

export function getFieldHints(element: Element): string[] {
  const raw: string[] = [];

  if (element instanceof HTMLElement) {
    raw.push(
      element.getAttribute("name") ?? "",
      element.id ?? "",
      element.getAttribute("aria-label") ?? "",
      element.getAttribute("placeholder") ?? "",
      element.getAttribute("autocomplete") ?? "",
      element.getAttribute("data-testid") ?? "",
      element.getAttribute("data-field") ?? "",
      element.getAttribute("data-name") ?? "",
      element.getAttribute("title") ?? "",
      element.getAttribute("role") ?? ""
    );

    if (element.id) {
      const label = element.ownerDocument.querySelector(`label[for="${CSS.escape(element.id)}"]`);
      if (label?.textContent) raw.push(label.textContent);
    }

    const parentLabel = element.closest("label");
    if (parentLabel?.textContent) raw.push(parentLabel.textContent);

    const labelledBy = element.getAttribute("aria-labelledby");
    if (labelledBy) {
      labelledBy.split(/\s+/).forEach((id) => {
        const ref = element.ownerDocument.getElementById(id);
        if (ref?.textContent) raw.push(ref.textContent);
      });
    }

    const fieldset = element.closest("fieldset");
    const legend = fieldset?.querySelector("legend");
    if (legend?.textContent) raw.push(legend.textContent);

    const formGroup = element.closest(
      "[class*='field'], [class*='form-group'], [class*='input-group'], [class*='FormField']"
    );
    if (formGroup) {
      const groupLabel = formGroup.querySelector("label, .label, [class*='label']");
      if (groupLabel?.textContent && !parentLabel) raw.push(groupLabel.textContent);
    }
  }

  if (element instanceof HTMLInputElement) {
    raw.push(element.type);
  }

  return raw.filter(Boolean).map(normalize);
}

export function isVisible(element: Element): boolean {
  if (!(element instanceof HTMLElement)) return false;
  if (element.closest("[hidden], [aria-hidden='true']")) return false;

  const style = getComputedStyle(element);
  if (style.display === "none" || style.visibility === "hidden") return false;

  const rect = element.getBoundingClientRect();
  return rect.width > 0 || rect.height > 0;
}

export function isSkippableInput(input: HTMLInputElement): boolean {
  const type = input.type.toLowerCase();
  return ["hidden", "submit", "button", "reset", "image", "file"].includes(type);
}

export function isAgreementField(hints: string[]): boolean {
  return hints.some((hint) =>
    ["agree", "terms", "accept", "consent", "subscribe", "newsletter", "policy", "confirm", "optin"].some((key) =>
      hint.includes(key)
    )
  );
}

export function isDateField(hints: string[]): boolean {
  return hints.some((hint) =>
    ["date", "birth", "birthday", "dob", "day", "month", "year", "age"].some((key) => hint.includes(key))
  );
}

export function isLongTextField(element: Element, hints: string[]): boolean {
  if (element instanceof HTMLTextAreaElement) return true;
  if (element.getAttribute("role") === "textbox" && element.getAttribute("aria-multiline") === "true") return true;
  return hints.some((hint) => ["comment", "message", "description", "bio", "about", "note", "details"].some((k) => hint.includes(k)));
}
