import { StrictMode, useState, useCallback } from "react";
import "./index.css";
import { MainMenu } from "./pages/MainMenu.jsx";
import { DailyRules } from "./pages/DailyRules.jsx";
import { EmergencyRoom } from "./pages/EmergencyRoom.jsx";
import { HandbookPage } from "./pages/HandbookPage.jsx";
import { ShiftSummary } from "./components/ShiftSummary.jsx";
import { GameOver } from "./pages/GameOver.jsx";
import { loadProgress, saveProgress, DEFAULT_PROGRESS } from "./lib/storage.js";
import { createShiftService } from "./services/shiftService.js";
import { getRulebook } from "./data/rulebooks/index.js";
import { canResume, getEndGameOutcome } from "./services/gameFlowService.js";

const VIEWS = {
  MAIN_MENU: "MAIN_MENU",
  DAILY_RULES: "DAILY_RULES",
  EMERGENCY_ROOM: "EMERGENCY_ROOM",
  SHIFT_SUMMARY: "SHIFT_SUMMARY",
  GAME_OVER: "GAME_OVER",
  HANDBOOK: "HANDBOOK",
};

export default function App() {
  const [progress, setProgress] = useState(() => loadProgress());
  const [view, setView] = useState(VIEWS.MAIN_MENU);
  const [shiftService] = useState(() => createShiftService());
  const [lastShift, setLastShift] = useState(null);
  const [outcome, setOutcome] = useState(null);

  const startDay = useCallback(
    (dayNumber) => {
      shiftService.reset(getRulebook(dayNumber).quota);
      setProgress((prev) => {
        const updated = { ...prev, currentDay: dayNumber };
        saveProgress(updated);
        return updated;
      });
      setView(VIEWS.DAILY_RULES);
    },
    [shiftService],
  );

  const handlePlay = useCallback(() => {
    if (!canResume(progress)) {
      setOutcome(getEndGameOutcome(progress));
      setView(VIEWS.GAME_OVER);
      return;
    }
    startDay(progress.currentDay);
  }, [progress, startDay]);

  const handleShiftComplete = useCallback(
    (dayNumber) => {
      const stats = shiftService.getShiftSummary();
      const score = Math.round(stats.accuracy * 10);
      const next = shiftService.saveShiftResult(dayNumber, score);
      setProgress(next);
      setLastShift({ day: dayNumber, stats });
      setView(VIEWS.SHIFT_SUMMARY);
    },
    [shiftService],
  );

  // Cancel Game (FR-018): soft exit to the Main Menu; saved progress untouched.
  const handleCancelShift = useCallback(() => {
    shiftService.stopTimer();
    setView(VIEWS.MAIN_MENU);
  }, [shiftService]);

  const handleRestart = useCallback(() => {
    const reset = { ...DEFAULT_PROGRESS, completedShifts: [] };
    saveProgress(reset);
    setProgress(reset);
    shiftService.reset();
    setLastShift(null);
    setOutcome(null);
    setView(VIEWS.MAIN_MENU);
  }, [shiftService]);

  const renderCurrentView = () => {
    switch (view) {
      case VIEWS.DAILY_RULES:
        return (
          <DailyRules
            initialDay={progress.currentDay}
            onProceed={() => setView(VIEWS.EMERGENCY_ROOM)}
          />
        );
      case VIEWS.EMERGENCY_ROOM:
        return (
          <EmergencyRoom
            day={progress.currentDay}
            shiftService={shiftService}
            onShiftComplete={handleShiftComplete}
            onCancelShift={handleCancelShift}
          />
        );
      case VIEWS.SHIFT_SUMMARY:
        return (
          <ShiftSummary
            day={lastShift ? lastShift.day : progress.currentDay}
            stats={lastShift ? lastShift.stats : shiftService.getShiftSummary()}
            onNextDay={() =>
              startDay((lastShift ? lastShift.day : progress.currentDay) + 1)
            }
            onFinalResult={() => {
              setOutcome("completed");
              setView(VIEWS.GAME_OVER);
            }}
            onGameOver={() => {
              setOutcome("fired");
              setView(VIEWS.GAME_OVER);
            }}
          />
        );
      case VIEWS.GAME_OVER:
        return (
          <GameOver
            finalScore={progress.totalScore}
            completed={outcome === "completed"}
            onRestart={handleRestart}
          />
        );
      case VIEWS.HANDBOOK:
        return (
          <HandbookPage
            day={progress.currentDay}
            onClose={() => setView(VIEWS.MAIN_MENU)}
          />
        );
      case VIEWS.MAIN_MENU:
      default:
        return (
          <MainMenu
            onPlay={handlePlay}
            onOpenHandbook={() => setView(VIEWS.HANDBOOK)}
          />
        );
    }
  };

  return (
    <StrictMode>
      <div className="min-h-screen bg-game-bg text-game-ink">
        {renderCurrentView()}
      </div>
    </StrictMode>
  );
}
