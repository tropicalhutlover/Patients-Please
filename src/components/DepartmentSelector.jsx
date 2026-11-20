// DepartmentSelector: lets the player choose a target department for the patient.
// Only departments active for the current day are available.
import { getActiveDepartments } from "../services/dailyRulesService.js";

const DEPT_LABELS = {
  INPATIENT: "Inpatient",
  OUTPATIENT: "Outpatient",
  URGENT: "Urgent Care",
  EMERGENCY: "Emergency",
  QUARANTINE: "Quarantine",
  REFERRED: "Referred",
};

export function DepartmentSelector({ day, selected, onSelect, correctDept }) {
  const available = getActiveDepartments(day);

  return (
    <div className="bg-game-surface p-6 border-2 border-game-ink">
      <h3 className="text-lg font-semibold mb-4">Assign Department</h3>
      <p className="text-sm mb-4">
        Select the appropriate department for this patient:
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {available.map((dept) => {
          const isSelected = selected === dept;
          const isCorrect = correctDept === dept;
          const colorClass = isCorrect
            ? "bg-emerald-100 border-emerald-700 text-emerald-900"
            : isSelected
              ? "bg-game-accent text-game-ink"
              : "bg-game-surface text-game-ink hover:brightness-95";

          return (
            <button
              key={dept}
              type="button"
              onClick={() => onSelect(dept)}
              aria-pressed={isSelected}
              className={`px-4 py-3 text-sm font-medium transition border-2 border-game-ink ${colorClass}`}
            >
              {DEPT_LABELS[dept]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
