// PatientDocument: displays patient identification and medical information.
import { GamePanel } from "./ui/GamePanel.jsx";

export function PatientDocument({ patient }) {
  if (!patient) return null;

  const medicalHistory = patient.medicalHistory || "No known medical history";

  return (
    <GamePanel className="p-6 max-w-sm">
      <h2 className="text-xl font-bold mb-4">Patient Document</h2>
      <div className="space-y-3">
        <div className="flex justify-between border-b border-game-ink pb-2">
          <span className="font-semibold">Name:</span>
          <span>{patient.name}</span>
        </div>
        <div className="flex justify-between border-b border-game-ink pb-2">
          <span className="font-semibold">Age:</span>
          <span>{patient.age}</span>
        </div>
        <div className="flex justify-between border-b border-game-ink pb-2">
          <span className="font-semibold">Patient ID:</span>
          <span className="font-mono">{patient.id}</span>
        </div>
        <div className="flex justify-between border-b border-game-ink pb-2">
          <span className="font-semibold">Sex:</span>
          <span>{patient.sex}</span>
        </div>
        <div>
          <span className="font-semibold block">Symptoms:</span>
          <div className="flex flex-wrap gap-2 mt-1">
            {patient.symptoms.map((s) => (
              <span
                key={s}
                className="px-2 py-1 bg-game-bg border border-game-ink text-xs"
              >
                {s.replaceAll("_", " ")}
              </span>
            ))}
          </div>
        </div>
        <div>
          <span className="font-semibold block">Medical History:</span>
          <p className="text-sm italic mt-1">{medicalHistory}</p>
        </div>
      </div>
    </GamePanel>
  );
}
