// RulesList: the day's special symptom combinations, in priority order.
// The department is deliberately NOT shown: the player works it out from the note and the handbook
export function RulesList({ info }) {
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
        {info.rules.map((rule) => (
          <li
            key={`${rule.all.join("+")}-${rule.result}`}
            className="p-3 bg-game-bg border border-game-ink"
          >
            <div className="font-mono font-bold text-sm">
              {rule.all.join(" + ")}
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
