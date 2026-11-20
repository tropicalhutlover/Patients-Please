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
