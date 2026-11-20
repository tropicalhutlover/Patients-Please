// Validation service: integrates DFA engine and Regex validator for patient decisions.
import { evaluatePatient } from "../engine/rulebook.js";
import { buildDfa } from "../engine/rulebook.js";
import { isValidPatientId } from "../engine/regex.js";
import { getRulebook } from "../data/rulebooks/index.js";

let dfaCache = {};

export function getDfaForDay(dayNumber) {
  if (dfaCache[dayNumber]) return dfaCache[dayNumber];
  const rulebook = getRulebook(dayNumber);
  const dfa = buildDfa(rulebook);
  dfaCache[dayNumber] = dfa;
  return dfa;
}

export function validatePatientDecision(patient, dayNumber, chosenDepartment) {
  const dfa = getDfaForDay(dayNumber);
  const idValid = isValidPatientId(patient.id);
  const evaluation = evaluatePatient(patient, dfa);

  const correctDepartment = evaluation.department;
  const isCorrect = chosenDepartment === correctDepartment && idValid;
  const reason = idValid
    ? evaluation.reason
    : "Invalid patient ID format.";

  return {
    isCorrect,
    correctDepartment,
    chosenDepartment,
    idValid,
    reason,
    evaluation,
  };
}
