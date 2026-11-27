import { describe, expect, it } from "vitest";
import { getRulebook } from "../data/rulebooks/index.js";
import {
  PATIENT_PORTRAITS,
  generatePatients,
} from "./patientGenerator.js";
import { getPatientCharacterId } from "../lib/patientCharacters.js";

function portraitKey(portrait) {
  if (!portrait) return "";
  if (typeof portrait === "string") return portrait;
  return portrait.id || portrait.src || "";
}

describe("patientGenerator portraits", () => {
  it("builds a patient portrait catalog excluding FinalCombo", () => {
    expect(PATIENT_PORTRAITS.length).toBe(20);
    expect(PATIENT_PORTRAITS.every((p) => p.id && p.src)).toBe(true);
    expect(PATIENT_PORTRAITS.some((p) => p.id === "FinalCombo")).toBe(false);
  });

  it("assigns a valid portrait to every generated patient", () => {
    const rulebook = getRulebook(1);
    const patients = generatePatients(rulebook, "seed", 5);
    const ids = new Set(PATIENT_PORTRAITS.map((p) => p.id));
    for (const patient of patients) {
      expect(portraitKey(patient.portrait)).toBeTruthy();
      expect(ids.has(patient.portrait.id)).toBe(true);
      expect(patient.id).toMatch(/^PAT-\d{4}-[A-Z]{2}$/);
      expect(patient.name.length).toBeGreaterThan(0);
      expect(Array.isArray(patient.symptoms)).toBe(true);
    }
  });

  it("is deterministic for same seed/rulebook/count", () => {
    const rulebook = getRulebook(4);
    const a = generatePatients(rulebook, "same-seed", 8).map((p) => portraitKey(p.portrait));
    const b = generatePatients(rulebook, "same-seed", 8).map((p) => portraitKey(p.portrait));
    expect(a).toEqual(b);
  });

  it("shows portrait variety across a queue", () => {
    const rulebook = getRulebook(4);
    const patients = generatePatients(rulebook, "variety-seed", 20);
    const unique = new Set(patients.map((p) => portraitKey(p.portrait)));
    expect(unique.size).toBeGreaterThanOrEqual(5);
  });

  it("does not repeat the entrance character on adjacent patients", () => {
    const patients = generatePatients(getRulebook(4), "entrance-seed", 20);
    const characters = patients.map((patient) =>
      getPatientCharacterId(patient.portrait.id),
    );

    for (let index = 1; index < characters.length; index += 1) {
      expect(characters[index]).not.toBe(characters[index - 1]);
    }
  });
});
