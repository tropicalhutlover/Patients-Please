# Tasks: Game Flow

**Input**: Design documents from `/specs/002-game-flow/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Tests are OPTIONAL and were not requested in the feature specification, so no test tasks are generated. Validation is covered by `specs/002-game-flow/quickstart.md` and the existing Vitest suite.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/` at the repository root
- The repository places the Vite app at the root (`src/`, `index.html`, `vite.config.js`); do not move it to `apps/frontend`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Establish the shared visual primitives and theme tokens used by every screen.

- [X] T001 [P] Create `src/lib/theme.js` with the four palette constants and shared class strings for background, surface, accent, and ink.
- [X] T002 [P] Update `src/index.css` with Tailwind 4 `@theme` tokens for `game-bg`, `game-surface`, `game-accent`, and `game-ink`; import `pixel-retroui/dist/fonts.css`; keep the existing `pixel-retroui/dist/index.css` import.
- [X] T003 [P] Create `src/components/ui/GameButton.jsx` wrapping the pixel-retroui `Button` with the theme colors, hover, and focus-visible states.
- [X] T004 [P] Create `src/components/ui/GamePanel.jsx` wrapping the pixel-retroui `Card` with the theme colors and border.
- [X] T005 [P] Create `src/components/ui/GameDialog.jsx` wrapping the pixel-retroui `Popup` with the theme colors, overlay, and close action.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Pure flow helpers and service fixes that all user stories rely on.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T006 [P] Create `src/services/gameFlowService.js` with `canResume`, `isFinalDay`, and `getEndGameOutcome` helpers that use `MAX_DAYS` from `src/data/rulebooks/index.js`.
- [X] T007 [P] Update `src/services/shiftService.js` `saveShiftResult` to advance `progress.currentDay` only when the shift is passed, so a failed shift does not point at the next day.
- [X] T008 [P] Update `src/App.jsx` `handleShiftComplete` to use the progress returned by `shiftService.saveShiftResult` instead of the `save` helper, which currently returns undefined.

**Checkpoint**: Foundation ready - user story implementation can begin in parallel.

---

## Phase 3: User Story 1 - Enter the game from the Main Menu (Priority: P1) 🎯 MVP

**Goal**: A player can launch the game, see a centered Main Menu, and enter the Emergency Room through the day's rules.

**Independent Test**: Launch the app, confirm the Main Menu shows the title, Play, and About centered; select Play; confirm the day's rules appear; select Proceed; confirm the Emergency Room is reached.

### Implementation for User Story 1

- [X] T009 [P] [US1] Create `src/pages/MainMenu.jsx` with the game title, Play action, and About action centered on the screen using `GamePanel` and `GameButton`.
- [X] T010 [P] [US1] Create `src/pages/EmergencyRoom.jsx` as a minimal themed shell that shows the current day and a placeholder, so the page flow can be tested end-to-end.
- [X] T011 [P] [US1] Update `src/components/DailyRulesView.jsx` to use `GamePanel` and `GameButton`, show the day's active departments from `dailyRulesService`, and expose the Proceed action.
- [X] T012 [US1] Simplify `src/pages/DailyRules.jsx` to render `DailyRulesView` and call `onProceed`; remove the internal placeholder view.
- [X] T013 [US1] Update `src/App.jsx` to add `MAIN_MENU`, `DAILY_RULES`, and `EMERGENCY_ROOM` views, start on `MAIN_MENU`, route Play to `DAILY_RULES` when `gameFlowService.canResume(progress)` is true and to `GAME_OVER` otherwise, and wire `DailyRules` `onProceed` to set `EMERGENCY_ROOM`.

**Checkpoint**: User Story 1 is independently testable: menu -> day rules -> Emergency Room shell.

---

## Phase 4: User Story 2 - Work a shift in the Emergency Room (Priority: P1)

**Goal**: The Emergency Room becomes the playable triage page with patient documents, decisions, feedback, handbook access, and real shift stats.

**Independent Test**: Enter the Emergency Room, confirm a patient document and decision controls are visible, submit a decision, confirm feedback and updated shift stats, and confirm a new distinct patient appears.

### Implementation for User Story 2

- [X] T014 [US2] Move the patient inspection UI from `src/pages/PatientInspection.jsx` into `src/pages/EmergencyRoom.jsx`, then remove `src/pages/PatientInspection.jsx`.
- [X] T015 [P] [US2] Update `src/components/PatientDocument.jsx` to show a safe medical-history fallback such as "No known medical history" when `patient.medicalHistory` is absent, and use theme surfaces.
- [X] T016 [P] [US2] Update `src/components/DepartmentSelector.jsx` to show the selected department with the accent color, source departments from `src/services/dailyRulesService.js`, and use theme surfaces/actions.
- [X] T017 [P] [US2] Update `src/components/StampDecision.jsx` to fix the selected label, use theme surfaces/actions, and disable correctly when no department is selected.
- [X] T018 [P] [US2] Update `src/components/ValidationFeedback.jsx` to use theme surfaces and show approved/citation feedback with a text label and a readable semantic accent.
- [X] T019 [P] [US2] Update `src/components/MedicalHandbook.jsx` to source active departments from `src/services/dailyRulesService.js`, use theme surfaces, and close on Escape.
- [X] T020 [US2] Update `src/pages/EmergencyRoom.jsx` to generate a distinct patient per arrival using a lazy initial state and a changing seed such as `day${day}-patient-${index}`.
- [X] T021 [US2] Update `src/pages/EmergencyRoom.jsx` and `src/App.jsx` to pass the existing `shiftService` instance into the Emergency Room, start the 180-second timer on mount, stop it on unmount, record each decision, show day/time/quota/processed stats, and show the shift-complete action when the quota is met or the timer expires.

**Checkpoint**: User Story 2 is independently testable: a full patient visit with decision, feedback, and recorded shift stats.

---

## Phase 5: User Story 3 - Learn about the game from the Main Menu (Priority: P2)

**Goal**: The player can open About from the Main Menu, read the game description and disclaimer, and return without losing progress.

**Independent Test**: Open About from the Main Menu, confirm the description, instructions, and disclaimer, close it with the close action and Escape, and confirm the Main Menu and saved progress are unchanged.

### Implementation for User Story 3

- [X] T022 [P] [US3] Create `src/components/AboutDialog.jsx` using `GameDialog` with the game description, objective, how-to-play guidance, and educational disclaimer.
- [X] T023 [US3] Update `src/pages/MainMenu.jsx` to own the About open state, open the dialog on About, and close it with the close action or Escape without changing progress.

**Checkpoint**: User Story 3 is independently testable: About opens and closes without affecting the menu or progress.

---

## Phase 6: User Story 4 - See a consistent visual theme (Priority: P2)

**Goal**: Every screen introduced by US1-US3 uses the four-color palette, stays readable at mobile/tablet/desktop widths, and exposes visible focus states.

**Independent Test**: Visit the Main Menu, About, Daily Rules, Emergency Room, and Medical Handbook at 360 px, 768 px, and 1280 px; confirm the palette, centering, focus states, and no horizontal scrolling.

### Implementation for User Story 4

- [X] T024 [US4] Audit and replace remaining legacy dark-theme classes in `src/pages/MainMenu.jsx`, `src/pages/DailyRules.jsx`, `src/pages/EmergencyRoom.jsx`, `src/components/AboutDialog.jsx`, and `src/components/MedicalHandbook.jsx` with the theme tokens and `GameButton`/`GamePanel`/`GameDialog` primitives.
- [X] T025 [P] [US4] Add a visible keyboard focus style to `src/components/ui/GameButton.jsx` and confirm all primary actions are semantic buttons.
- [X] T026 [P] [US4] Add `role="dialog"`, `aria-modal="true"`, and an accessible name to `src/components/ui/GameDialog.jsx` and `src/components/AboutDialog.jsx`.
- [X] T027 [US4] Apply mobile-first responsive layout classes to `src/pages/MainMenu.jsx`, `src/pages/EmergencyRoom.jsx`, and `src/components/MedicalHandbook.jsx`; confirm no horizontal overflow at 360 px, 768 px, and 1280 px.

**Checkpoint**: User Story 4 is independently testable: the theme, responsiveness, and keyboard focus are consistent across the screens introduced by US1-US3.

---

## Phase 7: User Story 5 - Move through the complete game flow (Priority: P2)

**Goal**: The pages connect into a complete loop: Main Menu -> day rules -> Emergency Room -> shift summary -> next day, final result, or end game -> restart to Main Menu.

**Independent Test**: Start a game, complete a shift, confirm the summary shows the completed day, follow the next-day and failure paths, confirm the final-day completion result, and confirm restart returns to the Main Menu with reset progress.

### Implementation for User Story 5

- [X] T028 [US5] Update `src/App.jsx` to track `lastShift` as `{ day, stats }`, store it in `handleShiftComplete`, and pass it to `ShiftSummary` instead of `progress.currentDay`.
- [X] T029 [US5] Update `src/App.jsx` `handleShiftComplete` to use the progress returned by `shiftService.saveShiftResult`, store `lastShift`, and route every completed shift to `SHIFT_SUMMARY`.
- [X] T030 [US5] Update `src/App.jsx` `handlePlay` to use `gameFlowService.canResume` and `gameFlowService.getEndGameOutcome`; route fired or completed saves to `GAME_OVER` with the saved outcome.
- [X] T031 [US5] Update `src/components/ShiftSummary.jsx` using `GamePanel` and `GameButton` to show `lastShift.day`, the completed shift stats, and the correct primary action: Next Day for a non-final pass, Final Result for a final-day pass, and Game Over for a failure.
- [X] T032 [US5] Update `src/pages/GameOver.jsx` using `GamePanel` and `GameButton` to accept a `completed` flag and render the completion or fired outcome with the final score and a Restart action.
- [X] T033 [US5] Update `src/App.jsx` `handleRestart` to reset progress to a fresh copy of `DEFAULT_PROGRESS`, reset `shiftService`, clear `lastShift`, and return to `MAIN_MENU`.
- [X] T034 [US5] Update `src/pages/EmergencyRoom.jsx` to call `onShiftComplete` exactly once per shift using a local `shiftEnded` guard.

**Checkpoint**: User Story 5 is independently testable: the full page loop has no dead ends and preserves progress correctly.

---

## Phase 7A: Cancel Game Extension - FR-018 (US2 + US5)

**Goal**: The player can cancel a shift mid-game from the Emergency Room via a cancel-or-continue confirmation, with the shift timer paused while the confirmation is open and saved progress untouched on cancel.

**Independent Test**: During a shift, select Cancel Game; confirm the dialog asks to cancel or continue and the timer freezes; Continue (or Escape) resumes the shift and timer; confirming cancel returns to the Main Menu with progress intact and Play restarting the same day.

**Source**: `spec.md` FR-018 and Clarifications Session 2026-11-20; `plan.md`, `research.md`, `data-model.md`, `contracts/ui-contract.md`.

- [X] T040 [P] [US2] Create `src/components/CancelShiftDialog.jsx` using `GameDialog` with the prompt "Cancel the game or continue?" and two explicit semantic buttons: a confirm action labeled Cancel Game (accent) and a Continue action (surface); Escape closes the dialog as the non-destructive choice per `GameDialog` behavior.
- [X] T041 [P] [US5] Add `resumeTimer(onTick, onTimeUp)` to `src/services/shiftService.js` that starts a 1-second interval from the current `timeRemaining` without resetting it to 180, mirroring `startTimer`'s cleanup-return semantics.
- [X] T042 [US2] Update `src/pages/EmergencyRoom.jsx` to add a Cancel Game button to the header and a `cancelConfirmOpen` state: opening the dialog calls `shiftService.stopTimer()`, Continue/Escape resumes via `shiftService.resumeTimer(...)`, and confirming cancel calls `onCancelShift()` instead of `onShiftComplete`.
- [X] T043 [US5] Update `src/App.jsx` with a `handleCancelShift` callback that stops the shift timer, leaves `progress` untouched, and sets `view` to `VIEWS.MAIN_MENU`; pass it to `EmergencyRoom` as `onCancelShift`.
- [X] T044 [US2] Apply palette, focus, and mobile-first responsive classes to `src/components/CancelShiftDialog.jsx` so both choices are readable and reachable at 360 px, 768 px, and 1280 px (depends on T040, same file).
- [X] T045 [US5] Verify in `src/pages/EmergencyRoom.jsx` and `src/App.jsx` that the cancel path never calls `onShiftComplete`, `shiftService.recordDecision`, or `shiftService.saveShiftResult`, so saved progress is unchanged before and after a cancel.
- [X] T046 [US5] Run `npm test -- --run`, `npm run lint`, and `npm run build`, then walk scenario 13 in `specs/002-game-flow/quickstart.md` end-to-end; fix any regressions in `src/`.

**Checkpoint**: Cancel Game is independently testable: pause, resume, and soft-exit paths all preserve progress.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Final consistency, cleanup, and validation.

- [X] T035 [P] Update `index.html` to set the document title to "Patients Please!" so the browser tab matches the Main Menu title.
- [X] T036 [P] Remove the unused `src/App.css` file and any dead imports after confirming they are not referenced by `src/main.jsx` or `src/App.jsx`.
- [X] T037 Run `npm test -- --run`, `npm run lint`, and `npm run build` from the repository root; fix any regressions in `src/`.
- [ ] T038 Run every scenario in `specs/002-game-flow/quickstart.md` end-to-end at 360 px, 768 px, and 1280 px. -- automated smoke (14 assertions), dev-server boot, and static responsive review passed; interactive visual pass at 360/768/1280 px remains manual
- [X] T039 Review `specs/002-game-flow/contracts/ui-contract.md` against the implemented screens and record any deviations in `specs/002-game-flow/plan.md`.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Story 1 (P1)**: Depends on Foundational
- **User Story 2 (P1)**: Depends on User Story 1 (needs the Emergency Room shell) and Foundational
- **User Story 3 (P2)**: Depends on User Story 1 (needs the Main Menu)
- **User Story 4 (P2)**: Depends on User Stories 1, 2, and 3 (needs the primary screens)
- **User Story 5 (P2)**: Depends on User Stories 1 and 2 (needs the Main Menu and Emergency Room)
- **Cancel Game (Phase 7A)**: Depends on User Stories 1, 2, and 5; runs after T034, before final validation
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational - no dependencies on other stories
- **User Story 2 (P1)**: Depends on User Story 1 for the Emergency Room shell; otherwise independent
- **User Story 3 (P2)**: Depends on User Story 1 for the Main Menu
- **User Story 4 (P2)**: Depends on User Stories 1-3; themes the screens they introduced
- **User Story 5 (P2)**: Depends on User Stories 1 and 2; completes the loop
- **Cancel Game (Phase 7A, FR-018)**: Depends on User Stories 1, 2, and 5 (Main Menu, Emergency Room, and App flow must exist); tasks T040-T046 run after T034

### Within Each User Story

- Create or move pages before wiring `src/App.jsx`
- Update components before wiring them into pages
- Core implementation before integration
- Story complete before moving to the next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel (T001-T005)
- All Foundational tasks marked [P] can run in parallel (T006-T008)
- User Story 1: T009-T012 can run in parallel; T013 depends on them
- User Story 2: T015-T019 can run in parallel; T014, T020, and T021 depend on T014
- User Story 3: T022 can run before T023
- User Story 4: T025 and T026 can run in parallel; T024 depends on T023; T027 depends on T024
- User Story 5: T031, T032, and T034 touch different files and can run in parallel after T028-T030 are defined
- Different user stories can be worked on in parallel by different team members
- Cancel Game phase: T040 and T041 can run in parallel (different files); T042 and T043 are sequential same-file wiring; T044 follows T040 (same file); T045 and T046 run last

---

## Parallel Example: User Story 1

```bash
# Launch the independent User Story 1 tasks together:
Task: "Create `src/pages/MainMenu.jsx` with the game title, Play action, and About action centered on the screen using `GamePanel` and `GameButton`."
Task: "Create `src/pages/EmergencyRoom.jsx` as a minimal themed shell that shows the current day and a placeholder, so the page flow can be tested end-to-end."
Task: "Update `src/components/DailyRulesView.jsx` to use `GamePanel` and `GameButton`, show the day's active departments from `dailyRulesService`, and expose the Proceed action."

# Then wire the flow after the pieces exist:
Task: "Update `src/App.jsx` to add `MAIN_MENU`, `DAILY_RULES`, and `EMERGENCY_ROOM` views, start on `MAIN_MENU`, route Play to `DAILY_RULES` when `gameFlowService.canResume(progress)` is true and to `GAME_OVER` otherwise, and wire `DailyRules` `onProceed` to set `EMERGENCY_ROOM`."
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: menu -> day rules -> Emergency Room shell
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Main Menu and first navigation
3. Add User Story 2 → Playable Emergency Room
4. Add User Story 3 → About dialog
5. Add User Story 4 → Theme and responsive polish
6. Add User Story 5 → Complete loop and end-game outcomes
7. Complete Polish → Validation and cleanup

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1
   - Developer B: User Story 3 (after User Story 1)
   - Developer C: User Story 2 (after User Story 1)
3. User Stories 4 and 5 proceed after their dependencies
4. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story is independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid vague tasks, same-file conflicts, and cross-story dependencies that break independence
- No test tasks were generated because the feature specification does not request automated UI tests; validation is covered by `specs/002-game-flow/quickstart.md` and the existing Vitest suite.
