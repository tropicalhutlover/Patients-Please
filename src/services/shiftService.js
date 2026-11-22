// Shift service: timer, quota tracking, accuracy calculation, pass/fail logic, day progression.
import { saveProgress, loadProgress } from "../lib/storage.js";

const SHIFT_TIME_SECONDS = 180;
const MIN_QUOTA_PER_SHIFT = 5; // default; each day's rulebook sets its own quota
const ACCURACY_THRESHOLD = 70;

export function createShiftService() {
  let patientsProcessed = 0;
  let correctCount = 0;
  let citationCount = 0;
  let timeRemaining = SHIFT_TIME_SECONDS;
  let timerInterval = null;
  let quota = MIN_QUOTA_PER_SHIFT;

  return {
    startTimer(onTick, onTimeUp) {
      timeRemaining = SHIFT_TIME_SECONDS;
      return this.resumeTimer(onTick, onTimeUp);
    },

    // resumeTimer continues from the current timeRemaining (used when the
    // cancel confirmation is dismissed and the shift must not lose time).
    resumeTimer(onTick, onTimeUp) {
      if (timerInterval) clearInterval(timerInterval);
      timerInterval = setInterval(() => {
        timeRemaining -= 1;
        onTick(timeRemaining);
        if (timeRemaining <= 0) {
          clearInterval(timerInterval);
          timerInterval = null;
          onTimeUp();
        }
      }, 1000);
      return () => {
        if (timerInterval) clearInterval(timerInterval);
        timerInterval = null;
      };
    },

    stopTimer() {
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
      }
    },

    getTimeRemaining() {
      return timeRemaining;
    },

    recordDecision(isCorrect) {
      patientsProcessed += 1;
      if (isCorrect) {
        correctCount += 1;
      } else {
        citationCount += 1;
      }
    },

    getAccuracy() {
      if (patientsProcessed === 0) return 0;
      return (correctCount / patientsProcessed) * 100;
    },

    getQuotaMet() {
      return patientsProcessed >= quota;
    },

    getPassed() {
      return this.getAccuracy() >= ACCURACY_THRESHOLD && this.getQuotaMet();
    },

    getStats() {
      return {
        patientsProcessed,
        correctCount,
        citationCount,
        accuracy: this.getAccuracy(),
        quotaMet: this.getQuotaMet(),
        passed: this.getPassed(),
      };
    },

    getQuota() {
      return quota;
    },

    // newQuota comes from the day's rulebook (patients to process this shift)
    reset(newQuota = MIN_QUOTA_PER_SHIFT) {
      quota = newQuota;
      patientsProcessed = 0;
      correctCount = 0;
      citationCount = 0;
      timeRemaining = SHIFT_TIME_SECONDS;
      this.stopTimer();
    },

    saveShiftResult(dayNumber, score) {
      const progress = loadProgress();
      const shiftRecord = {
        dayNumber,
        patientsProcessed,
        correctCount,
        citationCount,
        accuracyPercentage: this.getAccuracy(),
        quotaMet: this.getQuotaMet(),
        passed: this.getPassed(),
        score,
      };
      progress.completedShifts.push(shiftRecord);
      progress.totalScore += score;
      if (this.getPassed()) {
        progress.currentDay = Math.max(progress.currentDay, dayNumber + 1);
      }
      progress.isEmployed = this.getPassed();
      saveProgress(progress);
      return progress;
    },

    getShiftSummary() {
      return {
        ...this.getStats(),
        passed: this.getPassed(),
      };
    },
  };
}

export { SHIFT_TIME_SECONDS, MIN_QUOTA_PER_SHIFT, ACCURACY_THRESHOLD };
