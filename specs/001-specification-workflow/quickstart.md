# Quickstart Validation Guide: Patients Please Triage Feature

**Feature**: Patients Please Triage Specification  
**Date**: 2026-11-20  
**Source**: `specs/001-specification-workflow/spec.md`

This guide documents runnable validation scenarios that prove the feature works end-to-end. It references the data model (`data-model.md`) and UI contract (`contracts/ui-contract.md`) instead of duplicating them.

## Prerequisites

- Node.js installed (for running the dev server and tests)
- A modern web browser (Chrome, Edge, or Firefox)
- Repository dependencies installed: `npm install` at the repository root
- Backend environment copied: `apps/backend/.env.example` → `apps/backend/.env` (per AGENTS.md)

## Setup Commands

From the repository root:

```bash
# Install dependencies
npm install

# Copy backend environment template
Copy-Item apps/backend/.env.example apps/backend/.env  # PowerShell
# or
cp apps/backend/.env.example apps/backend/.env        # Bash/Mac/Linux

# Start the development server
npm run dev
```

The application opens in the default browser at the Vite dev server URL (typically `http://localhost:5173`).

## Test Commands

```bash
# Run all tests
npm test -- --run

# Lint the frontend
npm run lint

# Build for production
npm run build

# Verify catalog content and assets
npm run verify:content

# Verify ignore policy
npm run verify:ignore
```

## Validation Scenarios

### Scenario 1: Complete a full triage shift

**Prerequisites**: Application running in browser; new game started.

**Steps**:
1. From the main menu, select Start Game.
2. Confirm the Daily Rules screen displays the active departments for Day 1 (inpatient and outpatient only).
3. Proceed to the first patient.
4. Open the patient's documents and review ID, age, symptoms, and medical history.
5. Optionally open the Medical Handbook to cross-reference symptoms and ID format.
6. Select a department assignment and submit the decision.
7. Confirm immediate feedback appears (approved or citation with reason).
8. Repeat steps 4–7 for each patient until the shift timer (180 seconds) expires or the quota is met.
9. Confirm the Shift Summary displays accuracy percentage and pass/fail status.

**Expected outcome**: Player can process all patients for a day and receive a shift result. Accuracy is calculated as correct decisions divided by total patients processed.

### Scenario 2: DFA and Regex validation

**Prerequisites**: Application running; patient inspection in progress.

**Steps**:
1. Observe a patient with a valid ID matching `^PAT-[0-9]{4}-[A-Z]{2}$` and known symptoms.
2. Submit the department that matches the DFA rule for those symptoms.
3. Confirm the system indicates the decision was approved.
4. Observe a patient with an invalid ID format (not matching the pattern).
5. Submit any department decision.
6. Confirm the system indicates the ID format is invalid.
7. Observe a patient whose symptoms match a department rule.
8. Submit a mismatched department.
9. Confirm the system issues a citation with a mismatch reason.

**Expected outcome**: 100% of patient IDs are validated against the required format. DFA evaluation correctly determines the correct department for each symptom set.

### Scenario 3: Day progression and department availability

**Prerequisites**: Application running; shift passed.

**Steps**:
1. Complete Day 1 shift with accuracy >= 70% and quota met.
2. Confirm Day 2 begins and active departments now include urgent and referred (in addition to inpatient/outpatient).
3. Complete Day 2 shift.
3. Confirm Day 3 begins and active departments now include emergency and quarantine.
4. Confirm only day-appropriate departments are available for assignment each day.

**Expected outcome**: Department availability follows the 3-day progression (Day 1: inpatient/outpatient; Day 2: adds urgent/referred; Day 3: adds emergency/quarantine).

### Scenario 4: Progress persistence

**Prerequisites**: Application running; at least one shift completed.

**Steps**:
1. Complete a shift and note the current day and score.
2. Close the browser or refresh the page.
3. Reopen the application.
4. Confirm previously saved progress (current day, score, completed shifts) is restored.

**Expected outcome**: Game progress is saved and restorable after browser close/reopen via localStorage.

### Scenario 5: Shift failure and game over

**Prerequisites**: Application running; shift in progress.

**Steps**:
1. Make incorrect decisions such that accuracy falls below 70% or quota is not met.
2. Confirm the Shift Summary shows "FAILED / FIRED" status.
3. Confirm the Game Over screen displays the final score.
4. Confirm restart option is available.

**Expected outcome**: Shift failure ends the game and displays the final score.

## Expected Outcomes Summary

| Criterion | Expected Result |
|---|---|
| Full shift completion | Player processes all patients and receives a shift result |
| ID validation | 100% of patient IDs validated against `^PAT-[0-9]{4}-[A-Z]{2}$` |
| DFA evaluation | Correct department determined from symptom set per day rules |
| Immediate feedback | Approved or citation shown after every decision |
| Day progression | Departments unlock per 3-day schedule |
| Progress persistence | Saved state restores after browser close/reopen |
| Shift failure | Pass/fail determined by accuracy >= 70% and quota |

## References

- Feature specification: `specs/001-specification-workflow/spec.md`
- Data model: `specs/001-specification-workflow/data-model.md`
- UI contract: `specs/001-specification-workflow/contracts/ui-contract.md`
- Research decisions: `specs/001-specification-workflow/research.md`
- Constitution: `.specify/memory/constitution.md`
