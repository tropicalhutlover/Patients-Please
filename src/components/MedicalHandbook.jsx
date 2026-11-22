// MedicalHandbook: interactive reference for symptom criteria, today's rules, and patient ID format.
import { GameDialog } from "./ui/GameDialog.jsx";
import { RulesList } from "./RulesList.jsx";
import { PolicyMemo } from "./PolicyMemo.jsx";
import {
  getActiveDepartments,
  getDayRules,
} from "../services/dailyRulesService.js";

const SYMPTOM_REFERENCE = {
  COUGH: "Respiratory symptom - may indicate infection or irritation.",
  FEVER: "Elevated body temperature - often indicates infection.",
  SORE_THROAT: "Throat pain or irritation - usually mild.",
  RASH: "Skin eruption - may indicate allergic reaction or infectious disease.",
  CHEST_PAIN:
    "Thoracic discomfort - may indicate cardiac or respiratory issue.",
  FRACTURE: "Bone break - requires prompt orthopedic attention.",
  BURNS: "Thermal or chemical injury - severity depends on depth and area.",
  UNCONSCIOUS: "Loss of consciousness - requires immediate emergency care.",
  HEADACHE: "Pain in the head - usually mild on its own.",
  VOMITING: "Forceful emptying of the stomach - can lead to dehydration.",
  BREATHLESSNESS: "Difficulty breathing - needs prompt assessment.",
};

const ID_FORMAT_RULE =
  "Patient ID must match format: PAT-XXXX-AA (4 digits, 2 uppercase letters).";

export function MedicalHandbook({ day, onClose }) {
  const available = getActiveDepartments(day);
  const info = getDayRules(day);

  return (
    <GameDialog isOpen={true} onClose={onClose} title="Medical Handbook">
      <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-1">
        <PolicyMemo changes={info.policyChanges} lifted={info.policyLifted} />
        <div>
          <h3 className="text-lg font-semibold mb-3">
            Triage Rules (Day {day})
          </h3>
          <RulesList info={info} />
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3">Symptom Reference</h3>
          <div className="space-y-2">
            {info.alphabet.map((symptom) => (
              <div
                key={symptom}
                className="flex flex-col sm:flex-row sm:justify-between gap-1 p-3 bg-game-bg border border-game-ink"
              >
                <span className="font-mono font-bold">{symptom}</span>
                <span className="text-sm">
                  {SYMPTOM_REFERENCE[symptom] ?? "No reference entry."}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3">Patient ID Format</h3>
          <p className="text-sm mb-2">{ID_FORMAT_RULE}</p>
          <div className="p-3 bg-game-bg border border-game-ink text-sm font-mono">
            Example: PAT-1234-AB
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3">
            Active Departments (Day {day})
          </h3>
          <ul className="space-y-1 text-sm">
            {available.map((dept) => (
              <li key={dept} className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-game-accent border border-game-ink"></span>
                {dept}
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-4 border-t border-game-ink text-xs">
          Educational simulation only - not for actual medical diagnosis.
        </div>
      </div>
    </GameDialog>
  );
}
