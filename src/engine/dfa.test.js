import { describe, test, expect } from "vitest";
import { DFA } from "./dfa.js";

// does the input contain at least one "a"?
const make = (overrides = {}) =>
  new DFA({
    states: ["NO_A", "HAS_A", "DEAD"],
    alphabet: ["a", "b"],
    transitions: {
      NO_A: { a: "HAS_A", b: "NO_A" },
      HAS_A: { a: "HAS_A", b: "HAS_A" },
      DEAD: { a: "DEAD", b: "DEAD" },
    },
    start: "NO_A",
    dead: "DEAD",
    outputs: { NO_A: "NO", HAS_A: "YES", DEAD: "NO" },
    ...overrides,
  });

describe("DFA", () => {
  test("runs input and records the trace", () => {
    const result = make().run(["b", "a", "b"]);
    expect(result.trace).toEqual(["NO_A", "NO_A", "HAS_A", "HAS_A"]);
    expect(result.output).toBe("YES");
  });

  test("empty input stays in the start state", () => {
    expect(make().run([]).finalState).toBe("NO_A");
  });

  test("symbols outside the alphabet go to the dead state and stay there", () => {
    const result = make().run(["a", "zzz", "a"]);
    expect(result.finalState).toBe("DEAD");
  });

  test("accepts() and acceptingStates()", () => {
    const dfa = make();
    expect(dfa.accepts(["a"], "YES")).toBe(true);
    expect(dfa.accepts(["b"], "YES")).toBe(false);
    expect(dfa.acceptingStates("YES")).toEqual(["HAS_A"]);
  });

  test("rejects a transition table that is not total", () => {
    expect(() =>
      make({
        transitions: {
          NO_A: { a: "HAS_A" }, // missing b
          HAS_A: { a: "HAS_A", b: "HAS_A" },
          DEAD: { a: "DEAD", b: "DEAD" },
        },
      }),
    ).toThrow(/Missing transition/);
  });

  test("rejects a transition into an unknown state", () => {
    expect(() =>
      make({
        transitions: {
          NO_A: { a: "NOWHERE", b: "NO_A" },
          HAS_A: { a: "HAS_A", b: "HAS_A" },
          DEAD: { a: "DEAD", b: "DEAD" },
        },
      }),
    ).toThrow(/unknown state/);
  });

  test("rejects an unknown start state", () => {
    expect(() => make({ start: "NOPE" })).toThrow(/Start state/);
  });
});
