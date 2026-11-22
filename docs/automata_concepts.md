# Deterministic Finite Automata (DFA)

**Core Variables:** `inpatient`, `outpatient`, `urgent`, `emergency`, `quarantine`, `referred`

## Five Tuple Application

Each day has its own DFA, built from that day's rulebook (`src/data/rulebooks/dayN.json`) by the same code. For a day with symptom alphabet Σ:

**Σ (alphabet)** = the symptoms in that day's rulebook. Each symptom is one input symbol. The full set across all days is {COUGH, FEVER, SORE_THROAT, CHEST_PAIN, FRACTURE, BURNS, RASH, UNCONSCIOUS, HEADACHE, VOMITING, BREATHLESSNESS}.
**Q** = every subset of Σ, plus a DEAD trap state. That is 2^|Σ| + 1 states. A state means “the set of symptoms seen so far”.
**q₀** = the empty set (START).
**δ(S, a)** = S ∪ {a}. Any symbol outside Σ goes to DEAD, and DEAD loops to itself.
**F** is split into classes, one per department unlocked that day. A state belongs to the first department whose rule matches its symptom set (rules are checked top to bottom), and DEAD belongs to REFERRED.

Because δ only ever adds to a set, the order of symptoms never matters, and repeating a symptom changes nothing.

A malformed patient ID (checked by the regex `^PAT-[0-9]{4}-[A-Z]{2}$`) is treated as a rejected document: from Day 2, once REFERRED is unlocked, the correct answer for such a patient is REFERRED.

---

## Number of Days

Five day cycles. Each day has a quota of patients to process, and a shift passes with at least 70% correct answers (3 of 4, 4 of 5, 5 of 7).

| Day | Patients | Departments unlocked    | Symptoms in Σ                        | \|Σ\| | States (2^\|Σ\| + 1) | Policy changes in effect      |
| --- | -------- | ----------------------- | ------------------------------------ | ----- | -------------------- | ----------------------------- |
| 1   | 4        | inpatient, outpatient   | COUGH, FEVER, SORE_THROAT            | 3     | 9                    | none                          |
| 2   | 5        | + urgent, referred      | + CHEST_PAIN, FRACTURE, BURNS        | 6     | 65                   | 1                             |
| 3   | 5        | + emergency, quarantine | + RASH, UNCONSCIOUS                  | 8     | 257                  | 2                             |
| 4   | 7        | (same six)              | + HEADACHE, VOMITING, BREATHLESSNESS | 11    | 2049                 | 2 (kept from Days 2 and 3)    |
| 5   | 7        | (same six)              | (same as Day 4)                      | 11    | 2049                 | 3 new; the 2 older ones ended |

**Day 1:** inpatient and outpatient choices only. Four scripted patients in random order: fever + cough, sore throat + fever, one single symptom, and one combination that is not in the rulebook.
**Day 2:** add urgent and referred, and invalid patient IDs begin. First policy change: FEVER + COUGH goes to urgent instead of inpatient.
**Day 3:** add emergency and quarantine. The Day 2 change stays, and CHEST_PAIN + COUGH now goes to quarantine instead of inpatient.
**Day 4:** new symptoms and new combinations, including 3-symptom combinations. Both policies stay.
**Day 5:** both older policies end (FEVER + COUGH and CHEST_PAIN + COUGH go back to inpatient). Three new changes: BREATHLESSNESS + FEVER + COUGH → emergency, VOMITING + FEVER → quarantine, FRACTURE → inpatient.

Each symptom is introduced on the same day as the department it belongs to. Apart from announced policy changes, a later day never contradicts an earlier one: for every symptom set Day N can read, Day N+1 gives the same department. A policy change is listed in the rulebook's `policyChanges`, shown to the player as a memo, and tested by a guaranteed patient in every shift; a policy that ends is listed in `policyLifted`. Between consecutive days the number of symptom sets whose department changes is 2 (Day 1 to 2), 4 (Day 2 to 3), 0 (Day 3 to 4) and 170 (Day 4 to 5). The “Monotonic rulebooks” test in `src/engine/rulebook.test.js` fails if any difference is not explained by a policy.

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
