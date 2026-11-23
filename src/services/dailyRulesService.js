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
  const previousAlphabet =
    dayNumber > 1 ? getRulebook(dayNumber - 1).alphabet : [];
  const lifted = rulebook.policyLifted ?? [];
  const liftedKeys = new Set(
    lifted.map((policy) => [...policy.all].sort().join("+")),
  );
  return {
    alphabet: rulebook.alphabet,
    rules: rulebook.rules,
    defaultResult: rulebook.defaultResult,
    invalidIdIsReferred: rulebook.availableDepartments.includes("REFERRED"),
    // Announce policies only on the day they start.
    policyChanges: (rulebook.policyChanges ?? []).filter(
      (change) => (change.since ?? rulebook.day) === rulebook.day,
    ),
    // Keep policy boxes on rules until that policy is lifted.
    activePolicyChanges: (rulebook.policyChanges ?? []).filter(
      (change) =>
        (change.since ?? rulebook.day) <= rulebook.day &&
        !liftedKeys.has([...change.all].sort().join("+")),
    ),
    // policies that ended today: the rule is back to normal
    policyLifted: rulebook.policyLifted ?? [],
    // symptoms that appear for the first time today
    newSymptoms: rulebook.alphabet.filter(
      (symptom) => !previousAlphabet.includes(symptom),
    ),
  };
}
