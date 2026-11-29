import "./PatientSymptomsPaper.css";

export function PatientSymptomsPaper({ patient }) {
  return (
    <aside
      className="patient-symptoms-paper"
      aria-label={`${patient.name} symptom document`}
    >
      <h2>Symptoms</h2>
      <ul>
        {patient.symptoms.map((symptom) => (
          <li key={symptom}>{symptom.replaceAll("_", " ")}</li>
        ))}
      </ul>
    </aside>
  );
}
