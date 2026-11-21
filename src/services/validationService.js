// Validation service: integrates DFA engine and Regex validator for patient decisions
import { evaluatePatient, buildDfa } from "../engine/rulebook.js";
import { getRulebook } from "../data/rulebooks/index.js";

const dfaCache = {};

export function getDfaForDay(dayNumber) {
  if (dfaCache[dayNumber]) return dfaCache[dayNumber];
  const rulebook = getRulebook(dayNumber);
  const dfa = buildDfa(rulebook);
  dfaCache[dayNumber] = dfa;
  return dfa;
}

// after a mistake point at the rule that was missed
function buildHint(evaluation, rules) {
  if (evaluation.rejectedById) {
    return "Something is wrong with this patient's documents. Check the ID format in the handbook.";
  }
  if (evaluation.ruleIndex !== null) {
    const rule = rules[evaluation.ruleIndex];
    return `You missed Rule ${evaluation.ruleIndex + 1} (${rule.all.join(" + ")}). Check the handbook.`;
  }
  return "No special rule applies to this patient. Check the handbook.";
}

export function validatePatientDecision(patient, dayNumber, chosenDepartment) {
  const dfa = getDfaForDay(dayNumber);
  const evaluation = evaluatePatient(patient, dfa);
  const correctDepartment = evaluation.department;
  const isCorrect = chosenDepartment === correctDepartment;

  return {
    isCorrect,
    correctDepartment,
    chosenDepartment,
    idValid: evaluation.idValid,
    reason: evaluation.reason,
    // shown on a wrong answer instead of the correct department
    hint: isCorrect
      ? null
      : buildHint(evaluation, getRulebook(dayNumber).rules),
    evaluation,
  };
}
