// CancelShiftDialog: cancel-or-continue confirmation opened from the Emergency Room.
// Escape, the overlay, and the built-in Close action all map to the non-destructive
// "Continue" choice, so dismissing the dialog never ends the shift.
import { GameDialog } from "./ui/GameDialog.jsx";
import { GameButton } from "./ui/GameButton.jsx";
import "./GameplayPanelDialog.css";

export function CancelShiftDialog({ isOpen, onCancel, onContinue }) {
  return (
    <GameDialog
      isOpen={isOpen}
      onClose={onContinue}
      title="Cancel Game"
      className="gameplay-panel-dialog"
    >
      <div className="space-y-4">
        <p className="text-center font-semibold">Cancel the game or continue?</p>
        <p className="text-sm text-center">
          Canceling returns to the main menu. Your saved progress stays the
          same, and Play will restart this day with a fresh shift.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <GameButton
            onClick={onCancel}
            className="w-full sm:w-auto px-6 py-3 font-semibold"
          >
            Cancel Game
          </GameButton>
          <GameButton
            variant="surface"
            onClick={onContinue}
            className="w-full sm:w-auto px-6 py-3 font-semibold"
          >
            Continue
          </GameButton>
        </div>
      </div>
    </GameDialog>
  );
}
