// localStorage persistence for Saved Progress entity.
// Game state: currentDay, totalScore, completedShifts, isEmployed.

const STORAGE_KEY = "patientsplease_progress";

export const DEFAULT_PROGRESS = {
  currentDay: 1,
  totalScore: 0,
  completedShifts: [],
  isEmployed: true,
};

export function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS, completedShifts: [] };
    const parsed = JSON.parse(raw);
    return {
      currentDay: parsed.currentDay ?? DEFAULT_PROGRESS.currentDay,
      totalScore: parsed.totalScore ?? DEFAULT_PROGRESS.totalScore,
      completedShifts: Array.isArray(parsed.completedShifts)
        ? parsed.completedShifts
        : [],
      isEmployed: parsed.isEmployed ?? DEFAULT_PROGRESS.isEmployed,
    };
  } catch {
    return { ...DEFAULT_PROGRESS, completedShifts: [] };
  }
}

export function saveProgress(progress) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // localStorage may be disabled or quota exceeded; silently degrade.
  }
}

export function resetProgress() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return { ...DEFAULT_PROGRESS };
}
