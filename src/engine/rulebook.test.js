import { describe, test, expect } from "vitest";
import { RULEBOOKS, MAX_DAYS, getRulebook } from "../data/rulebooks/index.js";
import {
  buildDfa,
  evaluatePatient,
  DEAD_STATE,
  START_STATE,
} from "./rulebook.js";

const dfas = RULEBOOKS.map(buildDfa);
const [dfa1, dfa2, dfa3, dfa4, dfa5] = dfas;
const dept = (dfa, symptoms) => dfa.run(symptoms).output;
const symptomsOf = (state) => (state === START_STATE ? [] : state.split("+"));

describe("Difficulty progression", () => {
  test("there are five days", () => {
    expect(MAX_DAYS).toBe(5);
    expect(getRulebook(5).day).toBe(5);
  });

  test("unlocks departments day by day", () => {
    expect(dfa1.available).toEqual(["INPATIENT", "OUTPATIENT"]);
    expect(dfa2.available).toEqual([
      "INPATIENT",
      "OUTPATIENT",
      "URGENT",
      "REFERRED",
    ]);
    for (const dfa of [dfa3, dfa4, dfa5]) {
      expect(dfa.available).toEqual([
        "INPATIENT",
        "OUTPATIENT",
        "URGENT",
        "EMERGENCY",
        "QUARANTINE",
        "REFERRED",
      ]);
    }
  });

  test("each day unlocks a superset of the previous day", () => {
    for (let i = 1; i < dfas.length; i++) {
      for (const d of dfas[i - 1].available) {
        expect(dfas[i].available).toContain(d);
      }
    }
  });

  test("quota (patients per shift) grows with the days", () => {
    expect(RULEBOOKS.map((rb) => rb.quota)).toEqual([4, 5, 5, 7, 7]);
  });

  test("state counts are 2^n + 1", () => {
    expect(dfas.map((dfa) => dfa.states.size)).toEqual([
      9, 65, 257, 2049, 2049,
    ]);
  });

  test("symptoms are only ever added, never removed", () => {
    for (let i = 1; i < RULEBOOKS.length; i++) {
      for (const s of RULEBOOKS[i - 1].alphabet) {
        expect(RULEBOOKS[i].alphabet).toContain(s);
      }
    }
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

  test("every rule decides at least one symptom set (no dead rules)", () => {
    for (const [i, dfa] of dfas.entries()) {
      const used = new Set();
      for (const state of dfa.states) {
        const index = dfa.ruleIndexByState[state];
        if (state !== DEAD_STATE && index >= 0) used.add(index);
      }
      RULEBOOKS[i].rules.forEach((rule, index) => {
        expect(used.has(index), `Day ${i + 1}: ${rule.all.join("+")}`).toBe(
          true,
        );
      });
    }
  });

  test("getRulebook throws for a day that does not exist", () => {
    expect(() => getRulebook(99)).toThrow(/No rulebook/);
  });
});

describe("Monotonic rulebooks (later days never contradict earlier days, except announced or ended policies)", () => {
  test.each(
    RULEBOOKS.slice(1).map((later, i) => [
      `Day ${i + 1} -> Day ${i + 2}`,
      dfas[i],
      dfas[i + 1],
      RULEBOOKS[i],
      later,
    ]),
  )("%s", (_label, earlier, later, earlierRulebook, laterRulebook) => {
    for (const state of earlier.states) {
      if (state === DEAD_STATE) continue;
      const symptoms = symptomsOf(state);
      const before = dept(earlier, symptoms);
      const after = dept(later, symptoms);
      if (after === before) continue;
      const has = (c) => c.all.every((s) => symptoms.includes(s));
      // allowed: a policy announced in the later rulebook ...
      const announced = (laterRulebook.policyChanges ?? []).some(
        (c) => c.now === after && has(c),
      );
      // ... or a policy from the earlier day that has ended
      const ended = (earlierRulebook.policyChanges ?? []).some(
        (c) => c.now === before && has(c),
      );
      expect(
        announced || ended,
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
    [["SORE_THROAT", "FEVER"], "INPATIENT"],
    [["FEVER", "COUGH", "SORE_THROAT"], "INPATIENT"],
  ])("%j -> %s", (symptoms, expected) => {
    expect(dept(dfa1, symptoms)).toBe(expected);
  });
});

describe("Day 2 decisions (adds URGENT / REFERRED, first policy change)", () => {
  test.each([
    [["SORE_THROAT"], "OUTPATIENT"],
    [["FEVER", "COUGH"], "URGENT"], // policy change: was INPATIENT on Day 1
    [["SORE_THROAT", "FEVER"], "INPATIENT"],
    [["CHEST_PAIN"], "URGENT"],
    [["CHEST_PAIN", "COUGH"], "INPATIENT"],
    [["FRACTURE"], "URGENT"],
    [["BURNS"], "REFERRED"],
    [["BURNS", "FRACTURE"], "REFERRED"], // referred outranks urgent
  ])("%j -> %s", (symptoms, expected) => {
    expect(dept(dfa2, symptoms)).toBe(expected);
  });
});

describe("Day 3 decisions (all six, second policy change)", () => {
  test.each([
    [[], "OUTPATIENT"],
    [["RASH"], "OUTPATIENT"],
    [["FRACTURE"], "URGENT"],
    [["FEVER", "COUGH"], "URGENT"], // Day 2 policy still in effect
    [["CHEST_PAIN", "COUGH"], "QUARANTINE"], // new policy change: was INPATIENT
    [["FEVER", "RASH"], "QUARANTINE"],
    [["FEVER", "RASH", "COUGH"], "QUARANTINE"], // quarantine outranks urgent
    [["BURNS"], "REFERRED"],
    [["UNCONSCIOUS"], "EMERGENCY"],
    [["UNCONSCIOUS", "FEVER", "RASH"], "EMERGENCY"], // emergency outranks everything
  ])("%j -> %s", (symptoms, expected) => {
    expect(dept(dfa3, symptoms)).toBe(expected);
  });
});

describe("Day 4 decisions (new symptoms and 3-symptom combinations)", () => {
  test.each([
    [["HEADACHE"], "OUTPATIENT"],
    [["VOMITING"], "OUTPATIENT"],
    [["BREATHLESSNESS"], "URGENT"],
    [["HEADACHE", "FEVER", "RASH"], "EMERGENCY"], // 3 symptoms beats FEVER + RASH
    [["FEVER", "RASH"], "QUARANTINE"],
    [["CHEST_PAIN", "BREATHLESSNESS"], "EMERGENCY"],
    [["BREATHLESSNESS", "FEVER", "COUGH"], "QUARANTINE"], // 3 symptoms beats FEVER + COUGH
    [["FEVER", "COUGH"], "URGENT"],
    [["CHEST_PAIN", "COUGH"], "QUARANTINE"],
    [["VOMITING", "FEVER"], "INPATIENT"],
    [["HEADACHE", "VOMITING"], "URGENT"],
    [["FRACTURE", "HEADACHE"], "INPATIENT"], // beats FRACTURE alone
    [["FRACTURE"], "URGENT"],
  ])("%j -> %s", (symptoms, expected) => {
    expect(dept(dfa4, symptoms)).toBe(expected);
  });
});

describe("Day 5 decisions (old policies ended, three new ones)", () => {
  test.each([
    [["FEVER", "COUGH"], "INPATIENT"], // back to normal
    [["CHEST_PAIN", "COUGH"], "INPATIENT"], // back to normal
    [["BREATHLESSNESS", "FEVER", "COUGH"], "EMERGENCY"], // new
    [["VOMITING", "FEVER"], "QUARANTINE"], // new
    [["FRACTURE"], "INPATIENT"], // new
    [["FRACTURE", "HEADACHE"], "INPATIENT"],
    [["BURNS"], "REFERRED"],
    [["HEADACHE", "VOMITING"], "URGENT"],
    [["UNCONSCIOUS"], "EMERGENCY"],
  ])("%j -> %s", (symptoms, expected) => {
    expect(dept(dfa5, symptoms)).toBe(expected);
  });
});

describe("Determinism properties", () => {
  test("symptom order does not matter", () => {
    expect(dept(dfa3, ["RASH", "FEVER"])).toBe(dept(dfa3, ["FEVER", "RASH"]));
    expect(dept(dfa4, ["COUGH", "FEVER", "BREATHLESSNESS"])).toBe(
      dept(dfa4, ["BREATHLESSNESS", "COUGH", "FEVER"]),
    );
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
    expect(dfa3.run(["HEADACHE"]).finalState).toBe(DEAD_STATE);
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

  test("rejects a missing or invalid quota", () => {
    const bad = { ...base };
    delete bad.quota;
    expect(() => buildDfa(bad)).toThrow(/quota/);
    expect(() => buildDfa({ ...base, quota: 0 })).toThrow(/quota/);
  });

  test("rejects a scripted patient with a symptom outside the alphabet", () => {
    const bad = { ...base, scriptedPatients: [{ options: [["XYZ"]] }] };
    expect(() => buildDfa(bad)).toThrow(/Scripted patient/);
  });

  test("rejects a lifted policy that is not a real rule", () => {
    const bad = {
      ...RULEBOOKS[4],
      policyLifted: [{ all: ["COUGH", "BURNS"], memo: "x" }],
    };
    expect(() => buildDfa(bad)).toThrow(/Lifted policy/);
  });
});
