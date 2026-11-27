import { useEffect, useState } from "react";
import hospitalBackground from "../assets/hospital-bg.png";
import { PATIENT_CHARACTER_SPRITES } from "../lib/patientCharacters.js";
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
  const portraitId =
    typeof patient.portrait === "string"
      ? patient.portrait
      : patient.portrait?.id;
  const spriteFile = PATIENT_CHARACTER_SPRITES[portraitId];
  const spriteSrc = spriteFile
    ? ENTRANCE_SPRITES[`../assets/entrance-sprites/${spriteFile}`]
    : undefined;

  if (typeof spriteSrc !== "string") {
    throw new Error(
      `No entrance sprite is configured for patient portrait "${portraitId}".`,
    );
  }

  useEffect(() => {
    if (!isFront) return undefined;
    const timeout = window.setTimeout(onComplete, 250);
    return () => window.clearTimeout(timeout);
  }, [isFront, onComplete]);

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
    </main>
  );
}
