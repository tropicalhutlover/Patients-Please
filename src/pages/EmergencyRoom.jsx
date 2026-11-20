// EmergencyRoom: primary gameplay page for patient inspection and decisions.
// Owns the current patient, decision state, handbook overlay, and shift timer display.
import { useState, useEffect, useRef } from "react";
import { PatientDocument } from "../components/PatientDocument.jsx";
import { DepartmentSelector } from "../components/DepartmentSelector.jsx";
import { StampDecision } from "../components/StampDecision.jsx";
import { ValidationFeedback } from "../components/ValidationFeedback.jsx";
import { MedicalHandbook } from "../components/MedicalHandbook.jsx";
import { CancelShiftDialog } from "../components/CancelShiftDialog.jsx";
import { validatePatientDecision } from "../services/validationService.js";
import { generatePatients } from "../engine/patientGenerator.js";
import {
  GameStateMachine,
  STATES,
  EVENTS,
} from "../engine/gameStateMachine.js";
import { getRunSeed } from "../lib/seed.js";
import { getRulebook } from "../data/rulebooks/index.js";
import { MIN_QUOTA_PER_SHIFT } from "../services/shiftService.js";
import { PAGE_CLASS, ACCENT_BUTTON_CLASS } from "../lib/theme.js";

// One queue per shift: a single seed, unique patient IDs, and more patients than a shift can use
const QUEUE_SIZE = MIN_QUOTA_PER_SHIFT * 4;

function createQueue(day) {
  return generatePatients(getRulebook(day), getRunSeed(), QUEUE_SIZE);
}

function formatTime(totalSeconds) {
  const seconds = Math.max(0, totalSeconds);
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function EmergencyRoom({
  day = 1,
  shiftService,
  onShiftComplete,
  onCancelShift,
}) {
  const [queue] = useState(() => createQueue(day));
  const [patientIndex, setPatientIndex] = useState(1);
  const patient = queue[patientIndex - 1];
  // Game-flow FSM: the first patient arrives as soon as the desk opens.
  const [fsm] = useState(() => {
    const machine = new GameStateMachine();
    machine.send(EVENTS.NEXT_PATIENT);
    return machine;
  });
  const [flowState, setFlowState] = useState(fsm.state);
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
  const [chosenDept, setChosenDept] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [timeUp, setTimeUp] = useState(false);
  const [stats, setStats] = useState(() =>
    shiftService ? shiftService.getStats() : null,
  );
  const [timeRemaining, setTimeRemaining] = useState(() =>
    shiftService ? shiftService.getTimeRemaining() : 0,
  );
  const shiftEndedRef = useRef(false);

  // Fire an FSM event only when it is legal right now (ignores stray double-clicks).
  const send = (event) => {
    if (fsm.can(event)) setFlowState(fsm.send(event));
  };
  const decisionMade = flowState === STATES.DECISION_MADE;
  const showHandbook = flowState === STATES.REFERENCE_CHECK;

  // Start the shift timer on mount and stop it when the page unmounts.
  useEffect(() => {
    if (!shiftService) return undefined;
    const stop = shiftService.startTimer(
      (remaining) => setTimeRemaining(remaining),
      () => setTimeUp(true),
    );
    return () => stop();
  }, [shiftService]);

  const handleStamp = (department) => {
    if (!fsm.can(EVENTS.STAMP)) return;
    send(EVENTS.STAMP);
    setChosenDept(department);
    const result = validatePatientDecision(patient, day, department);
    setFeedback(result);
    if (shiftService) {
      shiftService.recordDecision(result.isCorrect);
      setStats(shiftService.getStats());
    }
  };

  const loadPatient = () => {
    send(EVENTS.RESOLVE);
    send(EVENTS.NEXT_PATIENT);
    setPatientIndex(patientIndex + 1);
    setChosenDept(null);
    setFeedback(null);
  };

  // The shift summary must open exactly once per shift.
  const handleViewSummary = () => {
    if (shiftEndedRef.current) return;
    shiftEndedRef.current = true;
    send(EVENTS.RESOLVE);
    send(EVENTS.END_SHIFT);
    if (onShiftComplete) onShiftComplete(day);
  };

  // Cancel confirmation: pause the timer while asking (FR-018).
  const handleOpenCancel = () => {
    setCancelConfirmOpen(true);
    if (shiftService) shiftService.stopTimer();
  };

  const handleContinueShift = () => {
    setCancelConfirmOpen(false);
    if (shiftService && !timeUp) {
      shiftService.resumeTimer(
        (remaining) => setTimeRemaining(remaining),
        () => setTimeUp(true),
      );
    }
  };

  const handleConfirmCancel = () => {
    setCancelConfirmOpen(false);
    if (onCancelShift) onCancelShift();
  };

  const processed = stats ? stats.patientsProcessed : 0;
  const quotaMet = stats ? stats.quotaMet : false;
  const showControls = !decisionMade && !timeUp;
  const summaryReady = timeUp || (decisionMade && quotaMet);

  return (
    <div className={`${PAGE_CLASS} p-4 sm:p-6`}>
      <div className="max-w-4xl mx-auto">
        <header className="flex flex-wrap justify-between items-start gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">
              Triage Desk - Day {day}
            </h1>
            <p className="text-sm">Patient {patient.id.split("-")[1]}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() =>
                send(
                  showHandbook ? EVENTS.OPEN_DOCUMENTS : EVENTS.OPEN_HANDBOOK,
                )
              }
              disabled={!showHandbook && !fsm.can(EVENTS.OPEN_HANDBOOK)}
              className={ACCENT_BUTTON_CLASS}
            >
              {showHandbook ? "Close Handbook" : "Open Handbook"}
            </button>
            <button
              type="button"
              onClick={handleOpenCancel}
              className={ACCENT_BUTTON_CLASS}
            >
              Cancel Game
            </button>
          </div>
        </header>

        <div className="flex flex-wrap gap-x-6 gap-y-2 mb-6 p-3 bg-game-surface border-2 border-game-ink text-sm">
          <span>
            <span className="font-semibold">Time:</span>{" "}
            {formatTime(timeRemaining)}
          </span>
          <span>
            <span className="font-semibold">Processed:</span> {processed}
          </span>
          <span>
            <span className="font-semibold">Quota:</span> {processed} /{" "}
            {MIN_QUOTA_PER_SHIFT}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          <PatientDocument patient={patient} />
          <div className="space-y-6">
            {showControls && (
              <DepartmentSelector
                day={day}
                selected={chosenDept}
                onSelect={setChosenDept}
              />
            )}
            {showControls && (
              <StampDecision
                selected={chosenDept}
                onStamp={handleStamp}
                disabled={!chosenDept}
              />
            )}
          </div>
        </div>

        {feedback && (
          <div className="mt-6">
            <ValidationFeedback feedback={feedback} patient={patient} />
          </div>
        )}

        {summaryReady && (
          <div className="mt-6">
            <button
              type="button"
              onClick={handleViewSummary}
              className={ACCENT_BUTTON_CLASS}
            >
              View Shift Summary
            </button>
          </div>
        )}

        {!summaryReady && decisionMade && (
          <div className="mt-6">
            <button onClick={loadPatient} className={ACCENT_BUTTON_CLASS}>
              Next Patient
            </button>
          </div>
        )}

        {showHandbook && (
          <MedicalHandbook
            day={day}
            onClose={() => send(EVENTS.OPEN_DOCUMENTS)}
          />
        )}

        <CancelShiftDialog
          isOpen={cancelConfirmOpen}
          onCancel={handleConfirmCancel}
          onContinue={handleContinueShift}
        />
      </div>
    </div>
  );
}
