// DepartmentSelector: lets the player choose a target department for the patient
// Only departments active for the current day are available
import { getActiveDepartments } from "../services/dailyRulesService.js";
import { DEPT_LABELS } from "../lib/departments.js";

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
            : "bg-game-orange text-game-ink hover:brightness-95";

          return (
            <button
              key={dept}
              type="button"
              onClick={() => onSelect(dept)}
              aria-pressed={isSelected}
              className="p-0 bg-transparent border-0 text-game-ink"
            >
              <span
                className={`block w-full px-3 py-2 text-sm font-medium transition border-2 border-game-ink rounded-md ${colorClass}`}
              >
                {DEPT_LABELS[dept]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
