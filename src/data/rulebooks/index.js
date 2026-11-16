import day1 from "./day1.json";
import day2 from "./day2.json";
import day3 from "./day3.json";

export const RULEBOOKS = [day1, day2, day3];
export const MAX_DAYS = RULEBOOKS.length;

export function getRulebook(day) {
  const rulebook = RULEBOOKS[day - 1];
  if (!rulebook) throw new Error(`No rulebook for day ${day}`);
  return rulebook;
}
