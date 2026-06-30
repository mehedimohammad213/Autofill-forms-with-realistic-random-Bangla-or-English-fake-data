import type { AutofillProfile, ProfileField } from "../types.js";

export const FIELD_PATTERNS: Array<{ keys: string[]; field: ProfileField }> = [
  { keys: ["firstname", "first-name", "first_name", "fname", "givenname"], field: "firstName" },
  { keys: ["lastname", "last-name", "last_name", "lname", "surname", "familyname"], field: "lastName" },
  { keys: ["fullname", "full-name", "full_name", "name"], field: "fullName" },
  { keys: ["email", "e-mail", "mail"], field: "email" },
  { keys: ["phone", "mobile", "tel", "telephone", "cell"], field: "phone" },
  { keys: ["address", "street", "addr"], field: "address" },
  { keys: ["city", "town"], field: "city" },
  { keys: ["state", "province", "region", "division"], field: "state" },
  { keys: ["zip", "zipcode", "postal", "postcode"], field: "zipCode" },
  { keys: ["country", "nation"], field: "country" },
  { keys: ["company", "organization", "organisation", "employer"], field: "company" },
  { keys: ["job", "jobtitle", "position", "occupation", "designation"], field: "jobTitle" },
  { keys: ["website", "url", "site"], field: "website" },
  { keys: ["username", "user", "login"], field: "username" },
  { keys: ["password", "pass", "pwd"], field: "password" },
  { keys: ["birthyear", "yearofbirth", "yyyy"], field: "birthYear" },
  { keys: ["birthmonth", "monthofbirth", "mm"], field: "birthMonth" },
  { keys: ["birthday", "birthdate", "dateofbirth", "dob"], field: "birthDate" },
  { keys: ["birthdaypart", "dayofbirth", "dd"], field: "birthDay" },
  { keys: ["age"], field: "age" },
];

export function matchProfileField(hints: string[]): ProfileField | null {
  for (const pattern of FIELD_PATTERNS) {
    if (hints.some((hint) => pattern.keys.some((key) => hint.includes(key)))) {
      return pattern.field;
    }
  }
  return null;
}

export function getProfileValue(profile: AutofillProfile, field: ProfileField): string {
  return profile[field];
}

export function getFallbackValue(
  element: Element,
  hints: string[],
  profile: AutofillProfile,
  isLongText: boolean
): string {
  if (element instanceof HTMLInputElement) {
    switch (element.type) {
      case "email":
        return profile.email;
      case "tel":
        return profile.phone;
      case "url":
        return profile.website;
      case "number":
        return profile.number;
      case "date":
        return profile.birthDate;
      case "datetime-local":
        return `${profile.birthDate}T09:30`;
      case "password":
        return profile.password;
      default:
        break;
    }
  }

  if (isLongText) return profile.longText;
  return profile.genericText;
}

export function pickSelectValue(select: HTMLSelectElement, preferred: string): string | null {
  const options = Array.from(select.options).filter((opt) => !opt.disabled && opt.value !== "");

  if (options.length === 0) return null;

  const normalizedPreferred = preferred.toLowerCase();

  const exact = options.find(
    (opt) =>
      opt.value.toLowerCase() === normalizedPreferred ||
      opt.textContent?.trim().toLowerCase() === normalizedPreferred
  );
  if (exact) return exact.value;

  const partial = options.find((opt) => {
    const text = opt.textContent?.trim().toLowerCase() ?? "";
    const value = opt.value.toLowerCase();
    return text.includes(normalizedPreferred) || normalizedPreferred.includes(text) || value.includes(normalizedPreferred);
  });
  if (partial) return partial.value;

  const nonPlaceholder = options.find((opt) => {
    const text = opt.textContent?.trim().toLowerCase() ?? "";
    return !["select", "choose", "pick", "--", "none"].some((p) => text.startsWith(p));
  });

  return (nonPlaceholder ?? options[0]).value;
}
