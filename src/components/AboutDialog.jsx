// AboutDialog: dismissible About panel opened from the Main Menu.
// Closing it never touches saved progress.
import { GameDialog } from "./ui/GameDialog.jsx";

export function AboutDialog({ isOpen, onClose }) {
  return (
    <GameDialog
      isOpen={isOpen}
      onClose={onClose}
      title="About Patients Please!"
    >
      <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
        <p>
          A hospital triage simulation where the player inspects fictional
          patients and assigns them to the correct department.
        </p>
        <div>
          <h3 className="font-semibold">Objective</h3>
          <p className="text-sm">
            Complete each day's shift with at least 70% accuracy and the
            required number of patients.
          </p>
        </div>
        <div>
          <h3 className="font-semibold">How to play</h3>
          <p className="text-sm">
            Review the daily rules, inspect patient documents, consult the
            handbook, and stamp a department decision.
          </p>
        </div>
        <p className="text-xs border-t border-game-ink pt-3">
          Educational simulation only; not for real medical diagnosis or
          hospital operations.
        </p>
      </div>
    </GameDialog>
  );
}
