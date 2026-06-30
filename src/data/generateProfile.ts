import { faker as fakerEN } from "@faker-js/faker";
import {
  BANGLA_CITIES,
  BANGLA_COMPANIES,
  BANGLA_FIRST_NAMES,
  BANGLA_GENERIC_TEXTS,
  BANGLA_JOB_TITLES,
  BANGLA_LAST_NAMES,
  BANGLA_LONG_TEXTS,
  BANGLA_STATES,
  BANGLA_STREETS,
  EMAIL_DOMAINS,
  EMAIL_LOCAL_PARTS,
} from "./banglaData.js";
import type { AutofillProfile, Language } from "../types.js";

function pick<T>(items: T[]): T {
  return fakerEN.helpers.arrayElement(items);
}

function birthParts(date: Date): Pick<AutofillProfile, "birthDate" | "birthDateDisplay" | "birthDay" | "birthMonth" | "birthYear" | "age"> {
  const birthDate = date.toISOString().slice(0, 10);
  const birthDay = String(date.getDate()).padStart(2, "0");
  const birthMonth = String(date.getMonth() + 1).padStart(2, "0");
  const birthYear = String(date.getFullYear());
  const age = String(new Date().getFullYear() - date.getFullYear());

  return {
    birthDate,
    birthDateDisplay: `${birthDay}/${birthMonth}/${birthYear}`,
    birthDay,
    birthMonth,
    birthYear,
    age,
  };
}

function generateEnglishProfile(): AutofillProfile {
  const firstName = fakerEN.person.firstName();
  const lastName = fakerEN.person.lastName();
  const birth = birthParts(fakerEN.date.birthdate({ min: 18, max: 65, mode: "age" }));

  return {
    firstName,
    lastName,
    fullName: fakerEN.person.fullName({ firstName, lastName }),
    email: fakerEN.internet.email({ firstName, lastName }),
    phone: fakerEN.phone.number({ style: "national" }),
    address: fakerEN.location.streetAddress(),
    city: fakerEN.location.city(),
    state: fakerEN.location.state(),
    zipCode: fakerEN.location.zipCode(),
    country: fakerEN.location.country(),
    company: fakerEN.company.name(),
    jobTitle: fakerEN.person.jobTitle(),
    website: fakerEN.internet.url(),
    username: fakerEN.internet.username({ firstName, lastName }),
    password: fakerEN.internet.password({ length: 12 }),
    genericText: fakerEN.lorem.words(4),
    longText: fakerEN.lorem.paragraph(),
    number: String(fakerEN.number.int({ min: 1, max: 9999 })),
    ...birth,
  };
}

function generateBanglaProfile(): AutofillProfile {
  const firstName = pick(BANGLA_FIRST_NAMES);
  const lastName = pick(BANGLA_LAST_NAMES);
  const houseNo = fakerEN.number.int({ min: 1, max: 999 });
  const street = pick(BANGLA_STREETS);
  const emailUser = pick(EMAIL_LOCAL_PARTS);
  const emailDomain = pick(EMAIL_DOMAINS);
  const phoneSuffix = fakerEN.string.numeric(8);
  const birth = birthParts(fakerEN.date.birthdate({ min: 18, max: 65, mode: "age" }));

  return {
    firstName,
    lastName,
    fullName: `${firstName} ${lastName}`,
    email: `${emailUser}.${pick(EMAIL_LOCAL_PARTS)}${fakerEN.number.int({ min: 1, max: 999 })}@${emailDomain}`,
    phone: `01${phoneSuffix}`,
    address: `${houseNo}, ${street}`,
    city: pick(BANGLA_CITIES),
    state: pick(BANGLA_STATES),
    zipCode: fakerEN.string.numeric(4),
    country: "বাংলাদেশ",
    company: pick(BANGLA_COMPANIES),
    jobTitle: pick(BANGLA_JOB_TITLES),
    website: fakerEN.internet.url(),
    username: `${emailUser}${fakerEN.number.int({ min: 10, max: 99 })}`,
    password: fakerEN.internet.password({ length: 12 }),
    genericText: pick(BANGLA_GENERIC_TEXTS),
    longText: pick(BANGLA_LONG_TEXTS),
    number: String(fakerEN.number.int({ min: 1, max: 9999 })),
    ...birth,
  };
}

export function generateProfile(language: Language): AutofillProfile {
  return language === "bangla" ? generateBanglaProfile() : generateEnglishProfile();
}
