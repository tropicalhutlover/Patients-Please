import { describe, test, expect } from "vitest";
import { RULEBOOKS } from "../data/rulebooks/index.js";
import {
  buildDfa,
  evaluatePatient,
  DEAD_STATE,
  START_STATE,
} from "./rulebook.js";
import { generatePatients } from "./patientGenerator.js";
import { validatePatientDecision } from "../services/validationService.js";
import { isValidPatientId } from "./regex.js";

const [day1, day2, day3] = RULEBOOKS;
const dfa2 = buildDfa(day2);
const dfa3 = buildDfa(day3);

describe("announced policy change (Day 3)", () => {
  test("Day 3 announces exactly one change, and Days 1-2 announce none", () => {
    expect(day3.policyChanges).toHaveLength(1);
    expect(day1.policyChanges ?? []).toEqual([]);
    expect(day2.policyChanges ?? []).toEqual([]);
  });

  test("FEVER + COUGH goes to INPATIENT before the change and QUARANTINE after it", () => {
    expect(dfa2.run(["FEVER", "COUGH"]).output).toBe("INPATIENT");
    expect(dfa3.run(["FEVER", "COUGH"]).output).toBe("QUARANTINE");
  });

  test("the memo must match a real rule", () => {
    const lying = {
      ...day3,
      policyChanges: [{ all: ["FEVER", "COUGH"], now: "URGENT", memo: "x" }],
    };
    expect(() => buildDfa(lying)).toThrow(/does not match any rule/);
    const unknown = {
      ...day3,
      policyChanges: [{ all: ["COUGH", "BURNS"], now: "REFERRED", memo: "x" }],
    };
    expect(() => buildDfa(unknown)).toThrow(/does not match any rule/);
  });

  test("only states containing FEVER + COUGH change between Day 2 and Day 3", () => {
    const changed = [];
    for (const state of dfa2.states) {
      if (state === DEAD_STATE) continue;
      const symptoms = state === START_STATE ? [] : state.split("+");
      if (dfa2.run(symptoms).output !== dfa3.run(symptoms).output)
        changed.push(symptoms);
    }
    expect(changed.length).toBeGreaterThan(0);
    for (const symptoms of changed) {
      expect(symptoms).toContain("FEVER");
      expect(symptoms).toContain("COUGH");
    }
  });
});

describe("generator guarantees the policy change is tested early", () => {
  test("every Day 3 shift has a FEVER + COUGH patient with a valid ID in its first 4 patients", () => {
    for (let s = 0; s < 300; s++) {
      const queue = generatePatients(day3, `policy-${s}`, 5);
      const hit = queue
        .slice(0, 4)
        .find(
          (p) =>
            [...p.symptoms].sort().join("+") === "COUGH+FEVER" &&
            isValidPatientId(p.id),
        );
      expect(hit, `seed policy-${s}`).toBeDefined();
      expect(evaluatePatient(hit, dfa3).department).toBe("QUARANTINE");
    }
  });

  test("the earlier rules about variety still hold on Day 3", () => {
    for (let s = 0; s < 100; s++) {
      const q = generatePatients(day3, `v-${s}`, 8);
      q.forEach((p, i) => {
        expect(p.symptoms.length).toBeGreaterThan(0);
        if (i)
          expect([...p.symptoms].sort().join()).not.toBe(
            [...q[i - 1].symptoms].sort().join(),
          );
      });
      expect(new Set(q.map((p) => p.id)).size).toBe(q.length);
    }
  });
});

describe("feedback points at the rule, not the answer", () => {
  const DEPT_WORDS =
    /inpatient|outpatient|urgent|emergency|quarantine|referred/i;

  test("a wrong answer names the missed rule number and combination", () => {
    // Day 3 rule 4 is FEVER + COUGH
    const r = validatePatientDecision(
      { id: "PAT-0001-AB", symptoms: ["FEVER", "COUGH"] },
      3,
      "INPATIENT",
    );
    expect(r.isCorrect).toBe(false);
    expect(r.hint).toBe(
      "You missed Rule 4 (FEVER + COUGH). Check the handbook.",
    );
    expect(r.hint).not.toMatch(DEPT_WORDS);
  });

  test("a wrong answer on a bad ID points at the documents", () => {
    const r = validatePatientDecision(
      { id: "PAT-12-AB", symptoms: ["COUGH"] },
      2,
      "OUTPATIENT",
    );
    expect(r.hint).toMatch(/documents/i);
    expect(r.hint).not.toMatch(DEPT_WORDS);
  });

  test("a wrong answer when no rule applies says so", () => {
    const r = validatePatientDecision(
      { id: "PAT-0001-AB", symptoms: ["COUGH"] },
      1,
      "INPATIENT",
    );
    expect(r.hint).toMatch(/no special rule/i);
    expect(r.hint).not.toMatch(DEPT_WORDS);
  });

  test("a correct answer has no hint", () => {
    const r = validatePatientDecision(
      { id: "PAT-0001-AB", symptoms: ["FEVER", "COUGH"] },
      3,
      "QUARANTINE",
    );
    expect(r.isCorrect).toBe(true);
    expect(r.hint).toBeNull();
  });

  test("evaluatePatient reports which rule decided (0-based) or null", () => {
    expect(
      evaluatePatient({ id: "PAT-0001-AB", symptoms: ["FEVER", "COUGH"] }, dfa3)
        .ruleIndex,
    ).toBe(3);
    expect(
      evaluatePatient({ id: "PAT-0001-AB", symptoms: ["COUGH"] }, dfa3)
        .ruleIndex,
    ).toBeNull();
    const bad = evaluatePatient({ id: "PAT-1-AB", symptoms: ["COUGH"] }, dfa3);
    expect(bad.rejectedById).toBe(true);
    expect(bad.ruleIndex).toBeNull();
  });
});
