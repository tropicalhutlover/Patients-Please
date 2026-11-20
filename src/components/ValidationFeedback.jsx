// ValidationFeedback: shows approved/citation result after a decision is submitted.
// Semantic colors are limited to this transient banner and always pair with a text label.
export function ValidationFeedback({ feedback, patient }) {
  const isCorrect = feedback.isCorrect;
  const toneClass = isCorrect
    ? "bg-emerald-100 border-emerald-700 text-emerald-900"
    : "bg-rose-100 border-rose-700 text-rose-900";

  return (
    <div className={`p-6 border-2 text-center ${toneClass}`}>
      <div className="text-2xl font-bold mb-2">
        {isCorrect ? "APPROVED" : "CITATION ISSUED"}
      </div>
      <p className="text-sm mb-4">{feedback.reason}</p>
      {!isCorrect && (
        <div className="text-xs mb-4">
          Correct department:{" "}
          <span className="font-semibold">{feedback.correctDepartment}</span>
        </div>
      )}
      <div className="text-xs opacity-80">
        Patient ID: {patient.id} &middot; Valid: {feedback.idValid ? "Yes" : "No"}
      </div>
    </div>
  );
}
