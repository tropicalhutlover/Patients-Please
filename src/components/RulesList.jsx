// RulesList: the day's special symptom combinations, in priority order.
// Each rule is numbered, because feedback refers to rules by number ("Rule 3").
// The department is deliberately NOT shown: the player works it out from the note and the handbook
const symptomKey = (symptoms) => [...symptoms].sort().join("+");

export function RulesList({ info }) {
  const changed = new Set(
    (info.policyChanges ?? []).map((change) => symptomKey(change.all)),
  );
  const lifted = new Set(
    (info.policyLifted ?? []).map((policy) => symptomKey(policy.all)),
  );

  return (
    <div className="space-y-3">
      <p className="text-sm">
        Watch for these symptom combinations. They are checked from top to
        bottom, and the first one that matches decides the patient's department.
        A combination matches when the patient has all of its symptoms; extra
        symptoms do not matter.
      </p>
      {info.invalidIdIsReferred && (
        <p className="text-sm font-semibold">
          Checked first: an invalid patient ID means REFERRED.
        </p>
      )}
      <ol className="space-y-2">
        {info.rules.map((rule, index) => (
          <li
            key={`${rule.all.join("+")}-${rule.result}`}
            className="p-3 bg-game-bg border border-game-ink"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-sm font-semibold">Rule {index + 1}</span>
              <span className="font-mono font-bold text-sm">
                {rule.all.join(" + ")}
              </span>
              {changed.has(symptomKey(rule.all)) && (
                <span className="px-1 text-xs border border-game-ink bg-game-accent">
                  Policy change
                </span>
              )}
              {lifted.has(symptomKey(rule.all)) && (
                <span className="px-1 text-xs border border-game-ink bg-game-surface">
                  Back to standard
                </span>
              )}
            </div>
            <div className="text-xs mt-1">{rule.note}</div>
          </li>
        ))}
        <li className="p-3 bg-game-bg border border-game-ink">
          <div className="font-mono font-bold text-sm">Anything else</div>
          <div className="text-xs mt-1">No special rule applies.</div>
        </li>
      </ol>
    </div>
  );
}
