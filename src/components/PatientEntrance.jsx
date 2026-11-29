import { useEffect, useState } from "react";
import hospitalBackground from "../assets/hospital-bg.png";
import { PATIENT_CHARACTER_SPRITES } from "../lib/patientCharacters.js";
import { PatientIdCard } from "./PatientIdCard.jsx";
import { PatientSymptomsPaper } from "./PatientSymptomsPaper.jsx";
import "./PatientEntrance.css";

const ENTRANCE_SPRITES = import.meta.glob(
  "../assets/entrance-sprites/*.png",
  {
    eager: true,
    import: "default",
  },
);

export function PatientEntrance({ patient, onComplete, isSplit = false }) {
  const [isFront, setIsFront] = useState(false);
  const [showDeskDocuments, setShowDeskDocuments] = useState(false);
  const portraitId =
    typeof patient.portrait === "string"
      ? patient.portrait
      : patient.portrait?.id;
  const spriteFile = PATIENT_CHARACTER_SPRITES[portraitId];
  const spriteSrc = spriteFile
    ? ENTRANCE_SPRITES[`../assets/entrance-sprites/${spriteFile}`]
    : undefined;

  useEffect(() => {
    if (!isFront) return undefined;
    const timeout = window.setTimeout(() => setShowDeskDocuments(true), 1000);
    return () => window.clearTimeout(timeout);
  }, [isFront]);

  if (typeof spriteSrc !== "string") {
    throw new Error(
      `No entrance sprite is configured for patient portrait "${portraitId}".`,
    );
  }

  return (
    <main
      className={`patient-entrance-scene${isSplit ? " is-split" : ""}`}
      aria-label={`${patient.name} arriving`}
      style={{ "--hospital-background-image": `url("${hospitalBackground}")` }}
    >
      <div
        className={`patient-entrance-character ${
          isFront ? "is-front" : "is-entering"
        }`}
        data-character={spriteFile.replace(/\.png$/i, "")}
        onAnimationEnd={(event) => {
          if (event.animationName === "patient-enter-scene") setIsFront(true);
        }}
        aria-hidden="true"
      >
        <div
          className="patient-entrance-sprite"
          style={{ "--sprite-image": `url("${spriteSrc}")` }}
        />
      </div>
      {!isSplit && (
        <button
          type="button"
          className="patient-entrance-monitor"
          aria-label="Open the triage workstation"
          disabled={!isFront}
          onClick={onComplete}
        />
      )}
      {showDeskDocuments && (
        <div className="patient-desk-documents">
          <PatientIdCard patient={patient} />
          <PatientSymptomsPaper patient={patient} />
        </div>
      )}
    </main>
  );
}
