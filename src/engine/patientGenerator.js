// seeded patient generator
import { getPatientCharacterId } from "../lib/patientCharacters.js";

const PORTRAIT_MODULES = import.meta.glob("../assets/portraits/*.png", {
  eager: true,
  import: "default",
});

export const PATIENT_PORTRAITS = Object.entries(PORTRAIT_MODULES)
  .map(([path, src]) => {
    const file = path.split(/[\\/]/).pop() || path;
    const id = file.replace(/\.png$/i, "");
    return { id, src, alt: `Portrait of ${id.replaceAll("_", " ")}` };
  })
  .filter((portrait) => portrait.id !== "FinalCombo")
  .sort((a, b) => a.id.localeCompare(b.id));

const FIRST_NAMES = [
  "Dean",
  "Percy",
  "Jose",
  "Leon",
  "Sam",
  "Bjorn",
  "Risa",
  "May",
  "Miguel",
  "Grace",
  "Paolo",
  "Sean",
  "Thomas",
  "Clara",
  "Justin",
  "Chris",
];
const LAST_NAMES = [
  "Santos",
  "Reyes",
  "Ng",
  "Bautista",
  "Garcia",
  "Mendoza",
  "Roxas",
  "Ramirez",
  "Aquino",
  "Flores",
  "Rodriquez",
  "dela Cruz",
];
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// seeded random numbers

function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// returns a function that gives numbers in [0, 1), repeatable
export function createRng(seed) {
  let a = typeof seed === "number" ? seed >>> 0 : hashSeed(String(seed));
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const int = (rng, min, max) => min + Math.floor(rng() * (max - min + 1));
const pick = (rng, list) => list[Math.floor(rng() * list.length)];

function shuffle(rng, list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const digits = (rng, n) =>
  Array.from({ length: n }, () => int(rng, 0, 9)).join("");
const letters = (rng, n) =>
  Array.from({ length: n }, () => pick(rng, [...LETTERS])).join("");

// IDs

const validId = (rng) => `PAT-${digits(rng, 4)}-${letters(rng, 2)}`;

// these should FAIL the patient ID regex (tests check this)
const BAD_ID_MAKERS = [
  (rng) => `PAT-${digits(rng, 3)}-${letters(rng, 2)}`, // too few digits
  (rng) => `PAT-${digits(rng, 5)}-${letters(rng, 2)}`, // too many digits
  (rng) => `PAT-${digits(rng, 4)}-${letters(rng, 2).toLowerCase()}`, // lowercase suffix
  (rng) => `PAT${digits(rng, 4)}${letters(rng, 2)}`, // missing hyphens
  (rng) => `PT-${digits(rng, 4)}-${letters(rng, 2)}`, // wrong prefix
  (rng) => `PAT-${digits(rng, 4)}-${letters(rng, 3)}`, // three letters
];

// symptoms

// seen = symptoms already given to earlier patients in this queue; unseen ones get picked first so every symptom of the day gets its turn
function pickSymptoms(rulebook, rng, ruleBias, seen = new Set()) {
  const { alphabet, rules } = rulebook;
  const chosen = new Set();

  if (rules.length > 0 && rng() < ruleBias) {
    // builds patient around one of todays rules so every outcome shows up
    for (const symptom of pick(rng, rules).all) chosen.add(symptom);
    if (rng() < 0.3) {
      const unseen = alphabet.filter((s) => !seen.has(s));
      chosen.add(pick(rng, unseen.length > 0 ? unseen : alphabet));
    }
  } else {
    const count = Math.min(pick(rng, [1, 1, 2, 2, 3]), alphabet.length);
    const unseenFirst = shuffle(rng, alphabet).sort(
      (a, b) => seen.has(a) - seen.has(b),
    );
    for (const symptom of unseenFirst.slice(0, count)) chosen.add(symptom);
  }

  // safety net: never return a patient with no symptoms
  if (chosen.size === 0 && alphabet.length > 0) chosen.add(pick(rng, alphabet));

  return shuffle(rng, [...chosen]); // order never matters to the DFA
}

// patients

// one patient for the given rulebook
// options.badIdRate: chance of a malformed ID (only used once REFERRED is unlocked)
// options.ruleBias:  chance a patient is built around one of the day's rules
// options.seen:      symptoms earlier patients already had (set by generatePatients)
export function generatePatient(
  rulebook,
  rng,
  {
    badIdRate = 0.2,
    ruleBias = 0.5,
    seen,
    excludePortraitCharacter,
  } = {},
) {
  const canHaveBadId = rulebook.availableDepartments.includes("REFERRED");
  const makeBad = canHaveBadId && rng() < badIdRate;
  const portraitChoices = PATIENT_PORTRAITS.filter(
    (portrait) =>
      getPatientCharacterId(portrait.id) !== excludePortraitCharacter,
  );

  return {
    id: makeBad ? pick(rng, BAD_ID_MAKERS)(rng) : validId(rng),
    name: `${pick(rng, FIRST_NAMES)} ${pick(rng, LAST_NAMES)}`,
    age: int(rng, 0, 95),
    sex: pick(rng, ["M", "F"]),
    symptoms: pickSymptoms(rulebook, rng, ruleBias, seen),
    portrait: pick(rng, portraitChoices),
  };
}

// patients that must show up early in the queue, in a random order:
//  - scripted patients (Day 1 tutorial), one random option each
//  - one patient per active policy change, so the new rule is always tested
//  - one patient per ended policy, so going back to normal is tested too
// returns Map(queue position -> symptoms)
function forcedPatients(rulebook, rng, count) {
  const entries = [
    ...(rulebook.scriptedPatients ?? []).map((scripted) => scripted.options),
    ...(rulebook.policyChanges ?? []).map((change) => [change.all]),
    ...(rulebook.policyLifted ?? []).map((lifted) => [lifted.all]),
  ];
  const forced = new Map();
  const range = Math.min(count, Math.max(4, entries.length));
  if (range === 0 || entries.length === 0) return forced;

  const positions = shuffle(
    rng,
    Array.from({ length: range }, (_, i) => i),
  );
  entries.slice(0, range).forEach((options, i) => {
    forced.set(positions[i], shuffle(rng, [...pick(rng, options)]));
  });
  return forced;
}

// a batch of patients for one day. Every patient has a different ID and a
// different set of symptoms, so no two patients of the same day look alike.
// (a day can only hold as many patients as it has different symptom sets)
export function generatePatients(rulebook, seed, count, options = {}) {
  if (!Number.isInteger(count) || count < 0) {
    throw new Error(`count must be a non-negative integer, got ${count}`);
  }
  const rng = createRng(`${seed}:day${rulebook.day}`);
  const usedIds = new Set();
  const usedSymptoms = new Set();
  const patients = [];
  const symptomKey = (patient) => [...patient.symptoms].sort().join("+");
  const seenSymptoms = new Set();
  const forced = forcedPatients(rulebook, rng, count);
  // the symptoms of forced patients are reserved: random patients never take them
  const reserved = new Set();
  for (const symptoms of forced.values()) {
    const key = symptomKey({ symptoms });
    if (reserved.has(key)) {
      throw new Error(`Two forced patients have the same symptoms: ${key}`);
    }
    reserved.add(key);
  }
  let attempts = 0;

  while (patients.length < count) {
    if (++attempts > count * 1000 + 1000) {
      throw new Error(
        "Could not generate enough patients with different symptoms for this rulebook",
      );
    }
    let patient = generatePatient(rulebook, rng, {
      ...options,
      seen: seenSymptoms,
      excludePortraitCharacter:
        patients.length > 0
          ? getPatientCharacterId(patients[patients.length - 1].portrait.id)
          : undefined,
    });
    // forced patient: exactly the wanted symptoms and a valid ID, so the
    // answer depends only on the rule being tested
    const wanted = forced.get(patients.length);
    if (wanted) {
      patient = { ...patient, id: validId(rng), symptoms: wanted };
    }
    const key = symptomKey(patient);
    if (usedIds.has(patient.id)) continue;
    // never the same symptoms as another patient of the day
    if (usedSymptoms.has(key) || (!wanted && reserved.has(key))) continue;
    usedIds.add(patient.id);
    usedSymptoms.add(key);
    patient.symptoms.forEach((symptom) => seenSymptoms.add(symptom));
    patients.push(patient);
  }
  return patients;
}
