// PatientDocument: displays patient identification and medical information.
import { useState } from "react";
import { GamePanel } from "./ui/GamePanel.jsx";

export function PatientDocument({ patient }) {
  const [portraitError, setPortraitError] = useState(false);
  const [portraitKey, setPortraitKey] = useState("");

  if (!patient) return null;

  const medicalHistory = patient.medicalHistory || "No known medical history";
  const portraitSrc =
    typeof patient.portrait === "string" ? patient.portrait : patient.portrait?.src;
  const patientKey = `${patient.id}:${portraitSrc || ""}`;
  if (patientKey !== portraitKey) {
    setPortraitKey(patientKey);
    setPortraitError(false);
  }
  const showPortrait = Boolean(portraitSrc) && !portraitError;

  return (
    <GamePanel className="p-6 max-w-sm w-full">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-24 h-24 shrink-0 border-2 border-game-ink bg-game-bg flex items-center justify-center overflow-hidden">
          {showPortrait ? (
            <img
              src={portraitSrc}
              alt={`Portrait of ${patient.name}`}
              width="96"
              height="96"
              className="w-full h-full object-contain [image-rendering:pixelated] [image-rendering:crisp-edges]"
              onError={() => setPortraitError(true)}
            />
          ) : (
            <span className="text-xs font-semibold text-center px-1">No Portrait</span>
          )}
        </div>
        <h2 className="text-xl font-bold">Patient Document</h2>
      </div>
      <div className="space-y-3">
        <div className="flex justify-between gap-3 border-b border-game-ink pb-2">
          <span className="font-semibold">Name:</span>
          <span className="text-right break-words">{patient.name}</span>
        </div>
        <div className="flex justify-between border-b border-game-ink pb-2">
          <span className="font-semibold">Age:</span>
          <span>{patient.age}</span>
        </div>
        <div className="flex justify-between gap-3 border-b border-game-ink pb-2">
          <span className="font-semibold">Patient ID:</span>
          <span className="font-mono text-right break-all">{patient.id}</span>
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
