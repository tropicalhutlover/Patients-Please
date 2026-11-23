// game-flow finite state machine (FSM)
// any event that is not listed for the current state is illegal and throws

export const STATES = Object.freeze({
  IDLE: "IDLE",
  PATIENT_ARRIVED: "PATIENT_ARRIVED",
  INSPECTING: "INSPECTING",
  REFERENCE_CHECK: "REFERENCE_CHECK",
  DECISION_MADE: "DECISION_MADE",
  DECISION_REVIEW: "DECISION_REVIEW", // handbook open while reading the feedback
  PATIENT_EXIT: "PATIENT_EXIT",
  SHIFT_OVER: "SHIFT_OVER",
});

export const EVENTS = Object.freeze({
  NEXT_PATIENT: "NEXT_PATIENT",
  OPEN_DOCUMENTS: "OPEN_DOCUMENTS",
  OPEN_HANDBOOK: "OPEN_HANDBOOK",
  STAMP: "STAMP",
  RESOLVE: "RESOLVE",
  END_SHIFT: "END_SHIFT",
});

// while a patient is at the desk, the player can look around freely or stamp
const DESK = {
  [EVENTS.OPEN_DOCUMENTS]: STATES.INSPECTING,
  [EVENTS.OPEN_HANDBOOK]: STATES.REFERENCE_CHECK,
  [EVENTS.STAMP]: STATES.DECISION_MADE,
};

export const TRANSITIONS = Object.freeze({
  [STATES.IDLE]: {
    [EVENTS.NEXT_PATIENT]: STATES.PATIENT_ARRIVED,
    [EVENTS.END_SHIFT]: STATES.SHIFT_OVER,
  },
  [STATES.PATIENT_ARRIVED]: DESK,
  [STATES.INSPECTING]: DESK,
  [STATES.REFERENCE_CHECK]: DESK,
  [STATES.DECISION_MADE]: {
    [EVENTS.RESOLVE]: STATES.PATIENT_EXIT,
    [EVENTS.OPEN_HANDBOOK]: STATES.DECISION_REVIEW,
  },
  // the decision is already made: the player may only look things up and go back
  [STATES.DECISION_REVIEW]: {
    [EVENTS.OPEN_DOCUMENTS]: STATES.DECISION_MADE,
  },
  [STATES.PATIENT_EXIT]: {
    [EVENTS.NEXT_PATIENT]: STATES.PATIENT_ARRIVED,
    [EVENTS.END_SHIFT]: STATES.SHIFT_OVER,
  },
  [STATES.SHIFT_OVER]: {},
});

export class InvalidTransitionError extends Error {
  constructor(state, event) {
    super(`Illegal event ${event} in state ${state}`);
    this.name = "InvalidTransitionError";
    this.state = state;
    this.event = event;
  }
}

export class GameStateMachine {
  constructor(start = STATES.IDLE) {
    if (!(start in TRANSITIONS))
      throw new Error(`Unknown start state: ${start}`);
    this.state = start;
    this.history = [start];
  }

  // UI uses this to enable/disable buttons
  can(event) {
    return event in TRANSITIONS[this.state];
  }

  // events that are legal right now
  availableEvents() {
    return Object.keys(TRANSITIONS[this.state]);
  }

  // fire an event, returns the new state, or throws if the event is illegal
  send(event) {
    const next = TRANSITIONS[this.state][event];
    if (next === undefined) throw new InvalidTransitionError(this.state, event);
    this.state = next;
    this.history.push(next);
    return next;
  }

  // true while a patient is at the desk and no decision has been made
  get isAtDesk() {
    return (
      this.state === STATES.PATIENT_ARRIVED ||
      this.state === STATES.INSPECTING ||
      this.state === STATES.REFERENCE_CHECK
    );
  }

  get isFinished() {
    return this.state === STATES.SHIFT_OVER;
  }
}
