// PolicyMemo: bulletin-board memo announcing rules that changed today
// Shown on the daily rules screen and in the medical handbook
import { DEPT_LABELS } from "../lib/departments.js";

export function PolicyMemo({ changes }) {
  if (!changes || changes.length === 0) return null;

  return (
    <div className="p-4 bg-game-surface border-2 border-dashed border-game-ink space-y-3">
      <h3 className="text-lg font-semibold">New hospital policy</h3>
      {changes.map((change) => (
        <div key={change.all.join("+")}>
          <p className="font-mono font-bold text-sm">
            {change.all.join(" + ")} now goes to {DEPT_LABELS[change.now]}
          </p>
          {change.memo && <p className="text-xs mt-1">{change.memo}</p>}
        </div>
      ))}
    </div>
  );
}
