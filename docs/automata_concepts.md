# Deterministic Finite Automata (DFA)

**Core Variables:** `inpatient`, `outpatient`, `urgent`, `emergency`, `quarantine`, `referred`

## Five Tuple Application

Each day has its own DFA, built from that day's rulebook (`src/data/rulebooks/dayN.json`) by the same code. For a day with symptom alphabet Σ:

**Σ (alphabet)** = the symptoms in that day's rulebook. Each symptom is one input symbol. The full set across all days is {COUGH, FEVER, SORE_THROAT, CHEST_PAIN, FRACTURE, BURNS, RASH, UNCONSCIOUS}.
**Q** = every subset of Σ, plus a DEAD trap state. That is 2^|Σ| + 1 states. A state means “the set of symptoms seen so far”.
**q₀** = the empty set (START).
**δ(S, a)** = S ∪ {a}. Any symbol outside Σ goes to DEAD, and DEAD loops to itself.
**F** is split into classes, one per department unlocked that day. A state belongs to the first department whose rule matches its symptom set (rules are checked top to bottom), and DEAD belongs to REFERRED.

Because δ only ever adds to a set, the order of symptoms never matters, and repeating a symptom changes nothing.

A malformed patient ID (checked by the regex `^PAT-[0-9]{4}-[A-Z]{2}$`) is treated as a rejected document: from Day 2, once REFERRED is unlocked, the correct answer for such a patient is REFERRED.

---

## Number of Days

No. of day cycles.

| Day | Departments unlocked    | Symptoms in Σ                 | \|Σ\| | States (2^\|Σ\| + 1) |
| --- | ----------------------- | ----------------------------- | ----- | -------------------- |
| 1   | inpatient, outpatient   | COUGH, FEVER, SORE_THROAT     | 3     | 9                    |
| 2   | + urgent, referred      | + CHEST_PAIN, FRACTURE, BURNS | 6     | 65                   |
| 3   | + emergency, quarantine | + RASH, UNCONSCIOUS           | 8     | 257                  |

**Day 1:** inpatient and outpatient choices only
**Day 2:** add urgent and referred
**Day 3:** add emergency and quarantine

Each symptom is introduced on the same day as the department it belongs to, so Day 2 never contradicts Day 1: for any symptom set that Day 1 can read, Day 2 gives the same department. Day 3 keeps this too, with one deliberate, announced exception: a policy change (a respiratory outbreak) sends FEVER + COUGH to QUARANTINE instead of INPATIENT, which changes the answer for 8 of the 64 symptom sets Day 2 can read, all of them containing FEVER and COUGH. Each rulebook lists its announced changes in `policyChanges`, the game shows them to the player as a memo, and the “Monotonic rulebooks” test in `src/engine/rulebook.test.js` fails if any other difference appears.

---

## Applied Automata Concepts in the Game

- **Finite-State Machine (FSM)** – Controls the patient inspection, our assessment, and then an appointment/queue workflow.
- **Deterministic Finite Automaton (DFA)** – Determines whether a patient's submitted information follows specific rules and conditions. (sub-type of SFM)
- **Regular Expressions (Regex)** – Validates patient information like patient IDs, appointment dates, etc.
- **Transition-based decision logic** – Determines what happens when player makes a correct or incorrect decision.

---

**Game features:**

- Patient arrivals with randomly generated profiles
- Patient information inspection:
  1. name
  2. age
  3. ID
  4. symptoms
  5. past medical records
- An interactive medical handbook containing symptoms and condition references
- A waiting queue and patient status tracker
- Daily performance report.

---

## Gameplay Sequence

- **Patient Arrival:** The patient approaches the intake desk, initializing the inspection sequence.

- **Information Inspection:** The player receives the patient's document file, including their personal details (Name, Age, Sex, Patient ID), reported symptoms, and medical history.

- **Handbook Reference:** The player opens the interactive Medical Handbook to cross-reference patient symptoms, valid diagnostic criteria, and standardized ID rules.

- **Department Assignment:** The player determines the appropriate action (Accept or Reject) and selects a target department (e.g., Inpatient, Outpatient, Urgent, Emergency, Quarantine and Referred).

- **Automata Validation (DFA Check):** The system validates the player's decision by executing regex checks on the patient ID and applying DFA state-transition rules against the medical handbook logic.

- **Patient Processing & Queue Shift:** The patient is routed to their assigned department, feedback or citation penalties are issued for any evaluation errors, and the queue advances to the next patient.

- **Shift Completion & Scoring:** The daily shift ends once the timer runs out or the patient quota is cleared, evaluating the player's overall accuracy percentage and compliance score to determine pass/fail status.
