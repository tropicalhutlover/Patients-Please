// HandbookPage: standalone medical handbook page (not part of the new flow).
import { MedicalHandbook } from "../components/MedicalHandbook.jsx";
import { PAGE_CLASS, SURFACE_BUTTON_CLASS } from "../lib/theme.js";

export function HandbookPage({ day, onClose }) {
  return (
    <div className={`${PAGE_CLASS} p-6`}>
      <div className="max-w-xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Medical Handbook</h1>
        <button onClick={onClose} className={`mb-6 ${SURFACE_BUTTON_CLASS}`}>
          Back to Triage
        </button>
        <MedicalHandbook day={day} onClose={onClose} />
      </div>
    </div>
  );
}
