// EmergencyRoom: primary gameplay page for patient inspection and decisions
// Owns the current patient, decision state, handbook overlay, and shift timer display
import { useState, useEffect, useRef } from "react";
import { PatientDocument } from "../components/PatientDocument.jsx";
import { DepartmentSelector } from "../components/DepartmentSelector.jsx";
import { StampDecision } from "../components/StampDecision.jsx";
import { MedicalHandbook } from "../components/MedicalHandbook.jsx";
import { CancelShiftDialog } from "../components/CancelShiftDialog.jsx";
import { GameButton } from "../components/ui/GameButton.jsx";
import { validatePatientDecision } from "../services/validationService.js";
import { generatePatients } from "../engine/patientGenerator.js";
import {
  GameStateMachine,
  STATES,
  EVENTS,
} from "../engine/gameStateMachine.js";
import { getRunSeed } from "../lib/seed.js";
import { getRulebook } from "../data/rulebooks/index.js";
import { PAGE_CLASS } from "../lib/theme.js";
import { ProgressBar } from "pixel-retroui";
import { PatientEntrance } from "../components/PatientEntrance.jsx";

// One queue per shift: a single seed, unique patient IDs, and more patients than a shift can use
function createQueue(day) {
  const rulebook = getRulebook(day);
  // the quota ends the shift; one spare patient keeps the desk from ever running out
  return generatePatients(rulebook, getRunSeed(), rulebook.quota + 1);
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
  const [entranceComplete, setEntranceComplete] = useState(false);
  const [activeTab, setActiveTab] = useState("patients");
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
  const timerStartedRef = useRef(false);

  // Fire an FSM event only when it is legal right now (ignores stray double-clicks).
  const send = (event) => {
    if (fsm.can(event)) setFlowState(fsm.send(event));
  };
  // the handbook can be open before a decision (REFERENCE_CHECK) and after it
  // (DECISION_REVIEW), so the player can check the feedback against the rules
  const decisionMade =
    flowState === STATES.DECISION_MADE || flowState === STATES.DECISION_REVIEW;
  const showHandbook =
    flowState === STATES.REFERENCE_CHECK ||
    flowState === STATES.DECISION_REVIEW;

  // The shift clock starts only after the patient has reached the desk.
  useEffect(() => {
    if (!shiftService || !entranceComplete || timeUp) return undefined;
    const startTimer = timerStartedRef.current
      ? shiftService.resumeTimer
      : shiftService.startTimer;
    const stop = startTimer.call(
      shiftService,
      (remaining) => setTimeRemaining(remaining),
      () => setTimeUp(true),
    );
    timerStartedRef.current = true;
    return () => stop();
  }, [entranceComplete, shiftService, timeUp]);

  const handleStamp = (department) => {
    if (!fsm.can(EVENTS.STAMP)) return;
    send(EVENTS.STAMP);
    setChosenDept(department);
    const result = validatePatientDecision(patient, day, department);
    setFeedback(result);
    if (shiftService) {
      shiftService.recordDecision(result.isCorrect);
      setStats(shiftService.getStats());
      shiftService.stopTimer();
    }
  };

  const loadPatient = () => {
    if (!fsm.can(EVENTS.RESOLVE)) return; // e.g. the handbook is open
    send(EVENTS.RESOLVE);
    send(EVENTS.NEXT_PATIENT);
    setPatientIndex(patientIndex + 1);
    setEntranceComplete(false);
    setChosenDept(null);
    setFeedback(null);
  };

  const handleNextPatient = () => {
    setFeedback(null);
    loadPatient();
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
    setActiveTab("patients");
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

  const handlePatientsTab = () => {
    if (showHandbook) send(EVENTS.OPEN_DOCUMENTS);
    setActiveTab("patients");
  };

  const handleHandbookTab = () => {
    if (showHandbook) {
      send(EVENTS.OPEN_DOCUMENTS);
      setActiveTab("patients");
    } else if (fsm.can(EVENTS.OPEN_HANDBOOK)) {
      send(EVENTS.OPEN_HANDBOOK);
      setActiveTab("handbook");
    }
  };

  const handleSettingsTab = () => {
    if (showHandbook) send(EVENTS.OPEN_DOCUMENTS);
    setActiveTab("settings");
    handleOpenCancel();
  };

  const quota = getRulebook(day).quota;
  const processed = stats ? stats.patientsProcessed : 0;
  const quotaMet = stats ? stats.quotaMet : false;
  const showControls = !decisionMade && !timeUp;
  const summaryReady = timeUp || (decisionMade && quotaMet);

  // Shift progress as a percentage of time remaining (100% at start, 0% at end).
  const SHIFT_TOTAL_SECONDS = 180;
  const shiftProgress =
    timeRemaining > 0
      ? Math.round((timeRemaining / SHIFT_TOTAL_SECONDS) * 100)
      : 0;

  return (
    <div className={`emergency-room-screen${entranceComplete ? " is-playing" : ""}`}>
      <PatientEntrance
        key={patient.id}
        patient={patient}
        onComplete={() => setEntranceComplete(true)}
        isSplit={entranceComplete}
      />
      {entranceComplete && (
        <section className="emergency-room-gameplay-panel">
          <div className="computer-screen">
            <nav
              className="computer-browser-tabs"
              aria-label="Workstation tabs"
            >
              <button
                type="button"
                className={`computer-browser-tab${activeTab === "patients" ? " is-active" : ""}`}
                aria-current={activeTab === "patients" ? "page" : undefined}
                onClick={handlePatientsTab}
              >
                Patients
              </button>
              <button
                type="button"
                className={`computer-browser-tab${activeTab === "handbook" ? " is-active" : ""}`}
                aria-current={activeTab === "handbook" ? "page" : undefined}
                onClick={handleHandbookTab}
              >
                Handbook
              </button>
              <button
                type="button"
                className={`computer-browser-tab${activeTab === "settings" ? " is-active" : ""}`}
                aria-current={activeTab === "settings" ? "page" : undefined}
                onClick={handleSettingsTab}
              >
                Settings
              </button>
            </nav>
            <div className="computer-browser-page">
              <div className={`${PAGE_CLASS} p-4 sm:p-6`}>
                <div className="max-w-4xl mx-auto">
                  <header className="mb-6">
                    <h1 className="text-2xl sm:text-3xl font-bold">
                      Triage Desk - Day {day}
                    </h1>
                  </header>

                  <div className="flex flex-wrap gap-x-6 gap-y-2 mb-6 p-3 bg-game-surface border-2 border-game-ink text-sm">
                    <span>
                      <span className="font-semibold">Time:</span>{" "}
                      {formatTime(timeRemaining)}
                    </span>
                    <span>
                      <span className="font-semibold">Processed:</span>{" "}
                      {processed}
                    </span>
                    <span>
                      <span className="font-semibold">Quota:</span> {processed}{" "}
                      / {quota}
                    </span>
                  </div>

                  <div className="mb-6 p-3 bg-game-surface border-2 border-game-ink">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-semibold">
                        Shift Time Remaining
                      </span>
                      <span className="font-semibold">{shiftProgress}%</span>
                    </div>
                    <ProgressBar
                      size="md"
                      color="pink"
                      borderColor="black"
                      className="w-full"
                      progress={shiftProgress}
                    />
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
                      {!timeUp && (
                        <StampDecision
                          selected={chosenDept}
                          onStamp={handleStamp}
                          disabled={!chosenDept}
                          feedback={feedback}
                        />
                      )}
                    </div>
                  </div>

                  {feedback && !summaryReady && (
                    <div className="mt-6">
                      <GameButton
                        onClick={handleNextPatient}
                        className="w-full sm:w-auto"
                      >
                        Next Patient
                      </GameButton>
                    </div>
                  )}

                  {summaryReady && (
                    <div className="mt-6">
                      <GameButton
                        onClick={handleViewSummary}
                        className="w-full sm:w-auto"
                      >
                        View Shift Summary
                      </GameButton>
                    </div>
                  )}

                  {showHandbook && (
                    <MedicalHandbook
                      day={day}
                      onClose={() => {
                        send(EVENTS.OPEN_DOCUMENTS);
                        setActiveTab("patients");
                      }}
                    />
                  )}

                  <CancelShiftDialog
                    isOpen={cancelConfirmOpen}
                    onCancel={handleConfirmCancel}
                    onContinue={handleContinueShift}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
