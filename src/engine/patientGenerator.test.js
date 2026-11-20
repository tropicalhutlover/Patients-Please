import { describe, test, expect } from "vitest";
import { RULEBOOKS } from "../data/rulebooks/index.js";
import { buildDfa, evaluatePatient, DEAD_STATE } from "./rulebook.js";
import {
  isValidPatientId,
  isValidName,
  isValidAge,
  isValidSex,
} from "./regex.js";
import {
  createRng,
  generatePatient,
  generatePatients,
} from "./patientGenerator.js";

const [day1, day2, day3] = RULEBOOKS;

describe("seeded randomness", () => {
  test("the same seed gives the same numbers", () => {
    const a = createRng("demo");
    const b = createRng("demo");
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  test("numbers stay within [0, 1)", () => {
    const rng = createRng(42);
    for (let i = 0; i < 1000; i++) {
      const n = rng();
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(1);
    }
  });

  test("the same seed gives identical patients", () => {
    expect(generatePatients(day3, "demo", 25)).toEqual(
      generatePatients(day3, "demo", 25),
    );
  });

  test("different seeds give different patients", () => {
    expect(generatePatients(day3, "seed-A", 25)).not.toEqual(
      generatePatients(day3, "seed-B", 25),
    );
  });

  test("generatePatient is repeatable with the same rng seed", () => {
    expect(generatePatient(day2, createRng("x"))).toEqual(
      generatePatient(day2, createRng("x")),
    );
  });
});

describe.each(RULEBOOKS.map((rb) => [`Day ${rb.day}`, rb]))(
  "%s patients",
  (_label, rulebook) => {
    const patients = generatePatients(rulebook, "test-seed", 400);
    const dfa = buildDfa(rulebook);

    test("only use symptoms from the day alphabet", () => {
      for (const p of patients) {
        for (const s of p.symptoms) expect(rulebook.alphabet).toContain(s);
      }
    });

    test("never trap the DFA in the dead state", () => {
      for (const p of patients) {
        expect(dfa.run(p.symptoms).finalState).not.toBe(DEAD_STATE);
      }
    });

    test("have well-formed name, age, and sex", () => {
      for (const p of patients) {
        expect(isValidName(p.name), p.name).toBe(true);
        expect(isValidAge(p.age), String(p.age)).toBe(true);
        expect(isValidSex(p.sex), p.sex).toBe(true);
      }
    });

    test("have unique IDs", () => {
      expect(new Set(patients.map((p) => p.id)).size).toBe(patients.length);
    });

    test("cover every unlocked department as a correct answer", () => {
      const answers = new Set(
        patients.map((p) => evaluatePatient(p, dfa).department),
      );
      for (const d of rulebook.availableDepartments)
        expect(answers).toContain(d);
    });
  },
);

describe("ID rules", () => {
  test("Day 1 never produces a malformed ID", () => {
    for (const p of generatePatients(day1, "ids", 300)) {
      expect(isValidPatientId(p.id), p.id).toBe(true);
    }
  });

  test("Day 2+ produces some malformed IDs, but not all", () => {
    for (const rulebook of [day2, day3]) {
      const bad = generatePatients(rulebook, "ids", 300).filter(
        (p) => !isValidPatientId(p.id),
      );
      expect(bad.length).toBeGreaterThan(0);
      expect(bad.length).toBeLessThan(300);
    }
  });

  test("badIdRate 0 means every ID is valid, even on Day 3", () => {
    for (const p of generatePatients(day3, "ids", 200, { badIdRate: 0 })) {
      expect(isValidPatientId(p.id)).toBe(true);
    }
  });

  test("every malformed ID kind really fails the regex", () => {
    // badIdRate 1 forces a malformed ID for every patient
    for (const p of generatePatients(day3, "bad-kinds", 300, {
      badIdRate: 1,
    })) {
      expect(isValidPatientId(p.id), p.id).toBe(false);
    }
  });

  test("malformed IDs are evaluated as REFERRED on Day 2+", () => {
    const dfa = buildDfa(day2);
    for (const p of generatePatients(day2, "bad-eval", 100, { badIdRate: 1 })) {
      expect(evaluatePatient(p, dfa).department).toBe("REFERRED");
    }
  });
});

describe("input checks", () => {
  test("rejects an invalid count", () => {
    expect(() => generatePatients(day1, "x", -1)).toThrow(/count/);
    expect(() => generatePatients(day1, "x", 2.5)).toThrow(/count/);
  });

  test("count 0 gives an empty list", () => {
    expect(generatePatients(day1, "x", 0)).toEqual([]);
  });
});
