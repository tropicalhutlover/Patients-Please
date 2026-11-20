// StampDecision: the player confirms their department assignment with a stamp action.
import { GameButton } from "./ui/GameButton.jsx";

export function StampDecision({ selected, onStamp, disabled }) {
  const isDisabled = disabled || !selected;

  return (
    <div className="bg-game-surface p-6 border-2 border-game-ink text-center">
      <h3 className="text-lg font-semibold mb-2">Submit Decision</h3>
      <p className="text-sm mb-4">
        {selected ? `Selected: ${selected}` : "No department selected"}
      </p>
      <GameButton
        onClick={() => onStamp(selected)}
        disabled={isDisabled}
        style={isDisabled ? { opacity: 0.6 } : undefined}
        className="px-8 py-3 font-semibold"
      >
        {isDisabled ? "Select a department" : "Stamp Decision"}
      </GameButton>
    </div>
  );
}
