# Tasks: Patients Please Triage Feature

**Input**: Design documents from `/specs/001-specification-workflow/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/, quickstart.md

**Tests**: Tests are OPTIONAL - only include them if explicitly requested in the feature specification. The feature specification does not explicitly request TDD or test tasks, so no test tasks are included.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `backend/src/`, `frontend/src/` (this project uses `apps/frontend/`)
- Paths shown assume the web app structure defined in plan.md

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create project structure per implementation plan (src/ at root with components, lib, pages, services)
- [x] T002 Configure Vite and Tailwind CSS for React frontend (vite.config.js, index.html, index.css)
- [x] T003 [P] Set up ESLint configuration per AGENTS.md (eslint.config.js)
- [x] T004 [P] Create application entry point (src/main.jsx, src/App.jsx)

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T005 Create lib/rulebook.js with 3-day department progression (Day 1: inpatient/outpatient; Day 2: adds urgent/referred; Day 3: adds emergency/quarantine) (src/engine/rulebook.js)
- [x] T006 Create lib/patient.js with Patient entity fields and profile generation (src/engine/patientGenerator.js)
- [x] T007 [P] Create lib/regex-validator.js with patient ID pattern `^PAT-[0-9]{4}-[A-Z]{2}$` (src/engine/regex.js)
- [x] T008 Create lib/dfa-engine.js with DFA automaton (Σ=7 symptoms, Q=129 states, q₀=∅, δ, F six classes, DEAD trap state) (src/engine/dfa.js)
- [x] T009 Create lib/storage.js with localStorage persistence for Saved Progress entity (src/lib/storage.js)

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - Start a new triage day and review daily rules (Priority: P1) 🎯 MVP

**Goal**: Player starts a shift and the system displays daily triage rules and active departments before any patient arrives.

**Independent Test**: Start a new day and confirm daily triage rules and active departments are displayed before the first patient arrives.

### Implementation for User Story 1

- [x] T010 [P] [US1] Create DailyRules page component (src/pages/DailyRules.jsx)
- [x] T011 [P] [US1] Create DailyRulesView component (src/components/DailyRulesView.jsx)
- [x] T012 [US1] Implement daily rules service that loads active departments per day (src/services/dailyRulesService.js) (depends on T005)
- [x] T013 [US1] Wire DailyRules to main app navigation in App.jsx (src/App.jsx) (depends on T004, T010)

**Checkpoint**: User Story 1 is fully functional and testable independently

---

## Phase 4: User Story 2 - Inspect patient documents and symptoms (Priority: P1)

**Goal**: For each incoming patient, the system displays the patient's document file including ID, age, symptoms, and medical history.

**Independent Test**: Trigger a patient arrival and confirm patient ID, age, symptoms, and medical history are visible and readable.

### Implementation for User Story 2

- [x] T014 [P] [US2] Create PatientDocument component (src/components/PatientDocument.jsx)
- [x] T015 [P] [US2] Create PatientInspection page (src/pages/PatientInspection.jsx)
- [x] T016 [US2] Implement patient document display logic showing ID, age, symptoms, and history (src/pages/PatientInspection.jsx) (depends on T006, T014)
- [x] T017 [US2] Wire patient inspection to rulebook for current day patient data (src/pages/PatientInspection.jsx) (depends on T005, T015)

**Checkpoint**: User Story 2 is fully functional and testable independently

---

## Phase 5: User Story 4 - Assign a patient to a department (Priority: P1)

**Goal**: Player selects a target department action for each patient, restricted to departments active for the current day.

**Independent Test**: Present a patient and confirm the player can select and submit a department decision.

### Implementation for User Story 4

- [x] T018 [P] [US4] Create DepartmentSelector component (src/components/DepartmentSelector.jsx)
- [x] T019 [P] [US4] Create StampDecision component (src/components/StampDecision.jsx)
- [x] T020 [US4] Implement department assignment logic restricted to active departments per day (src/components/DepartmentSelector.jsx) (depends on T005, T015)
- [x] T021 [US4] Wire department selection to patient inspection flow (src/pages/PatientInspection.jsx) (depends on T018, T019, T015)

**Checkpoint**: User Story 4 is fully functional and testable independently

---

## Phase 6: User Story 5 - System validates the decision and gives feedback (Priority: P1)

**Goal**: System validates patient ID format via Regex and evaluates symptoms via DFA, then provides approved/citation feedback with mismatch reason.

**Independent Test**: Submit a decision for a patient with known symptoms and confirm feedback (approved or citation with reason) is provided.

### Implementation for User Story 5

- [x] T022 [P] [US5] Create ValidationFeedback component (src/components/ValidationFeedback.jsx)
- [x] T023 [US5] Implement DFA validation integration calling dfa-engine.js (src/services/validationService.js) (depends on T008, T020)
- [x] T024 [US5] Implement Regex ID validation integration calling regex-validator.js (src/services/validationService.js) (depends on T007, T023)
- [x] T025 [US5] Implement approved/citation feedback with mismatch reason (src/components/ValidationFeedback.jsx) (depends on T022, T023, T024)
- [x] T026 [US5] Wire validation result to patient routing and feedback display (src/pages/PatientInspection.jsx) (depends on T025, T015)

**Checkpoint**: User Story 5 is fully functional and testable independently

---

## Phase 7: User Story 3 - Cross-reference symptoms in the medical handbook (Priority: P2)

**Goal**: Player opens the interactive medical handbook to look up symptom criteria and patient ID format rules.

**Independent Test**: Open the handbook during patient inspection and confirm symptom criteria and ID format rules are displayed.

### Implementation for User Story 3

- [x] T027 [P] [US3] Create MedicalHandbook component (src/components/MedicalHandbook.jsx)
- [x] T028 [P] [US3] Create HandbookPage (src/pages/HandbookPage.jsx)
- [x] T029 [US3] Implement symptom criteria and ID format reference content (src/components/MedicalHandbook.jsx) (depends on T007, T008)
- [x] T030 [US3] Wire handbook open/close from patient inspection page (src/pages/PatientInspection.jsx) (depends on T015, T027)

**Checkpoint**: User Story 3 is fully functional and testable independently

---

## Phase 8: User Story 6 - Complete a shift and review performance (Priority: P2)

**Goal**: At shift end (timer expired or quota met), system calculates accuracy percentage and pass/fail status, displays shift summary, and saves progress locally.

**Independent Test**: Process enough patients to end a shift and confirm accuracy percentage, pass/fail status, and saved progress appear.

### Implementation for User Story 6

- [x] T031 [P] [US6] Create ShiftSummary component (src/components/ShiftSummary.jsx)
- [x] T032 [P] [US6] Create GameOver page (src/pages/GameOver.jsx)
- [x] T033 [US6] Implement shift timer (180 seconds) and quota tracking in services (src/services/shiftService.js) (depends on T026)
- [x] T034 [US6] Implement shift accuracy calculation and pass/fail logic (>=70% AND quota met) (src/services/shiftService.js) (depends on T026)
- [x] T035 [US6] Implement localStorage save/load for Saved Progress entity (src/lib/storage.js) (depends on T009, T034)
- [x] T036 [US6] Wire shift end to day progression or game over (src/services/shiftService.js) (depends on T035, T031, T032)

**Checkpoint**: User Story 6 is fully functional and testable independently

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T037 [P] Add PixiJS canvas rendering for patient animations and desk effects (src/components/)
- [x] T038 [P] Apply Tailwind CSS styling across all components per design tokens (src/lib/index.css)
- [x] T039 Run quickstart.md validation scenarios end-to-end
- [x] T040 Code cleanup and refactoring across all components
- [ ] T041 [P] Update documentation in docs/

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-8)**: All depend on Foundational phase completion
  - User stories can proceed in parallel after Foundational (if staffed)
  - Or sequentially in priority order: US1 (P1) → US2 (P1) → US4 (P1) → US5 (P1) → US3 (P2) → US6 (P2)
- **Polish (Phase 9)**: Depends on all user stories being complete

### User Story Dependencies

- **US1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **US2 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories (uses mock patient data initially)
- **US4 (P1)**: Can start after Foundational (Phase 2) - Depends on US2 patient data for end-to-end flow but independently testable with mock data
- **US5 (P1)**: Can start after Foundational (Phase 2) - Depends on US4 department assignment for end-to-end flow but independently testable with mock decisions
- **US3 (P2)**: Can start after Foundational (Phase 2) - No dependencies on other stories (reference tool)
- **US6 (P2)**: Depends on US5 validation results for end-to-end shift evaluation but independently testable with mock decisions

### Within Each User Story

- Models/libraries before components/services
- Components before page wiring
- Core implementation before integration with other stories
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel (T003, T004)
- All Foundational tasks marked [P] can run in parallel (T007)
- Once Foundational completes, all user stories can start in parallel (if team capacity allows)
- All [P] tasks within a user story can run in parallel (e.g., T010 & T011 for US1, T014 & T015 for US2, T018 & T019 for US4, T022 for US5, T027 & T028 for US3, T031 & T032 for US6)
- Different user stories can be worked on in parallel by different team members

---

## Parallel Example: User Story 1

```bash
# Launch page and component creation together:
Task: "Create DailyRules page component (src/pages/DailyRules.jsx)"
Task: "Create DailyRulesView component (src/components/DailyRulesView.jsx)"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
3. Add User Story 2 → Test independently → Deploy/Demo
4. Add User Story 4 → Test independently → Deploy/Demo
5. Add User Story 5 → Test independently → Deploy/Demo
6. Add User Story 3 → Test independently → Deploy/Demo
7. Add User Story 6 → Test independently → Deploy/Demo
8. Complete Phase 9: Polish
9. Each story adds value without breaking previous stories

### Parallel Team Strategy

With 4 developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (Daily Rules)
   - Developer B: User Story 2 (Patient Inspection)
   - Developer C: User Story 4 (Department Assignment) + User Story 5 (Validation)
   - Developer D: User Story 3 (Medical Handbook) + User Story 6 (Shift Completion)
3. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies on incomplete tasks
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
- `apps/backend/` remains a blank placeholder (frontend-only per Constitution Principle I) - no backend tasks generated
- Tests are not included as the feature specification does not explicitly request TDD or test tasks
