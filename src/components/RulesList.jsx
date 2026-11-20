// RulesList: the day's triage rules in priority order used by the daily rules screen and the medical handbook
export function RulesList({ info }) {
  return (
    <div className="space-y-3">
      <p className="text-sm">
        Rules are checked from top to bottom, and the first rule that matches
        decides the department. A rule matches when the patient has all of its
        symptoms; extra symptoms do not matter.
      </p>
      {info.invalidIdIsReferred && (
        <p className="text-sm font-semibold">
          Checked first: an invalid patient ID means REFERRED.
        </p>
      )}
      <ol className="space-y-2">
        {info.rules.map((rule) => (
          <li
            key={`${rule.all.join("+")}-${rule.result}`}
            className="p-3 bg-game-bg border border-game-ink"
          >
            <div className="font-mono font-bold text-sm">
              {rule.all.join(" + ")} &rarr; {rule.result}
            </div>
            <div className="text-xs mt-1">{rule.note}</div>
          </li>
        ))}
        <li className="p-3 bg-game-bg border border-game-ink">
          <div className="font-mono font-bold text-sm">
            Anything else &rarr; {info.defaultResult}
          </div>
        </li>
      </ol>
    </div>
  );
}
