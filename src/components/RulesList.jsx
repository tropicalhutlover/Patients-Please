// RulesList: the day's special symptom combinations, in priority order
// Each rule is numbered, because feedback refers to rules by number
// The department is deliberately NOT shown: the player works it out from the note and the handbook
const symptomKey = (symptoms) => [...symptoms].sort().join("+");
const formatSymptom = (symptom) => symptom.replaceAll("_", " ");

export function RulesList({
  info,
  splitColumns = false,
  showInvalidIdRule = true,
}) {
  const changed = new Set(
    (info.activePolicyChanges ?? info.policyChanges ?? []).map((change) =>
      symptomKey(change.all),
    ),
  );
  const lifted = new Set(
    (info.policyLifted ?? []).map((policy) => symptomKey(policy.all)),
  );

  const renderRule = (rule, index) => (
    <li
      key={`${rule.all.join("+")}-${rule.result}`}
      className="p-3 bg-game-bg border border-game-ink"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="text-sm font-semibold">Rule {index + 1}</span>
        <span className="font-mono font-bold text-sm px-2 py-1 bg-game-green border border-game-ink">
          {rule.all.map(formatSymptom).join(" + ")}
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
  );

  const anythingElse = (
    <li key="anything-else" className="p-3 bg-game-bg border border-game-ink">
      <div className="font-mono font-bold text-sm">Anything else</div>
      <div className="text-xs mt-1">No special rule applies.</div>
    </li>
  );

  const half = Math.ceil(info.rules.length / 2);

  return (
    <div className="space-y-3">
      <p className="text-sm">
        Rule 1 is checked first, then Rule 2, and so on. The first matching
        rule decides the patient's department. A combination matches when the
        patient has all of its symptoms; extra symptoms do not matter.
      </p>
      {showInvalidIdRule && info.invalidIdIsReferred && (
        <p className="text-sm font-semibold">
          Checked first: an invalid patient ID means REFERRED.
        </p>
      )}
      {splitColumns ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2">
          <ol className="space-y-2">
            {info.rules.slice(0, half).map((rule, i) => renderRule(rule, i))}
          </ol>
          <ol className="space-y-2">
            {info.rules
              .slice(half)
              .map((rule, i) => renderRule(rule, half + i))}
            {anythingElse}
          </ol>
        </div>
      ) : (
        <ol className="space-y-2">
          {info.rules.map(renderRule)}
          {anythingElse}
        </ol>
      )}
    </div>
  );
}
