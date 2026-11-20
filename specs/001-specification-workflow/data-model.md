# Data Model: Patients Please Triage Feature

**Feature**: Patients Please Triage Specification  
**Date**: 2026-11-20  
**Source**: `specs/001-specification-workflow/spec.md`

## Entities

### Patient

Represents an incoming individual awaiting triage.

| Field | Type | Description | Validation Rule |
|---|---|---|---|
| name | string | Patient's full name | Required, non-empty |
| age | number | Patient's age in years | Required, positive integer |
| patientId | string | Unique patient identifier | Required, matches `^PAT-[0-9]{4}-[A-Z]{2}$` |
| symptoms | string[] | Reported symptoms from Σ = {COUGH, FEVER, RASH, CHEST_PAIN, FRACTURE, BURNS, UNCONSCIOUS} | Required, non-empty, each value must be in Σ |
| medicalHistory | string | Past medical records summary | Required, non-empty |

**Relationships**:
- A Patient is evaluated against one Daily Rulebook per shift.
- A Patient produces one Shift Record decision (accepted/rejected/quarantined/referred) per encounter.

### Department

A triage destination for patient assignment.

| Field | Type | Description |
|---|---|---|
| id | string | Department identifier: inpatient, outpatient, urgent, emergency, quarantine, referred |
| name | string | Human-readable department name |
| activeDays | number[] | Days on which this department is available (1, 2, 3) |
| symptomRules | object | DFA rule mapping symptom sets to this department |

**Relationships**:
- A Department is active on specific days per the 3-day progression (Day 1: inpatient/outpatient; Day 2: adds urgent/referred; Day 3: adds emergency/quarantine).
- A Patient is assigned to one Department per decision.

### Daily Rulebook

The set of triage rules and active departments for the current day.

| Field | Type | Description |
|---|---|---|
| dayNumber | number | Current day (1, 2, or 3) |
| activeDepartments | Department[] | Departments available this day |
| dfaRules | object | DFA transition and final state mappings per @docs/automata_concepts.md |
| regexPatterns | object | Regex patterns for patient ID and document validation |

**Relationships**:
- One Daily Rulebook is active per shift.
- The rulebook determines which Departments a Patient can be assigned to.

### Shift Record

The outcome of a single shift.

| Field | Type | Description |
|---|---|---|
| dayNumber | number | Day the shift occurred |
| patientsProcessed | number | Total patients seen |
| correctDecisions | number | Decisions matching DFA/Rx validation |
| citations | number | Incorrect or invalid decisions |
| accuracyPercentage | number | (correctDecisions / patientsProcessed) * 100 |
| quotaMet | boolean | Whether patientsProcessed >= minQuotaPerShift |
| passed | boolean | accuracyPercentage >= 70 AND quotaMet |

**Relationships**:
- A Shift Record belongs to one day.
- Multiple patient decisions contribute to one Shift Record.

### Saved Progress

Persisted game state in browser localStorage.

| Field | Type | Description |
|---|---|---|
| currentDay | number | Last completed day + 1 (or 1 if starting) |
| totalScore | number | Cumulative score across completed shifts |
| completedShifts | ShiftRecord[] | History of shift outcomes |
| isEmployed | boolean | Whether the player is still employed |

**Relationships**:
- Saved Progress is loaded on game start and saved after each shift.

## State Transitions

- **START** → Patient arrives → documents inspected → handbook referenced (optional) → department decision submitted → DFA/Rx validation → feedback (approved/citation) → patient exits → next patient OR shift end.
- Shift end: quota met or timer expired → accuracy calculated → pass/fail → advance day OR game over.

## Validation Rules

- Patient ID must match `^PAT-[0-9]{4}-[A-Z]{2}$`.
- Every reported symptom must be in Σ = {COUGH, FEVER, RASH, CHEST_PAIN, FRACTURE, BURNS, UNCONSCIOUS}.
- A department assignment is valid only if the department is active for the current day.
- DFA evaluation: state starts as empty set; each symptom adds to the set; any symbol outside Σ transitions to DEAD trap state; DEAD loops to itself and belongs to referred class.
- Shift passes if accuracy >= 70% AND quota met; otherwise player is fired and game ends.
