import { DFA } from "./dfa.js";
import { isValidPatientId } from "./regex.js";

export const DEPARTMENTS = [
  "INPATIENT",
  "OUTPATIENT",
  "URGENT",
  "EMERGENCY",
  "QUARANTINE",
  "REFERRED",
];

export const START_STATE = "START";
export const DEAD_STATE = "DEAD";

const sameSymptoms = (a, b) =>
  a.length === b.length && a.every((symptom) => b.includes(symptom));

function validateRulebook({
  alphabet,
  rules,
  defaultResult,
  availableDepartments,
  quota,
  scriptedPatients = [],
  policyChanges = [],
  policyLifted = [],
}) {
  if (!Number.isInteger(quota) || quota < 1) {
    throw new Error(
      "Rulebook needs a quota (patients per shift) of at least 1",
    );
  }
  if (
    !Array.isArray(availableDepartments) ||
    availableDepartments.length === 0
  ) {
    throw new Error("Rulebook needs a non-empty availableDepartments list");
  }
  for (const d of availableDepartments) {
    if (!DEPARTMENTS.includes(d))
      throw new Error(`Unknown department in availableDepartments: ${d}`);
  }
  if (!availableDepartments.includes(defaultResult)) {
    throw new Error(`defaultResult ${defaultResult} is not unlocked today`);
  }
  for (const rule of rules) {
    if (!DEPARTMENTS.includes(rule.result))
      throw new Error(`Bad rule result: ${rule.result}`);
    if (!availableDepartments.includes(rule.result)) {
      throw new Error(`Rule result ${rule.result} is not unlocked today`);
    }
    for (const token of rule.all) {
      if (!alphabet.includes(token))
        throw new Error(`Rule uses unknown symptom: ${token}`);
    }
  }
  // an announced policy change must match a real rule
  for (const change of policyChanges) {
    const rule = rules.find((r) => sameSymptoms(r.all, change.all));
    if (!rule || rule.result !== change.now) {
      throw new Error(
        `Policy change for ${change.all.join("+")} does not match any rule`,
      );
    }
  }
  // a policy that ended must still be a real rule (its back to normal)
  for (const lifted of policyLifted) {
    if (!rules.some((r) => sameSymptoms(r.all, lifted.all))) {
      throw new Error(
        `Lifted policy ${lifted.all.join("+")} does not match any rule`,
      );
    }
  }
  // scripted patients: every option must only use symptoms of the day
  for (const scripted of scriptedPatients) {
    if (!Array.isArray(scripted.options) || scripted.options.length === 0) {
      throw new Error("A scripted patient needs a non-empty options list");
    }
    for (const option of scripted.options) {
      for (const symptom of option) {
        if (!alphabet.includes(symptom))
          throw new Error(`Scripted patient uses unknown symptom: ${symptom}`);
      }
    }
  }
}

/**
 * builds the DFA from a rulebook:
 *   Q  = every subset of the alphabet + DEAD
 *   δ(S, a) = S ∪ {a}
 *   q0 = empty set
 *   output(S) = result of the first matching rule, else defaultResult
 */
export function buildDfa(rulebook) {
  validateRulebook(rulebook);
  const { alphabet, rules, defaultResult } = rulebook;
  const n = alphabet.length;

  const nameOf = (mask) => {
    const tokens = alphabet.filter((_, i) => mask & (1 << i));
    return tokens.length ? tokens.join("+") : START_STATE;
  };

  const states = [];
  const transitions = {};
  const outputs = {};
  const notes = {};
  const ruleIndexByState = {}; // which rule decided each state (-1 = none)

  for (let mask = 0; mask < 1 << n; mask++) {
    const name = nameOf(mask);
    const seen = new Set(alphabet.filter((_, i) => mask & (1 << i)));

    states.push(name);
    transitions[name] = {};
    alphabet.forEach((symbol, i) => {
      transitions[name][symbol] = nameOf(mask | (1 << i));
    });

    const ruleIndex = rules.findIndex((r) => r.all.every((t) => seen.has(t)));
    const rule = rules[ruleIndex];
    ruleIndexByState[name] = ruleIndex;
    outputs[name] = rule ? rule.result : defaultResult;
    notes[name] = rule ? rule.note : "No special symptoms: routine visit.";
  }

  // trap state for symptoms the rulebook has never heard of
  states.push(DEAD_STATE);
  transitions[DEAD_STATE] = Object.fromEntries(
    alphabet.map((s) => [s, DEAD_STATE]),
  );
  outputs[DEAD_STATE] = "REFERRED";
  notes[DEAD_STATE] =
    "Unrecognized symptom: cannot be treated at this facility.";

  const dfa = new DFA({
    states,
    alphabet,
    transitions,
    start: START_STATE,
    dead: DEAD_STATE,
    outputs,
    notes,
  });
  dfa.available = rulebook.availableDepartments;
  dfa.ruleIndexByState = ruleIndexByState; // lets feedback point at the rule
  return dfa;
}

/**
 * evaluate patient: { id, symptoms: string[] }
 * an invalid ID means the documents are rejected (REFERRED), but only once
 * REFERRED is unlocked (Day 2+) so on Day 1, patients must have valid IDs
 */
export function evaluatePatient(patient, dfa) {
  const idValid = isValidPatientId(patient.id);
  const result = dfa.run(patient.symptoms ?? []);

  if (!idValid && dfa.available.includes("REFERRED")) {
    return {
      department: "REFERRED",
      reason: "Invalid patient ID format.",
      finalState: result.finalState,
      trace: result.trace,
      idValid,
      rejectedById: true,
      ruleIndex: null,
    };
  }

  const ruleIndex = dfa.ruleIndexByState?.[result.finalState];

  return {
    department: result.output,
    reason: result.reason,
    finalState: result.finalState,
    trace: result.trace,
    idValid,
    rejectedById: false,
    // 0-based index of the rule that decided; null = default result (no rule)
    ruleIndex: ruleIndex >= 0 ? ruleIndex : null,
  };
}
