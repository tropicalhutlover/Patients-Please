// DFA with a dead (trap) state
// formal definition: M = (Q, Σ, δ, q0, F), F is labelled by `outputs`

export class DFA {
  /**
   * @param {object} def
   * @param {string[]} def.states        Q
   * @param {string[]} def.alphabet      Σ
   * @param {Object<string, Object<string,string>>} def.transitions  δ[state][symbol] -> state
   * @param {string} def.start           q0
   * @param {string} def.dead            trap state (must be in Q)
   * @param {Object<string,string>} def.outputs  state - label (the accepting classes)
   * @param {Object<string,string>} [def.notes]  state - human-readable reason
   */
  constructor({
    states,
    alphabet,
    transitions,
    start,
    dead,
    outputs,
    notes = {},
  }) {
    this.states = new Set(states);
    this.alphabet = new Set(alphabet);
    this.transitions = transitions;
    this.start = start;
    this.dead = dead;
    this.outputs = outputs;
    this.notes = notes;
    this.#validate();
  }

  #validate() {
    if (!this.states.has(this.start))
      throw new Error(`Start state "${this.start}" is not in Q`);
    if (!this.states.has(this.dead))
      throw new Error(`Dead state "${this.dead}" is not in Q`);

    for (const state of this.states) {
      if (!(state in this.outputs))
        throw new Error(`State "${state}" has no output label`);
      const row = this.transitions[state];
      if (!row) throw new Error(`State "${state}" has no transition row`);
      for (const symbol of this.alphabet) {
        const target = row[symbol];
        if (target === undefined)
          throw new Error(`Missing transition: δ(${state}, ${symbol})`);
        if (!this.states.has(target))
          throw new Error(
            `δ(${state}, ${symbol}) -> unknown state "${target}"`,
          );
      }
    }
  }

  /** symbols outside Σ fall into the dead state */
  step(state, symbol) {
    if (!this.alphabet.has(symbol)) return this.dead;
    return this.transitions[state][symbol];
  }

  /** read a whole input string (array of symbols) */
  run(input) {
    let state = this.start;
    const trace = [state];
    for (const symbol of input) {
      state = this.step(state, symbol);
      trace.push(state);
    }
    return {
      finalState: state,
      trace,
      output: this.outputs[state],
      reason: this.notes[state] ?? null,
    };
  }

  /** true if the input ends in a state labelled `label` */
  accepts(input, label) {
    return this.run(input).output === label;
  }

  /** all states in the accepting class for `label` */
  acceptingStates(label) {
    return [...this.states].filter((s) => this.outputs[s] === label);
  }
}
