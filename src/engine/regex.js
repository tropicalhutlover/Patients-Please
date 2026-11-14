// regex validators for patient documents.
// each pattern is anchored (^ and $) so the WHOLE string must match.

export const PATTERNS = {
  // patient ID's!
  // PAT-1234-AB
  patientId: /^PAT-[0-9]{4}-[A-Z]{2}$/,

  // YYYY-MM-DD format
  date: /^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/,

  // 0 to 130, no leading zeros
  age: /^(0|[1-9][0-9]?|1[0-2][0-9]|130)$/,

  // M or F only
  sex: /^(M|F)$/,

  // letters, optional spaces, hyphens, apostrophes
  name: /^[A-Za-z]+([ '-][A-Za-z]+)*$/,
};

function check(pattern, value) {
  return typeof value === "string" && pattern.test(value);
}

export const isValidPatientId = (value) => check(PATTERNS.patientId, value);
export const isValidDate = (value) => check(PATTERNS.date, value);
export const isValidAge = (value) => check(PATTERNS.age, String(value));
export const isValidSex = (value) => check(PATTERNS.sex, value);
export const isValidName = (value) => check(PATTERNS.name, value);
