// HandbookPage: standalone medical handbook page (not part of the new flow).
// Uses the RetroUI-backed GameButton for themed, pixel-art styling.
import { MedicalHandbook } from "../components/MedicalHandbook.jsx";
import { GameButton } from "../components/ui/GameButton.jsx";
import { PAGE_CLASS } from "../lib/theme.js";

export function HandbookPage({ day, onClose }) {
  return (
    <div className={`${PAGE_CLASS} p-6`}>
      <div className="max-w-xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Medical Handbook</h1>
        <GameButton variant="surface" onClick={onClose} className="mb-6">
          Back to Triage
        </GameButton>
        <MedicalHandbook day={day} onClose={onClose} />
      </div>
    </div>
  );
}
