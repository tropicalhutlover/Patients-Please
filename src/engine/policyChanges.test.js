import { describe, test, expect } from "vitest";
import { RULEBOOKS } from "../data/rulebooks/index.js";
import { buildDfa, evaluatePatient } from "./rulebook.js";
import { generatePatients } from "./patientGenerator.js";
import { validatePatientDecision } from "../services/validationService.js";
import { createShiftService } from "../services/shiftService.js";
import { isValidPatientId } from "./regex.js";

const [day1, day2, day3, day4, day5] = RULEBOOKS;
const [dfa1, dfa2, dfa3, dfa4, dfa5] = RULEBOOKS.map(buildDfa);
const key = (symptoms) => [...symptoms].sort().join("+");
const combo = (c) => key(c.all);

describe("policy changes across the days", () => {
  test("Day 1 has none; Day 2 has one; Day 3 and 4 have two; Day 5 has three", () => {
    expect(RULEBOOKS.map((rb) => (rb.policyChanges ?? []).length)).toEqual([
      0, 1, 2, 2, 3,
    ]);
  });

  test("Day 2: the change is a Day 1 combination, and it really changes its department", () => {
    const [change] = day2.policyChanges;
    expect(day1.rules.map((r) => key(r.all))).toContain(combo(change));
    expect(change.all.every((s) => day1.alphabet.includes(s))).toBe(true);
    expect(dfa1.run(change.all).output).not.toBe(change.now);
    expect(day2.availableDepartments).toContain(change.now);
  });

  test("Day 3: keeps the Day 2 change and adds one built on a combination introduced on Day 2", () => {
    expect(day3.policyChanges.map(combo)).toContain(
      combo(day2.policyChanges[0]),
    );
    const added = day3.policyChanges.filter(
      (c) => !day2.policyChanges.map(combo).includes(combo(c)),
    );
    expect(added).toHaveLength(1);
    // introduced on Day 2 = uses a symptom that Day 1 did not have, and is a Day 2 rule
    expect(added[0].all.some((s) => !day1.alphabet.includes(s))).toBe(true);
    expect(day2.rules.map((r) => key(r.all))).toContain(combo(added[0]));
    expect(dfa2.run(added[0].all).output).not.toBe(added[0].now);
  });

  test("Day 4 keeps both policies exactly as they were on Day 3", () => {
    expect(day4.policyChanges).toEqual(day3.policyChanges);
  });

  test("Day 5: the Day 2 and 3 policies are removed and their rules are back to normal", () => {
    const old = day4.policyChanges;
    expect(day5.policyChanges.map(combo)).not.toContain(combo(old[0]));
    expect(day5.policyChanges.map(combo)).not.toContain(combo(old[1]));
    expect(day5.policyLifted.map(combo).sort()).toEqual(old.map(combo).sort());
    // back to normal = the same department the combination had before the policy
    expect(dfa5.run(old[0].all).output).toBe(dfa1.run(old[0].all).output);
    expect(dfa5.run(old[1].all).output).toBe(dfa2.run(old[1].all).output);
  });

  test("Day 5: three new changes, each a real change, at least two built on Day 4 symptoms", () => {
    expect(day5.policyChanges).toHaveLength(3);
    for (const c of day5.policyChanges)
      expect(dfa4.run(c.all).output).not.toBe(c.now);
    const fromDay4 = day5.policyChanges.filter((c) =>
      c.all.some((s) => !day3.alphabet.includes(s)),
    );
    expect(fromDay4.length).toBeGreaterThanOrEqual(2);
  });

  test("Day 4 introduces new symptoms and at least one rule with 3 symptoms", () => {
    const fresh = day4.alphabet.filter((s) => !day3.alphabet.includes(s));
    expect(fresh.length).toBeGreaterThanOrEqual(3);
    expect(day4.rules.some((r) => r.all.length === 3)).toBe(true);
    expect(
      day4.rules.filter((r) => r.all.some((s) => fresh.includes(s))).length,
    ).toBeGreaterThanOrEqual(5);
  });

  test("the memo must match a real rule", () => {
    const lying = {
      ...day2,
      policyChanges: [{ all: ["FEVER", "COUGH"], now: "INPATIENT", memo: "x" }],
    };
    expect(() => buildDfa(lying)).toThrow(/does not match any rule/);
  });
});

describe("Day 1 scripted patients", () => {
  const shift = (seed) =>
    generatePatients(day1, seed, day1.quota * 4).slice(0, day1.quota);
  const kind = (p) => {
    const k = key(p.symptoms);
    if (k === "COUGH+FEVER") return "fever+cough";
    if (k === "FEVER+SORE_THROAT") return "sore throat+fever";
    if (k === "COUGH+SORE_THROAT") return "not in rulebook";
    return p.symptoms.length === 1 ? "single" : "other";
  };

  test("every shift has exactly the four scripted patients with the right answers", () => {
    for (let s = 0; s < 200; s++) {
      const q = shift(`tutorial-${s}`);
      expect(q.map(kind).sort()).toEqual([
        "fever+cough",
        "not in rulebook",
        "single",
        "sore throat+fever",
      ]);
      const answers = Object.fromEntries(
        q.map((p) => [kind(p), evaluatePatient(p, dfa1).department]),
      );
      expect(answers).toEqual({
        "fever+cough": "INPATIENT",
        "sore throat+fever": "INPATIENT",
        single: "OUTPATIENT",
        "not in rulebook": "OUTPATIENT",
      });
      for (const p of q) expect(isValidPatientId(p.id)).toBe(true);
    }
  });

  test("the order is random, so it cannot be memorised", () => {
    const orders = new Set();
    for (let s = 0; s < 200; s++)
      orders.add(shift(`order-${s}`).map(kind).join("|"));
    expect(orders.size).toBeGreaterThan(10);
  });

  test("the single symptom is random too", () => {
    const singles = new Set();
    for (let s = 0; s < 200; s++)
      singles.add(
        shift(`single-${s}`).find((p) => kind(p) === "single").symptoms[0],
      );
    expect(singles).toEqual(new Set(["COUGH", "FEVER", "SORE_THROAT"]));
  });

  test("the same seed gives the same shift", () => {
    expect(shift("demo")).toEqual(shift("demo"));
  });
});

describe("generator guarantees every policy is tested in the shift", () => {
  test.each([2, 3, 4, 5])("Day %i", (day) => {
    const rb = RULEBOOKS[day - 1];
    const dfa = [dfa1, dfa2, dfa3, dfa4, dfa5][day - 1];
    for (let s = 0; s < 150; s++) {
      const shift = generatePatients(rb, `policy-${s}`, rb.quota * 4).slice(
        0,
        rb.quota,
      );
      const find = (c) =>
        shift.find(
          (p) => key(p.symptoms) === combo(c) && isValidPatientId(p.id),
        );
      for (const change of rb.policyChanges) {
        const hit = find(change);
        expect(hit, `Day ${day} seed ${s}: ${combo(change)}`).toBeDefined();
        expect(evaluatePatient(hit, dfa).department).toBe(change.now);
      }
      for (const lifted of rb.policyLifted ?? []) {
        expect(
          find(lifted),
          `Day ${day} seed ${s}: lifted ${combo(lifted)}`,
        ).toBeDefined();
      }
    }
  });

  test("Day 4 always shows a new 3-symptom combination and a new 2-symptom combination", () => {
    const fresh = day4.alphabet.filter((s) => !day3.alphabet.includes(s));
    for (let s = 0; s < 150; s++) {
      const shift = generatePatients(day4, `new-${s}`, day4.quota * 4).slice(
        0,
        day4.quota,
      );
      const decided = shift
        .filter((p) => isValidPatientId(p.id))
        .map((p) => ({ p, i: evaluatePatient(p, dfa4).ruleIndex }))
        .filter(
          ({ i }) =>
            i !== null && day4.rules[i].all.some((x) => fresh.includes(x)),
        );
      expect(
        decided.some(({ i }) => day4.rules[i].all.length === 3),
        `seed ${s}`,
      ).toBe(true);
      expect(
        decided.some(({ i }) => day4.rules[i].all.length === 2),
        `seed ${s}`,
      ).toBe(true);
    }
  });

  test("the variety rules still hold: no empty patients, no repeats, unique IDs", () => {
    for (const rb of RULEBOOKS) {
      for (let s = 0; s < 40; s++) {
        const q = generatePatients(rb, `v-${s}`, rb.quota * 4);
        q.forEach((p, i) => {
          expect(p.symptoms.length).toBeGreaterThan(0);
          if (i) expect(key(p.symptoms)).not.toBe(key(q[i - 1].symptoms));
        });
        expect(new Set(q.map((p) => p.id)).size).toBe(q.length);
      }
    }
  });
});

describe("quota per day", () => {
  test("the shift service uses the quota it is reset with", () => {
    const shift = createShiftService();
    shift.reset(7);
    for (let i = 0; i < 6; i++) shift.recordDecision(true);
    expect(shift.getQuota()).toBe(7);
    expect(shift.getQuotaMet()).toBe(false);
    shift.recordDecision(true);
    expect(shift.getQuotaMet()).toBe(true);
    shift.reset(4);
    for (let i = 0; i < 4; i++) shift.recordDecision(true);
    expect(shift.getQuotaMet()).toBe(true);
  });

  test("a shift passes with 70% accuracy: 3 of 4, 4 of 5, 5 of 7", () => {
    for (const [quota, right] of [
      [4, 3],
      [5, 4],
      [7, 5],
    ]) {
      const shift = createShiftService();
      shift.reset(quota);
      for (let i = 0; i < quota; i++) shift.recordDecision(i < right);
      expect(shift.getPassed(), `${right}/${quota}`).toBe(true);
    }
    const shift = createShiftService();
    shift.reset(7);
    for (let i = 0; i < 7; i++) shift.recordDecision(i < 4);
    expect(shift.getPassed()).toBe(false); // 4 of 7 = 57%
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
      "URGENT",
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
