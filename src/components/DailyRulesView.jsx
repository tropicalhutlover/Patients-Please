// DailyRulesView: displays daily triage rules and active departments.
// Order: policy changes, new symptoms, active departments, then the rules.
import { GamePanel } from "./ui/GamePanel.jsx";
import { GameButton } from "./ui/GameButton.jsx";
import { RulesList } from "./RulesList.jsx";
import { PolicyMemo } from "./PolicyMemo.jsx";
import { PAGE_CLASS } from "../lib/theme.js";

export function DailyRulesView({ day, departments, rules, onProceed }) {
  return (
    <div
      className={`${PAGE_CLASS} flex flex-col items-center justify-center p-4 sm:p-6`}
    >
      <h1 className="text-2xl sm:text-3xl font-bold mb-6 text-center">
        Day {day} - Triage Rules
      </h1>
      <GamePanel className="w-full max-w-lg p-6 sm:p-8">
        {(rules?.policyChanges?.length > 0 ||
          rules?.policyLifted?.length > 0) && (
          <div className="mb-6">
            <PolicyMemo
              changes={rules.policyChanges}
              lifted={rules.policyLifted}
            />
          </div>
        )}
        {rules?.newSymptoms?.length > 0 && (
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-4">New Symptoms Today</h2>
            <div className="flex flex-wrap gap-2">
              {rules.newSymptoms.map((symptom) => (
                <span
                  key={symptom}
                  className="px-2 py-1 bg-game-bg border border-game-ink text-xs"
                >
                  {symptom.replaceAll("_", " ")}
                </span>
              ))}
            </div>
          </div>
        )}
        <h2 className="text-xl font-semibold mb-4">Active Departments Today</h2>
        <ul className="space-y-3 mb-8">
          {departments.map((dept) => (
            <li key={dept} className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-game-accent border border-game-ink"></span>
              <span>{dept}</span>
            </li>
          ))}
        </ul>
        {rules && (
          <>
            <h2 className="text-xl font-semibold mb-4">Today's Rules</h2>
            <div className="mb-6">
              <RulesList info={rules} />
            </div>
          </>
        )}
        <p className="text-sm">
          Review the rules above, then proceed to inspect your first patient.
          You can reopen them any time from the Medical Handbook.
        </p>
      </GamePanel>
      <GameButton onClick={onProceed} className="mt-8 px-8 py-3 font-semibold">
        Start First Patient
      </GameButton>
    </div>
  );
}
