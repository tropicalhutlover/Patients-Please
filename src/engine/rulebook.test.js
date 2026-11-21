import { describe, test, expect } from "vitest";
import { RULEBOOKS, getRulebook } from "../data/rulebooks/index.js";
import {
  buildDfa,
  evaluatePatient,
  DEAD_STATE,
  START_STATE,
} from "./rulebook.js";

const dfas = RULEBOOKS.map(buildDfa);
const [dfa1, dfa2, dfa3] = dfas;
const dept = (dfa, symptoms) => dfa.run(symptoms).output;
const symptomsOf = (state) => (state === START_STATE ? [] : state.split("+"));

describe("Difficulty progression", () => {
  test("unlocks departments day by day", () => {
    expect(dfa1.available).toEqual(["INPATIENT", "OUTPATIENT"]);
    expect(dfa2.available).toEqual([
      "INPATIENT",
      "OUTPATIENT",
      "URGENT",
      "REFERRED",
    ]);
    expect(dfa3.available).toEqual([
      "INPATIENT",
      "OUTPATIENT",
      "URGENT",
      "EMERGENCY",
      "QUARANTINE",
      "REFERRED",
    ]);
  });

  test("each day unlocks a superset of the previous day", () => {
    for (const d of dfa1.available) expect(dfa2.available).toContain(d);
    for (const d of dfa2.available) expect(dfa3.available).toContain(d);
  });

  test("state counts are 2^n + 1", () => {
    expect(dfa1.states.size).toBe(9); // 3 symptoms
    expect(dfa2.states.size).toBe(65); // 6 symptoms
    expect(dfa3.states.size).toBe(257); // 8 symptoms
  });

  test("no state outputs a locked department (except the dead state)", () => {
    for (const dfa of dfas) {
      for (const state of dfa.states) {
        if (state === DEAD_STATE) continue;
        expect(dfa.available).toContain(dfa.outputs[state]);
      }
    }
  });

  test("every unlocked department is reachable by some symptom set", () => {
    for (const dfa of dfas) {
      for (const d of dfa.available) {
        const reachable = dfa
          .acceptingStates(d)
          .filter((s) => s !== DEAD_STATE);
        expect(reachable.length).toBeGreaterThan(0);
      }
    }
  });

  test("getRulebook throws for a day that does not exist", () => {
    expect(() => getRulebook(99)).toThrow(/No rulebook/);
  });
});

describe("Monotonic rulebooks (later days never contradict earlier days, except announced policy changes)", () => {
  test.each([
    ["Day 1 -> Day 2", dfa1, dfa2, RULEBOOKS[1]],
    ["Day 2 -> Day 3", dfa2, dfa3, RULEBOOKS[2]],
  ])("%s", (_label, earlier, later, laterRulebook) => {
    const changes = laterRulebook.policyChanges ?? [];
    for (const state of earlier.states) {
      if (state === DEAD_STATE) continue;
      const symptoms = symptomsOf(state);
      const before = dept(earlier, symptoms);
      const after = dept(later, symptoms);
      if (after === before) continue;
      // the only allowed difference is a change announced in the later rulebook
      const announced = changes.some(
        (c) => c.now === after && c.all.every((s) => symptoms.includes(s)),
      );
      expect(
        announced,
        `${symptoms.join("+") || "none"}: ${before} -> ${after} was not announced`,
      ).toBe(true);
    }
  });
});

describe("Day 1 decisions (INPATIENT / OUTPATIENT only)", () => {
  test.each([
    [[], "OUTPATIENT"],
    [["COUGH"], "OUTPATIENT"],
    [["FEVER"], "OUTPATIENT"],
    [["SORE_THROAT"], "OUTPATIENT"],
    [["COUGH", "SORE_THROAT"], "OUTPATIENT"],
    [["FEVER", "COUGH"], "INPATIENT"],
    [["FEVER", "COUGH", "SORE_THROAT"], "INPATIENT"],
  ])("%j -> %s", (symptoms, expected) => {
    expect(dept(dfa1, symptoms)).toBe(expected);
  });
});

describe("Day 2 decisions (adds URGENT / REFERRED)", () => {
  test.each([
    [["SORE_THROAT"], "OUTPATIENT"],
    [["FEVER", "COUGH"], "INPATIENT"],
    [["CHEST_PAIN"], "URGENT"],
    [["CHEST_PAIN", "COUGH"], "INPATIENT"],
    [["FRACTURE"], "URGENT"],
    [["BURNS"], "REFERRED"],
    [["BURNS", "FRACTURE"], "REFERRED"], // referred outranks urgent
  ])("%j -> %s", (symptoms, expected) => {
    expect(dept(dfa2, symptoms)).toBe(expected);
  });
});

describe("Day 3 decisions (all six)", () => {
  test.each([
    [[], "OUTPATIENT"],
    [["RASH"], "OUTPATIENT"],
    [["FRACTURE"], "URGENT"],
    [["FEVER", "COUGH"], "QUARANTINE"], // announced policy change (Day 3 memo)
    [["FEVER", "COUGH", "CHEST_PAIN"], "QUARANTINE"],
    [["FEVER", "RASH"], "QUARANTINE"],
    [["FEVER", "RASH", "COUGH"], "QUARANTINE"], // quarantine outranks inpatient
    [["BURNS"], "REFERRED"],
    [["UNCONSCIOUS"], "EMERGENCY"],
    [["UNCONSCIOUS", "FEVER", "RASH"], "EMERGENCY"], // emergency outranks everything
  ])("%j -> %s", (symptoms, expected) => {
    expect(dept(dfa3, symptoms)).toBe(expected);
  });
});

describe("Determinism properties", () => {
  test("symptom order does not matter", () => {
    expect(dept(dfa3, ["RASH", "FEVER"])).toBe(dept(dfa3, ["FEVER", "RASH"]));
  });

  test("repeating a symptom changes nothing", () => {
    expect(dept(dfa3, ["FEVER", "FEVER", "RASH", "RASH"])).toBe("QUARANTINE");
  });

  test("an unknown symptom traps the DFA in the dead state", () => {
    expect(dfa3.run(["XYZ", "UNCONSCIOUS"]).finalState).toBe(DEAD_STATE);
    expect(dept(dfa3, ["FEVER", "XYZ", "COUGH"])).toBe("REFERRED");
  });

  test("a symptom from a later day is unknown on an earlier day", () => {
    expect(dfa1.run(["RASH"]).finalState).toBe(DEAD_STATE);
    expect(dfa2.run(["UNCONSCIOUS"]).finalState).toBe(DEAD_STATE);
  });
});

describe("evaluatePatient", () => {
  test("combines the DFA decision with the regex ID check", () => {
    const result = evaluatePatient(
      { id: "PAT-0001-AB", symptoms: ["FEVER", "RASH"] },
      dfa3,
    );
    expect(result.department).toBe("QUARANTINE");
    expect(result.idValid).toBe(true);
    expect(result.trace).toEqual(["START", "FEVER", "FEVER+RASH"]);
  });

  test("a malformed ID forces REFERRED once it is unlocked (Day 2+)", () => {
    const result = evaluatePatient(
      { id: "PAT-12-AB", symptoms: ["FRACTURE"] },
      dfa2,
    );
    expect(result.idValid).toBe(false);
    expect(result.department).toBe("REFERRED");
  });

  test("on Day 1 a malformed ID is flagged but does not change the department", () => {
    const result = evaluatePatient({ id: "PAT-12-AB", symptoms: [] }, dfa1);
    expect(result.idValid).toBe(false);
    expect(result.department).toBe("OUTPATIENT");
  });
});

describe("Rulebook validation", () => {
  const base = RULEBOOKS[0];

  test("rejects a rule whose result is locked today", () => {
    const bad = {
      ...base,
      rules: [{ all: ["FEVER"], result: "QUARANTINE", note: "x" }],
    };
    expect(() => buildDfa(bad)).toThrow(/not unlocked/);
  });

  test("rejects a defaultResult that is locked today", () => {
    expect(() => buildDfa({ ...base, defaultResult: "EMERGENCY" })).toThrow(
      /not unlocked/,
    );
  });

  test("rejects a rule that uses a symptom outside the alphabet", () => {
    const bad = {
      ...base,
      rules: [{ all: ["TELEPORTITIS"], result: "INPATIENT", note: "x" }],
    };
    expect(() => buildDfa(bad)).toThrow(/unknown symptom/);
  });

  test("rejects a missing availableDepartments list", () => {
    const bad = { ...base };
    delete bad.availableDepartments;
    expect(() => buildDfa(bad)).toThrow(/availableDepartments/);
  });
});
