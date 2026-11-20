// Game flow service: pure helpers for resume, final day, and end-game outcome.
import { MAX_DAYS } from "../data/rulebooks/index.js";

// A save is resumable when the player is still employed and inside the campaign.
export function canResume(progress) {
  if (!progress) return false;
  if (!progress.isEmployed) return false;
  if (progress.currentDay < 1 || progress.currentDay > MAX_DAYS) return false;
  return true;
}

// True when the given day is the last day of the campaign.
export function isFinalDay(day) {
  return day >= MAX_DAYS;
}

// Returns "fired", "completed", or null when the save can still be played.
export function getEndGameOutcome(progress) {
  if (!progress) return null;
  if (!progress.isEmployed) return "fired";
  if (progress.currentDay > MAX_DAYS) return "completed";
  return null;
}
