import { useState } from "react";
import "./PatientIdCard.css";

export function PatientIdCard({ patient }) {
  const [portraitError, setPortraitError] = useState(false);
  const portraitSrc =
    typeof patient.portrait === "string" ? patient.portrait : patient.portrait?.src;

  return (
    <aside
      className="patient-id-card"
      aria-label={`${patient.name} identification card`}
    >
      <div className="patient-id-card-portrait">
        {portraitSrc && !portraitError ? (
          <img
            src={portraitSrc}
            alt={`Portrait of ${patient.name}`}
            onError={() => setPortraitError(true)}
          />
        ) : (
          <span>No Photo</span>
        )}
      </div>
      <dl className="patient-id-card-details">
        <div>
          <dt>Patient ID:</dt>
          <dd>{patient.id}</dd>
        </div>
        <div>
          <dt>Name:</dt>
          <dd>{patient.name}</dd>
        </div>
        <div>
          <dt>Age:</dt>
          <dd>{patient.age}</dd>
        </div>
        <div>
          <dt>Sex:</dt>
          <dd>{patient.sex}</dd>
        </div>
      </dl>
    </aside>
  );
}
