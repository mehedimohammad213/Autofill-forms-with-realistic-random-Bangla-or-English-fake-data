export type Language = "bangla" | "english";

export interface AutofillProfile {
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  company: string;
  jobTitle: string;
  website: string;
  username: string;
  password: string;
  birthDate: string;
  birthDateDisplay: string;
  birthDay: string;
  birthMonth: string;
  birthYear: string;
  age: string;
  genericText: string;
  longText: string;
  number: string;
}

export type ProfileField = keyof AutofillProfile;

export interface AutofillStats {
  filled: number;
  inputs: number;
  selects: number;
  checkboxes: number;
  radios: number;
  dates: number;
  custom: number;
  fallback: number;
}
