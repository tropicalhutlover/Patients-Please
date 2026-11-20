# Implementation Plan: Game Flow

**Branch**: `002-game-flow` | **Date**: 2026-11-20 | **Spec**: `specs/002-game-flow/spec.md`

**Input**: Feature specification from `specs/002-game-flow/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command; its definition describes the execution workflow.

## Summary

Add a Main Menu entry screen and About dialog, make the Emergency Room the primary gameplay page, connect the full page flow from menu to day rules to Emergency Room to shift summary to end-game, and apply the four-color palette across every game screen. Reuse the existing React, Tailwind, pixel-retroui, DFA/Regex, and localStorage stack. Wire the existing shift service into the Emergency Room so decisions, timer, quota, and pass/fail data are real. Add a Cancel Game action in the Emergency Room (FR-018) that opens a cancel-or-continue confirmation, pauses the shift timer while open, and exits to the Main Menu without touching saved progress. No new dependencies and no backend changes.

## Technical Context

**Language/Version**: JavaScript (ES2022 modules), React 19.3, Vite 8.3

**Primary Dependencies**: React, ReactDOM, Tailwind CSS 4.3 with `@tailwindcss/vite`, pixel-retroui 2.1.0 (already installed); no new packages

**Storage**: Browser `localStorage` under `patientsplease_progress`; no server storage

**Testing**: Vitest 5 in the node environment for engine/service unit tests; manual quickstart validation for UI because Testing Library and jsdom remain deferred

**Target Platform**: Modern desktop and laptop browsers (Chrome, Edge, Firefox); responsive support down to mobile widths

**Project Type**: Single-page frontend web application

**Performance Goals**: View changes render immediately (under 100 ms perceived); timer updates once per second without layout shift; no new animation or canvas work

**Constraints**: Frontend-only; no backend/API; no new dependencies; preserve DFA/Regex evaluation and localStorage compatibility; keep the existing root `src/` layout; mobile-first responsive design; follow KISA limits (maximum nesting 3, small functions, shallow destructuring)

**Scale/Scope**: Single player, 3 days, 5 top-level views, 1 new Main Menu page, 1 About dialog, 1 Emergency Room page, and theme updates to the existing screens

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Constitution Principle | Gate Requirement | Status |
|---|---|---|
| I. Frontend-Only Tech Stack with Backend Placeholder | No backend files, servers, database code, or API routes; localStorage only | PASS — no backend changes; `src/lib/storage.js` remains the persistence layer |
| II. DFA-Driven Automata Evaluation (Core Game Rule) | DFA engine with Regex ID validation evaluates patient decisions; no ad-hoc replacement | PASS — `src/engine/` and `src/services/validationService.js` are unchanged; the Emergency Room calls the existing validator |
| III. User Manual Compliance | Player flows follow getting started, initial input, system operation, expected output, and troubleshooting | PASS — Main Menu Play, daily rules, patient inspection, feedback, shift summary, and local save match the manual |
| IV. MVC Architecture and Folder Conventions | UI in the frontend app; logic separated from components; no backend code | PASS with note — the app currently lives at repository root `src/` rather than `apps/frontend`; this plan follows the existing layout and preserves the pages/components/services/engine separation |
| V. MVP Scope and Deferred Features | Single-player, localStorage, 3-day rulebook; no deferred features | PASS — no multiplayer, cloud persistence, branching interrogation, facility view, or outbreak engine |

No violations require justification; Complexity Tracking is omitted.

**Post-design re-check (2026-11-20)**: All gates remain PASS after Phase 1. The design adds no backend code, no new dependency, and no change to the DFA/Regex engine. The new pages and primitives stay within the existing `src/` frontend structure.

**Re-check after cancel-game clarification (2026-11-20, FR-018)**: All gates remain PASS. The confirmation dialog reuses the installed `GameDialog` (no new dependency), canceling only changes view state (frontend-only), saved-progress rules keep localStorage as the single persistence layer, and the DFA/Regex engine is untouched.

**Repository Layout Note**: The constitution references `apps/frontend`, but the current working tree has the Vite app at the repository root (`src/`, `index.html`, `vite.config.js`). Moving the app is unrelated to this feature and would break existing scripts; this plan uses the actual layout.

## Project Structure

### Documentation (this feature)

```text
specs/002-game-flow/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── ui-contract.md
└── tasks.md              # created by /speckit.tasks, not this command
```

### Source Code (repository root)

```text
src/
├── App.jsx                         # page-level view state and flow handlers
├── index.css                       # Tailwind theme tokens + base styles
├── lib/
│   ├── storage.js                  # existing localStorage persistence (unchanged)
│   └── theme.js                    # NEW palette constants and shared class strings
├── pages/
│   ├── MainMenu.jsx                # NEW entry screen
│   ├── DailyRules.jsx              # simplified to present rules and call onProceed
│   ├── EmergencyRoom.jsx           # replaces PatientInspection.jsx as the play page
│   ├── HandbookPage.jsx            # unused by the new flow; leave in place
│   └── GameOver.jsx                # supports fired and completed outcomes
├── components/
│   ├── ui/
│   │   ├── GameButton.jsx          # NEW shared themed action button
│   │   ├── GamePanel.jsx           # NEW shared themed surface
│   │   └── GameDialog.jsx          # NEW shared themed modal surface
│   ├── AboutDialog.jsx             # NEW dismissible About panel
│   ├── CancelShiftDialog.jsx       # NEW cancel-or-continue confirmation (FR-018)
│   ├── DailyRulesView.jsx
│   ├── PatientDocument.jsx
│   ├── DepartmentSelector.jsx
│   ├── StampDecision.jsx
│   ├── ValidationFeedback.jsx
│   ├── MedicalHandbook.jsx
│   └── ShiftSummary.jsx
├── services/
│   ├── gameFlowService.js          # NEW pure resume/final-day/outcome helpers
│   ├── gameFlowService.test.js     # NEW Vitest coverage for flow helpers
│   ├── shiftService.js             # existing timer/quota/pass logic (reused; + resumeTimer for pause/resume)
│   ├── validationService.js        # existing DFA/Regex integration (unchanged)
│   └── dailyRulesService.js        # existing rulebook lookup (unchanged)
├── engine/                         # existing DFA, regex, rulebook, generator (unchanged)
└── data/rulebooks/                 # existing 3-day rulebooks (unchanged)
```

**Structure Decision**: Keep the existing single-project frontend at the repository root. Add page-level views under `src/pages/`, reusable visual primitives under `src/components/ui/`, and pure flow helpers under `src/services/`. Do not add a router, backend, or new dependency.

## Design Approach

### Page flow

```text
Main Menu --Play (valid save)--> Daily Rules --Proceed--> Emergency Room
Main Menu --Play (fired/completed save)--> End Game
Main Menu --About--> About dialog --Close--> Main Menu
Emergency Room --Cancel Game--> Confirmation --Cancel Game--> Main Menu (saved progress kept)
Confirmation --Continue or Escape--> Emergency Room (timer resumes, shift unchanged)
Emergency Room --Shift end--> Shift Summary
Shift Summary --Pass, not final--> Daily Rules (next day)
Shift Summary --Pass, final--> End Game (completed)
Shift Summary --Fail--> End Game (fired)
End Game --Restart--> Main Menu (progress reset)
```

`App.jsx` owns `view`, `progress`, `lastShift`, and the `shiftService` instance. `MainMenu` owns the About dialog's open state. `EmergencyRoom` owns the current patient, decision, feedback, handbook overlay, and timer display. `ShiftSummary` receives the completed day and stats from `lastShift`, avoiding the current off-by-one `currentDay` display.

### Theme and visual primitives

Define the palette once in `src/lib/theme.js` and mirror it as Tailwind 4 theme tokens in `src/index.css`:

```css
@theme {
  --color-game-bg: #ffffff;
  --color-game-surface: #fefcd0;
  --color-game-accent: #c381b5;
  --color-game-ink: #000000;
}
```

Use the installed pixel-retroui `Button`, `Card`, and `Popup` components as the base for `GameButton`, `GamePanel`, and `GameDialog`. Pass the four palette values through the components' color props and keep Tailwind for layout and spacing. Add the pixel-retroui font import so the pixel typography resolves. This keeps the existing pixel-retroui design intent without introducing another component library.

### Emergency Room behavior

- Reuse `createShiftService()` from `App.jsx` and pass it to `EmergencyRoom`.
- Start the 180-second timer on mount and stop it on unmount.
- Generate a distinct patient per arrival with a changing seed (`day${day}-patient-${index}`), fixing the current repeated-patient behavior.
- On stamp, call `validatePatientDecision`, show feedback, and call `shiftService.recordDecision(result.isCorrect)`.
- After feedback, show `Next Patient` until the 5-patient quota is met or the timer expires; then show `View Shift Summary`.
- Show day, time remaining, patients processed, and quota in the header.
- Keep the handbook as an overlay; no top-level handbook view is needed.
- **Cancel Game (FR-018)**: a Cancel Game button in the header opens `CancelShiftDialog` ("Cancel the game or continue?"). While the dialog is open the timer pauses (`shiftService.stopTimer()`); **Continue** (or Escape) closes the dialog and resumes the timer from the same remaining second via a new `shiftService.resumeTimer()`; **Cancel Game** stops the timer, discards the in-progress shift, and returns to the Main Menu through `App.onCancelShift` without changing `progress`. The dialog reuses `GameDialog`, so Escape is the non-destructive option.

### Progress and outcomes

- `MainMenu` Play resumes when `progress.isEmployed` is true and `currentDay` is between 1 and 3.
- A fired save (`isEmployed === false`) or a completed save (`currentDay > 3`) opens the end-game screen with the correct outcome.
- `saveShiftResult` may advance `currentDay`; `ShiftSummary` uses `lastShift.day` for display and `lastShift.day + 1` for the next day.
- `GameOver` accepts a `completed` flag: fired copy versus completed-all-days copy, both with the final score and a Restart action.
- Restart resets progress to a fresh copy of `DEFAULT_PROGRESS`, resets the shift service, and returns to the Main Menu.

### Flow fixes required by the current code

- `App.jsx` starts on Daily Rules; change the initial view to Main Menu.
- `DailyRules` currently has an internal placeholder and never reaches `PatientInspection`; simplify it and pass `onProceed` from `App`.
- `PatientInspection` calls `loadPatient()` during render and always generates the same patient; use a lazy initial state and a changing seed.
- `handleShiftComplete` reads `next.isEmployed` from a `save` helper that returns undefined; use the progress returned by `shiftService.saveShiftResult` and update state explicitly.
- `shiftService.saveShiftResult` advances `currentDay` even on a failed shift; advance it only on a pass so a fired save does not point at the next day.
- `ShiftSummary` receives `progress.currentDay` after `saveShiftResult` advances it; use `lastShift.day`.
- `GameOver` always says "You have been fired"; add a completed outcome.
- `DepartmentSelector` does not show the selected department; add a selected state.
- `DepartmentSelector` and `MedicalHandbook` duplicate the day-to-department map; use the rulebook's `availableDepartments` through `dailyRulesService` as the single source.
- `StampDecision` renders a literal `{selected}` string; fix the label.
- `PatientDocument` renders `patient.medicalHistory` unconditionally, but the generator does not produce it; show a safe fallback such as "No known medical history" when absent.

### Testing

- Add Vitest unit tests for `gameFlowService.js` (resume, final day, outcome).
- Keep the existing engine tests green.
- Validate the UI flow with `quickstart.md` at mobile, tablet, and desktop widths.
- Do not add Testing Library, jsdom, Playwright, or a router.

## Complexity Tracking

> Not applicable — Constitution Check passed with no violations. No new dependencies or architectural layers.

## Implementation Notes & Deviations (recorded during T039)

Reviewed `contracts/ui-contract.md` against the implemented screens. All screens, interactions, theme, responsive, and accessibility requirements are implemented. Deviations from the original plan:

1. **`src/lib/storage.js` is no longer strictly "unchanged"**: `loadProgress` (and its malformed/missing-payload paths) now returns a fresh `completedShifts: []` array instead of sharing `DEFAULT_PROGRESS.completedShifts` by reference. Without this, completing a shift mutated the default object and Restart (FR-012) could not fully reset progress.
2. **`src/pages/HandbookPage.jsx` re-themed**: the plan said to leave it in place; it was kept (still unreachable in the new flow) but its legacy slate classes were replaced so it is not visually broken behind the now-themed `MedicalHandbook` popup.
3. **GameDialog ARIA placement**: pixel-retroui `Popup` accepts no ARIA props on its panel element, so `role="dialog"`, `aria-modal`, the accessible name (`aria-label` from the dialog title), and initial focus live on an inner wrapper inside the popup content. Escape-to-close and overlay-click-to-close are provided by `GameDialog` and `Popup`.
4. **Contract wording**: the Daily Rules screen's Proceed action is labeled "Start First Patient"; the Shift Summary failure action is labeled "Game Over". Both match the contract's interaction semantics.
5. **Quickstart automation status**: automated parts of `quickstart.md` were executed — Vitest suite (140 tests), lint, production build, a temporary SSR smoke run covering 14 screen/flow assertions (all passed, file removed afterwards), and a dev-server boot check (HTTP 200, correct document title, App module compiles). The interactive click-through at 360 px / 768 px / 1280 px remains a manual browser pass.
