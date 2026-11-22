// Daily rules service: loads active departments per day from rulebook data.
import { getRulebook } from "../data/rulebooks/index.js";

export function getActiveDepartments(dayNumber) {
  const rulebook = getRulebook(dayNumber);
  return rulebook.availableDepartments;
}

export function getDayInfo(dayNumber) {
  const rulebook = getRulebook(dayNumber);
  return {
    day: rulebook.day,
    availableDepartments: rulebook.availableDepartments,
    defaultResult: rulebook.defaultResult,
  };
}

// everything the player needs to read about todays rules (shown in the daily rules screen and the medical handbook)
export function getDayRules(dayNumber) {
  const rulebook = getRulebook(dayNumber);
  return {
    alphabet: rulebook.alphabet,
    rules: rulebook.rules,
    defaultResult: rulebook.defaultResult,
    invalidIdIsReferred: rulebook.availableDepartments.includes("REFERRED"),
    // rules announced as changed today (shown as a memo + marked in the rule list)
    policyChanges: rulebook.policyChanges ?? [],
    // policies that ended today: the rule is back to normal
    policyLifted: rulebook.policyLifted ?? [],
  };
}
