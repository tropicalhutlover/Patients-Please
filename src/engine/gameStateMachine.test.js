import { describe, test, expect } from "vitest";
import {
  GameStateMachine,
  InvalidTransitionError,
  STATES,
  EVENTS,
  TRANSITIONS,
} from "./gameStateMachine.js";

const {
  NEXT_PATIENT,
  OPEN_DOCUMENTS,
  OPEN_HANDBOOK,
  STAMP,
  RESOLVE,
  END_SHIFT,
} = EVENTS;

describe("GameStateMachine: normal flow", () => {
  test("starts in IDLE", () => {
    expect(new GameStateMachine().state).toBe(STATES.IDLE);
  });

  test("one full patient visit", () => {
    const fsm = new GameStateMachine();
    fsm.send(NEXT_PATIENT);
    fsm.send(OPEN_DOCUMENTS);
    fsm.send(OPEN_HANDBOOK);
    fsm.send(OPEN_DOCUMENTS);
    fsm.send(STAMP);
    fsm.send(RESOLVE);
    expect(fsm.state).toBe(STATES.PATIENT_EXIT);
    expect(fsm.history).toEqual([
      STATES.IDLE,
      STATES.PATIENT_ARRIVED,
      STATES.INSPECTING,
      STATES.REFERENCE_CHECK,
      STATES.INSPECTING,
      STATES.DECISION_MADE,
      STATES.PATIENT_EXIT,
    ]);
  });

  test("the player may stamp without opening anything", () => {
    const fsm = new GameStateMachine();
    fsm.send(NEXT_PATIENT);
    expect(fsm.send(STAMP)).toBe(STATES.DECISION_MADE);
  });

  test("opening the same view twice is allowed", () => {
    const fsm = new GameStateMachine();
    fsm.send(NEXT_PATIENT);
    fsm.send(OPEN_DOCUMENTS);
    expect(fsm.send(OPEN_DOCUMENTS)).toBe(STATES.INSPECTING);
  });

  test("the next patient can arrive after the previous one exits", () => {
    const fsm = new GameStateMachine();
    fsm.send(NEXT_PATIENT);
    fsm.send(STAMP);
    fsm.send(RESOLVE);
    expect(fsm.send(NEXT_PATIENT)).toBe(STATES.PATIENT_ARRIVED);
  });

  test("the shift ends only between patients", () => {
    const fsm = new GameStateMachine();
    fsm.send(NEXT_PATIENT);
    fsm.send(STAMP);
    fsm.send(RESOLVE);
    fsm.send(END_SHIFT);
    expect(fsm.state).toBe(STATES.SHIFT_OVER);
    expect(fsm.isFinished).toBe(true);
  });
});

describe("GameStateMachine: illegal moves", () => {
  test("cannot stamp before a patient arrives", () => {
    expect(() => new GameStateMachine().send(STAMP)).toThrow(
      InvalidTransitionError,
    );
  });

  test("can open and close the handbook after the decision is made", () => {
    const fsm = new GameStateMachine();
    fsm.send(NEXT_PATIENT);
    fsm.send(STAMP);
    expect(fsm.send(OPEN_HANDBOOK)).toBe(STATES.DECISION_REVIEW);
    expect(fsm.send(OPEN_DOCUMENTS)).toBe(STATES.DECISION_MADE);
  });

  test("cannot stamp twice for the same patient", () => {
    const fsm = new GameStateMachine();
    fsm.send(NEXT_PATIENT);
    fsm.send(STAMP);
    expect(() => fsm.send(STAMP)).toThrow(InvalidTransitionError);
  });

  test("cannot end the shift while a patient is at the desk", () => {
    const fsm = new GameStateMachine();
    fsm.send(NEXT_PATIENT);
    expect(fsm.can(END_SHIFT)).toBe(false);
    expect(() => fsm.send(END_SHIFT)).toThrow(InvalidTransitionError);
  });

  test("nothing can happen after SHIFT_OVER", () => {
    const fsm = new GameStateMachine();
    fsm.send(END_SHIFT);
    expect(fsm.availableEvents()).toEqual([]);
    expect(() => fsm.send(NEXT_PATIENT)).toThrow(InvalidTransitionError);
  });

  test("a failed event does not change the state or history", () => {
    const fsm = new GameStateMachine();
    expect(() => fsm.send(RESOLVE)).toThrow();
    expect(fsm.state).toBe(STATES.IDLE);
    expect(fsm.history).toEqual([STATES.IDLE]);
  });
});

describe("GameStateMachine: helpers", () => {
  test("can() and availableEvents() reflect the current state", () => {
    const fsm = new GameStateMachine();
    expect(fsm.availableEvents()).toEqual([NEXT_PATIENT, END_SHIFT]);
    fsm.send(NEXT_PATIENT);
    expect(fsm.can(STAMP)).toBe(true);
    expect(fsm.can(RESOLVE)).toBe(false);
  });

  test("isAtDesk is true only before a decision", () => {
    const fsm = new GameStateMachine();
    expect(fsm.isAtDesk).toBe(false);
    fsm.send(NEXT_PATIENT);
    expect(fsm.isAtDesk).toBe(true);
    fsm.send(OPEN_HANDBOOK);
    expect(fsm.isAtDesk).toBe(true);
    fsm.send(STAMP);
    expect(fsm.isAtDesk).toBe(false);
  });
});

describe("Transition table", () => {
  test("every target state exists in the table", () => {
    for (const row of Object.values(TRANSITIONS)) {
      for (const target of Object.values(row)) {
        expect(TRANSITIONS).toHaveProperty(target);
      }
    }
  });

  test("every state except SHIFT_OVER can reach SHIFT_OVER", () => {
    for (const start of Object.keys(TRANSITIONS)) {
      if (start === STATES.SHIFT_OVER) continue;
      const seen = new Set([start]);
      const queue = [start];
      while (queue.length) {
        const s = queue.shift();
        for (const t of Object.values(TRANSITIONS[s])) {
          if (!seen.has(t)) {
            seen.add(t);
            queue.push(t);
          }
        }
      }
      expect(
        seen.has(STATES.SHIFT_OVER),
        `${start} cannot reach SHIFT_OVER`,
      ).toBe(true);
    }
  });
});
