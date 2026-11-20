# Feature Specification: Patients Please Triage Specification

**Feature Branch**: `[001-specification-workflow]`

**Created**: 2026-11-20

**Status**: Draft

**Input**: User description: "Apply specification workflow based on the analyzed docs"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Start a new triage day and review daily rules (Priority: P1)

The player opens the game and begins a new shift. At the start of the day, the system presents the daily hospital guidelines and triage rules so the player knows which departments and symptom criteria are active for that day.

**Why this priority**: This is the entry point of every shift and sets the context for all patient decisions. Without it, the player cannot evaluate patients correctly.

**Independent Test**: Can be tested by starting a new day and confirming the daily rules are displayed before any patient arrives.

**Acceptance Scenarios**:

1. **Given** no active shift, **When** the player starts a new day, **Then** the daily triage rules and active departments are displayed.
2. **Given** daily rules are displayed, **When** the player proceeds, **Then** the first patient arrives for inspection.

---

### User Story 2 - Inspect patient documents and symptoms (Priority: P1)

For each incoming patient, the system displays the patient's document file including identification details, reported symptoms, age, and past medical records. The player reviews this information before deciding.

**Why this priority**: Document inspection is the core inspection mechanic of the game; every shift depends on it.

**Independent Test**: Can be tested by triggering a patient arrival and confirming the patient's documents and symptoms are visible and readable.

**Acceptance Scenarios**:

1. **Given** a patient has arrived, **When** the player opens the documents, **Then** the patient ID, age, symptoms, and medical history are shown.
2. **Given** documents are open, **When** the player reviews them, **Then** the player can see all fields needed to make a department decision.

---

### User Story 3 - Cross-reference symptoms in the medical handbook (Priority: P2)

The player opens the interactive medical handbook to look up symptom criteria and standardized ID rules before assigning a patient to a department.

**Why this priority**: The handbook supports correct decision-making but is a reference step, not the core decision itself.

**Independent Test**: Can be tested by opening the handbook and confirming symptom and ID reference content is available.

**Acceptance Scenarios**:

1. **Given** the player is inspecting a patient, **When** the player opens the medical handbook, **Then** symptom criteria and ID format rules are displayed.
2. **Given** the handbook is open, **When** the player looks up a symptom, **Then** the relevant department guidance is shown.

---

### User Story 4 - Assign a patient to a department (Priority: P1)

Based on the inspected documents and handbook reference, the player selects a target department action (such as accept, assign to a department, reject, or quarantine) for the patient.

**Why this priority**: This is the primary player decision that the game evaluates; it is central to the triage loop.

**Independent Test**: Can be tested by presenting a patient and confirming the player can select and submit a department decision.

**Acceptance Scenarios**:

1. **Given** patient documents are reviewed, **When** the player selects a department action, **Then** the decision is recorded for that patient.
2. **Given** a decision is submitted, **When** validation runs, **Then** the patient is routed to the assigned department or flagged accordingly.

---

### User Story 5 - System validates the decision and gives feedback (Priority: P1)

After the player submits a department decision, the system validates the patient ID format using Regex and evaluates the patient data against the current day's DFA rules, then provides feedback on whether the decision was correct.

**Why this priority**: Automata validation is the core game mechanic that distinguishes correct from incorrect triage decisions.

**Independent Test**: Can be tested by submitting a decision for a patient with known symptoms and confirming feedback is provided.

**Acceptance Scenarios**:

1. **Given** a patient with a valid ID and known symptoms, **When** the player submits the correct department, **Then** the system indicates the decision was approved.
2. **Given** a patient with an invalid ID format, **When** the player submits any decision, **Then** the system indicates the ID format is invalid.
3. **Given** a patient whose symptoms match a department rule, **When** the player submits a mismatched department, **Then** the system issues a citation with a mismatch reason.

---

### User Story 6 - Complete a shift and review performance (Priority: P2)

At the end of a shift (timer expired or quota met), the system calculates the player's accuracy percentage and pass/fail status, then displays a shift summary. Progress is saved locally.

**Why this priority**: Shift completion closes the daily loop and lets the player track progress across days.

**Independent Test**: Can be tested by processing enough patients to end a shift and confirming the summary and saved progress appear.

**Acceptance Scenarios**:

1. **Given** the shift quota is met or timer expires, **When** the shift ends, **Then** the accuracy percentage and pass/fail status are shown.
2. **Given** a shift is completed, **When** the player restarts the game, **Then** previously saved progress is restored.

### Edge Cases

- What happens when a patient reports an unprogrammed symptom combination not in the DFA rules?
- How does the system handle a malformed or missing patient ID?
- What occurs when the shift timer reaches zero before the quota is met?
- How does the system behave when browser localStorage is disabled or cleared?
- What happens when the player submits no decision before a patient's time expires?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST present the daily triage rules and active departments at the start of each shift.
- **FR-002**: System MUST display each incoming patient's documents, including ID, age, symptoms, and medical history.
- **FR-003**: System MUST provide an interactive medical handbook with symptom criteria and patient ID format rules.
- **FR-004**: System MUST allow the player to select and submit a department assignment decision for each patient.
- **FR-005**: System MUST validate each patient ID against the required format using Regex.
- **FR-006**: System MUST evaluate each patient's symptoms against the current day's DFA transition rules to determine the correct department.
- **FR-007**: System MUST provide immediate feedback (approved or citation with reason) after each player decision.
- **FR-008**: System MUST calculate shift accuracy as correct decisions divided by total patients processed.
- **FR-009**: System MUST determine pass/fail for a shift based on accuracy threshold and quota.
- **FR-010**: System MUST persist game progress and scores in browser localStorage.
- **FR-011**: System MUST advance to the next day when a shift is passed, and end the game when a shift is failed.
- **FR-012**: System MUST restrict the player to the departments active for the current day (Day 1: inpatient/outpatient; Day 2: adds urgent/referred; Day 3: adds emergency/quarantine).
- **FR-013**: System MUST render all React UI components using the pixel-retroui design system with a pink and white color theme.

### Key Entities *(include if feature involves data)*

- **Patient**: Represents an incoming individual with attributes name, age, patient ID, reported symptoms, and past medical records.
- **Department**: A triage destination such as inpatient, outpatient, urgent, emergency, quarantine, or referred; active set varies by day.
- **Daily Rulebook**: The set of triage rules and active departments for the current day.
- **Shift Record**: The outcome of a shift including patients processed, correct decisions, citations, accuracy percentage, and pass/fail status.
- **Saved Progress**: Persisted game state including current day, score, and completed shifts.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A player can complete a full triage shift by processing all patients for a day.
- **SC-002**: One hundred percent of submitted patient IDs are validated against the required format.
- **SC-003**: The player receives immediate feedback on every department decision.
- **SC-004**: Shift accuracy percentage is calculated and displayed at the end of each shift.
- **SC-005**: Game progress is saved and restorable after the browser is closed and reopened.
- **SC-006**: Only departments active for the current day are available for assignment.
- **SC-007**: All UI components use consistent pixel-retroui styling with a pink and white color palette.

## Assumptions

- The game is single-player only; no multiplayer or real-time coordination is required.
- The application runs as a standalone web app; no backend server is required for the MVP.
- Patient data is fictional; no real medical records or personal health information are used.
- Progress is persisted in browser localStorage; clearing browser data may erase saved progress.
- The application is an educational simulation and is not intended for actual hospital operations or medical diagnosis.
- The DFA rules and Regex patterns are predefined by the development team; the system does not independently diagnose medical conditions.

## Clarifications

### Session 2026-11-20

- Q: What visual design system and color theme should be applied to all React UI components? → A: pixel-retroui design system with a pink and white color theme.
