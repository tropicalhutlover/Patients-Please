// ShiftSummary: displays shift results - accuracy, citations, pass/fail status.
// Shows the completed day from lastShift, never the advanced next day.
import { GamePanel } from "./ui/GamePanel.jsx";
import { GameButton } from "./ui/GameButton.jsx";
import { isFinalDay } from "../services/gameFlowService.js";
import { PAGE_CLASS } from "../lib/theme.js";

function SummaryRow({ label, value }) {
  return (
    <div className="flex justify-between border-b border-game-ink pb-2">
      <span>{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}

export function ShiftSummary({
  day,
  stats,
  onNextDay,
  onFinalResult,
  onGameOver,
}) {
  const passed = stats.passed;
  const finalDay = isFinalDay(day);

  return (
    <div
      className={`${PAGE_CLASS} flex flex-col items-center justify-center p-4 sm:p-6`}
    >
      <GamePanel className="w-full max-w-md p-8 sm:p-10 text-center">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">
          {passed ? "SHIFT COMPLETE" : "SHIFT FAILED"}
        </h1>
        <p className="text-xl font-semibold mb-6">
          {passed ? "PASSED" : "FAILED / FIRED"}
        </p>

        <div className="space-y-4 text-left mb-8">
          <SummaryRow label="Day:" value={day} />
          <SummaryRow label="Patients Processed:" value={stats.patientsProcessed} />
          <SummaryRow label="Correct Decisions:" value={stats.correctCount} />
          <SummaryRow label="Citations:" value={stats.citationCount} />
          <SummaryRow label="Accuracy:" value={`${stats.accuracy.toFixed(1)}%`} />
          <SummaryRow label="Quota Met:" value={stats.quotaMet ? "Yes" : "No"} />
        </div>

        <div className="flex flex-wrap gap-4 justify-center">
          {passed && finalDay && onFinalResult ? (
            <GameButton onClick={onFinalResult} className="px-8 py-3 font-semibold">
              Final Result
            </GameButton>
          ) : null}
          {passed && !finalDay && onNextDay ? (
            <GameButton onClick={onNextDay} className="px-8 py-3 font-semibold">
              Next Day
            </GameButton>
          ) : null}
          {!passed && onGameOver ? (
            <GameButton onClick={onGameOver} className="px-8 py-3 font-semibold">
              Game Over
            </GameButton>
          ) : null}
        </div>
      </GamePanel>
    </div>
  );
}
