// PolicyMemo: bulletin-board memo with the policies that start today, and the
// policies that ended today (their rule is back to normal).
// It never names the department: the player works that out from the description.
const formatSymptom = (symptom) => symptom.replaceAll("_", " ");

export function PolicyMemo({ changes = [], lifted = [] }) {
  if (changes.length === 0 && lifted.length === 0) return null;

  return (
    <div className="p-4 bg-game-surface border-2 border-dashed border-game-ink space-y-3">
      {changes.length > 0 && (
        <>
          <h3 className="text-lg font-semibold">Hospital policy changes</h3>
          {changes.map((change) => (
            <div key={change.all.join("+")}>
              <p className="font-mono font-bold text-sm">
                {change.all.map(formatSymptom).join(" + ")}
              </p>
              {change.memo && <p className="text-xs mt-1">{change.memo}</p>}
            </div>
          ))}
        </>
      )}
      {lifted.length > 0 && (
        <>
          <h3 className="text-lg font-semibold">No longer in effect</h3>
          {lifted.map((policy) => (
            <div key={policy.all.join("+")}>
              <p className="font-mono font-bold text-sm">
                {policy.all.map(formatSymptom).join(" + ")}
              </p>
              {policy.memo && <p className="text-xs mt-1">{policy.memo}</p>}
            </div>
          ))}
        </>
      )}
    </div>
  );
}
