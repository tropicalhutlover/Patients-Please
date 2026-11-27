// MedicalHandbook: interactive reference for symptom criteria, today's rules, and patient ID format.
import { GameDialog } from "./ui/GameDialog.jsx";
import { RulesList } from "./RulesList.jsx";
import {
  getActiveDepartments,
  getDayRules,
} from "../services/dailyRulesService.js";
import { DEPT_LABELS } from "../lib/departments.js";
import "./GameplayPanelDialog.css";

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

// the rule list is shown in two columns
const SPLIT_RULES_AT = 10;

const ID_FORMAT_RULE =
  "Patient ID must match format: PAT-XXXX-AA (4 digits, 2 uppercase letters).";

export function MedicalHandbook({ day, onClose, inline = false }) {
  const available = getActiveDepartments(day);
  const info = getDayRules(day);
  const twoColumns = info.rules.length >= SPLIT_RULES_AT;

  const content = (
    <div
      className={`space-y-6 pr-1 ${inline ? "" : "max-h-[70vh] overflow-y-auto"} ${twoColumns ? (inline ? "w-full" : "w-[min(90vw,64rem)]") : ""}`}
    >
      <div className="pb-6">
        <h3 className="text-lg font-semibold mb-6">
          Triage Rules (Day {day})
        </h3>
        {info.invalidIdIsReferred && (
          <p className="text-sm font-semibold mb-3">
            Checked first: an invalid patient ID means REFERRED.
          </p>
        )}
        <h3 className="text-lg font-semibold mb-3">Patient ID Format</h3>
        <p className="text-sm mb-2">{ID_FORMAT_RULE}</p>
        <div className="p-3 bg-game-bg border border-game-ink text-sm font-mono">
          Example: PAT-1234-AB
        </div>
        <div className="mt-4">
          <RulesList
            info={info}
            splitColumns={twoColumns}
            showInvalidIdRule={false}
          />
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-3">Symptom Reference</h3>
        <div className="space-y-2">
          {info.alphabet.map((symptom) => (
            <div
              key={symptom}
              className="flex flex-col sm:flex-row sm:justify-between gap-1 p-3 bg-game-bg border border-game-ink"
            >
              <span className="font-mono font-bold">
                {symptom.replaceAll("_", " ")}
              </span>
              <span className="text-sm">
                {SYMPTOM_REFERENCE[symptom] ?? "No reference entry."}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-3">
          Active Departments (Day {day})
        </h3>
        <ul className="space-y-1 text-sm">
          {available.map((dept) => (
            <li key={dept} className="flex items-start gap-2">
              <span className="w-2 h-2 mt-1.5 shrink-0 rounded-full bg-game-accent border border-game-ink"></span>
              <span>
                <span className="font-semibold">{DEPT_LABELS[dept]}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="pt-4 border-t border-game-ink text-xs">
        Educational simulation only - not for actual medical diagnosis.
      </div>
    </div>
  );

  if (inline) {
    return (
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold mb-6">
          Medical Handbook
        </h2>
        {content}
      </div>
    );
  }

  return (
    <GameDialog
      isOpen={true}
      onClose={onClose}
      title="Medical Handbook"
      className="gameplay-panel-dialog"
    >
      {content}
    </GameDialog>
  );
}
