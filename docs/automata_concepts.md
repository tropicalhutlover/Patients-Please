# Deterministic Finite Automata (DFA)

**Core Variables:** `inpatient`, `outpatient`, `urgent`, `emergency`, `quarantine`, `referred`

## Five Tuple Application

**Σ (alphabet)** = {COUGH, FEVER, RASH, CHEST_PAIN, FRACTURE, BURNS, UNCONSCIOUS}. Each symptom is one input symbol.
**Q** = every subset of Σ, plus a DEAD trap state. That is 2⁷ + 1 = 129 states. A state means “the set of symptoms seen so far”.
**q₀** = the empty set (START).
**δ(S, a)** = S ∪ {a}. Any symbol outside Σ goes to DEAD, and DEAD loops to itself.
**F** is split into six classes, one per department. A state belongs to the first department whose rule matches its symptom set, and DEAD belongs to REFERRED.

---

## Number of Days

No. of day cycles.

**Day 1:** inpatient and outpatient choices only
**Day 2:** addd urgent and referred
**Day 3:** add emergency and quarantine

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

- **Department Assignment:** The player determines the appropriate action (Accept or Reject) and selects a target department (e.g., Emergency, Priority Care, General Consultation, Outpatient).

- **Automata Validation (DFA Check):** The system validates the player's decision by executing regex checks on the patient ID and applying DFA state-transition rules against the medical handbook logic.

- **Patient Processing & Queue Shift:** The patient is routed to their assigned department, feedback or citation penalties are issued for any evaluation errors, and the queue advances to the next patient.

- **Shift Completion & Scoring:** The daily shift ends once the timer runs out or the patient quota is cleared, evaluating the player's overall accuracy percentage and compliance score to determine pass/fail status.
