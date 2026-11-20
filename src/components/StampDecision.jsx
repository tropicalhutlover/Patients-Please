// StampDecision: the player confirms their department assignment with a stamp action.
// After a decision is stamped, shows APPROVED or CITATION ISSUED instead of the button.
import { GameButton } from "./ui/GameButton.jsx";

export function StampDecision({ selected, onStamp, disabled, feedback }) {
  const isDisabled = disabled || !selected;
  const isCorrect = feedback?.isCorrect;

  return (
    <div className="bg-game-surface p-6 border-2 border-game-ink text-center">
      <h3 className="text-lg font-semibold mb-2">Submit Decision</h3>
      <p className="text-sm mb-4">
        {selected ? `Selected: ${selected}` : "No department selected"}
      </p>

      {feedback ? (
        <>
          <div className={`text-2xl font-bold mb-4 ${isCorrect ? "text-emerald-900" : "text-rose-900"}`}>
            {isCorrect ? "APPROVED" : "CITATION ISSUED"}
          </div>
          <p className="text-sm mb-4">{feedback.reason}</p>
          {!isCorrect && (
            <div className="text-xs mb-4">
              Correct department:{" "}
              <span className="font-semibold">{feedback.correctDepartment}</span>
            </div>
          )}
        </>
      ) : (
        <GameButton
          onClick={() => onStamp(selected)}
          disabled={isDisabled}
          style={isDisabled ? { opacity: 0.6 } : undefined}
          className="px-8 py-3 font-semibold"
        >
          {isDisabled ? "Select a department" : "Stamp Decision"}
        </GameButton>
      )}
    </div>
  );
}
