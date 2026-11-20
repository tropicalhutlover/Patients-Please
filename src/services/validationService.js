// Validation service: integrates DFA engine and Regex validator for patient decisions.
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

export function validatePatientDecision(patient, dayNumber, chosenDepartment) {
  const dfa = getDfaForDay(dayNumber);
  const evaluation = evaluatePatient(patient, dfa);
  const correctDepartment = evaluation.department;

  return {
    isCorrect: chosenDepartment === correctDepartment,
    correctDepartment,
    chosenDepartment,
    idValid: evaluation.idValid,
    reason: evaluation.reason,
    evaluation,
  };
}
