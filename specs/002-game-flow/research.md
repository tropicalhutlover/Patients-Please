# Research: Game Flow

**Feature**: Game Flow

**Date**: 2026-11-20

**Source**: `specs/002-game-flow/spec.md`, `.specify/memory/constitution.md`, `docs/game_flow.md`, and the current `src/` implementation

## Decisions

### Decision: State-based page switching in `App.jsx`

**Rationale**: The game has five top-level views (Main Menu, Daily Rules, Emergency Room, Shift Summary, End Game) and a modal About panel. A simple `view` state with a `switch` is enough. No router is installed, and adding one would introduce a dependency for no user-visible benefit.

**Alternatives considered**:
- React Router: rejected because it adds a dependency and URL routing is not required for a single-page game.
- Hash-based routing: rejected because it duplicates navigation state and complicates refresh behavior.
- Separate HTML pages: rejected because it would lose the existing single-page state model.

### Decision: Keep the frontend at the repository root `src/`

**Rationale**: The actual working tree has the Vite app at the root (`src/`, `index.html`, `vite.config.js`). The constitution references `apps/frontend`, but no `apps/` directory exists. Moving the app is a large, unrelated change that would break scripts and imports. This feature stays within the existing layout and preserves the MVC separation of pages, components, services, and engine.

**Alternatives considered**:
- Migrate to `apps/frontend`: rejected because it is out of scope and risky for this feature.
- Duplicate the app under `apps/frontend`: rejected because it would create two sources of truth.

### Decision: Use Tailwind 4 theme tokens plus shared pixel-retroui primitives

**Rationale**: Tailwind is already the primary styling system. Tailwind 4 `@theme` tokens keep the four palette values out of arbitrary class names. The installed pixel-retroui package provides the project's intended pixel-art components (`Button`, `Card`, `Popup`) and accepts color props, so a small `GameButton`, `GamePanel`, and `GameDialog` wrapper layer can enforce the palette without repeating color values. This satisfies the existing design intent and the new palette requirement.

**Alternatives considered**:
- Native Tailwind-only buttons and cards: simpler in the short term, but it would leave the installed pixel-retroui design system unused and diverge from the earlier design direction.
- Full MUI adoption: rejected because MUI is not installed, would add dependencies, and is unnecessary for a small game UI.
- Arbitrary Tailwind values such as `bg-[#c381b5]`: rejected because `AGENTS.md` prefers standard theme tokens over arbitrary values.

### Decision: About is a dismissible dialog on the Main Menu

**Rationale**: The spec places About on the Main Menu. A dialog keeps the menu visible, preserves progress, and avoids a sixth top-level view. The existing `MedicalHandbook` overlay pattern can be reused for focus management and backdrop behavior.

**Alternatives considered**:
- Separate About page: rejected because it adds navigation state and a route for a short informational panel.
- Inline expandable section: rejected because it would shift the centered menu layout and make the menu longer.

### Decision: Play resumes valid progress; fired or completed saves open the end-game screen

**Rationale**: `storage.js` already persists `currentDay`, `totalScore`, `completedShifts`, and `isEmployed`. Resuming valid progress satisfies the spec's saved-progress edge case. A fired save should not silently start a new game, and a completed save should show the completion result rather than trying to load Day 4.

**Alternatives considered**:
- Always start a new game: rejected because it discards saved progress.
- Separate Continue and New Game buttons: rejected as scope creep for this feature.
- Always resume even when fired: rejected because it would put the player back into a shift they already failed.

### Decision: Wire the existing `shiftService` into the Emergency Room

**Rationale**: `shiftService.js` already implements the 180-second timer, five-patient minimum quota, 70% accuracy threshold, decision recording, accuracy calculation, and pass/fail logic. The current `PatientInspection` page never calls `recordDecision`, so the summary would always show zero patients and zero accuracy. Reusing the service keeps the game rules in one place and avoids duplicate logic.

**Alternatives considered**:
- New shift logic inside the page: rejected because it duplicates the existing service and risks inconsistent rules.
- Quota-only ending: rejected because the existing game design includes a timer.
- Timer-only ending: rejected because the existing pass/fail rule requires a minimum quota.

### Decision: Track the last completed shift in App state

**Rationale**: `shiftService.saveShiftResult` advances `currentDay` after a pass. If `ShiftSummary` reads `progress.currentDay`, it shows the next day instead of the day just completed, and the Next Day action can skip a day. A `lastShift` object containing `{ day, stats }` gives the summary the correct day and keeps the next-day calculation explicit.

**Alternatives considered**:
- Derive the completed day as `progress.currentDay - 1`: rejected because it is fragile when the save is refreshed or when a shift fails.
- Do not advance `currentDay` until the Next Day action: workable, but it makes a refresh replay the completed day and complicates the summary's source of truth.

### Decision: Always show the Shift Summary, including the final day

**Rationale**: The spec says the player reviews the shift result before continuing. Showing the summary on every shift keeps the flow consistent. The summary's primary action depends on the outcome: next day for a non-final pass, final result for a final-day pass, and end-game for a failure.

**Alternatives considered**:
- Skip the summary on the final day: rejected because it breaks the review step and makes the final day feel different.
- Separate completion page: rejected because the existing `GameOver` page can represent both fired and completed outcomes with a flag.

### Decision: Use semantic colors only for transient feedback

**Rationale**: The four palette colors cover backgrounds, surfaces, action buttons, text, icons, and borders. The spec's assumptions allow additional colors for transient success or error feedback. Keep the approved/citation banner readable with a light semantic surface and always pair color with a text label, so color is not the only signal.

**Alternatives considered**:
- Palette-only feedback: possible, but approved versus citation is recognized faster with a restrained green/red accent.
- Dark legacy feedback colors: rejected because they belong to the current slate theme and would clash with the white/cream palette.

### Decision: Unit-test pure flow helpers; validate UI manually

**Rationale**: Vitest is installed and configured for a node environment. Testing Library and jsdom are explicitly deferred, so adding UI-rendering tests would require new dependencies. Extract the resume, final-day, and outcome decisions into a small pure `gameFlowService.js` and test that module. Validate the visual flow with the quickstart at three viewport widths.

**Alternatives considered**:
- Add Testing Library and jsdom: rejected because they are deferred and not needed for this feature.
- Add Playwright: rejected because it is not installed and adds a browser-testing layer.
- No tests: rejected because the day-progression and resume logic are easy to get wrong and are cheap to test as pure functions.

### Decision: Cancel Game reuses GameDialog; timer pause needs a new `resumeTimer()`

**Rationale**: The spec clarification session (FR-018) fixed three behaviors: cancel is Emergency Room only, confirming cancel keeps saved progress (soft exit), and the shift timer pauses while the confirmation is open. The confirmation is a small `CancelShiftDialog` built on the existing `GameDialog`, so no new component library or dependency is needed; Escape maps to the non-destructive "Continue" choice because `GameDialog` already closes on Escape. The one implementation trap is the timer: `shiftService.startTimer()` always resets `timeRemaining` to 180, so resuming after a pause cannot call it. A dedicated `resumeTimer(onTick, onTimeUp)` starts the interval from the current `timeRemaining` instead.

**Alternatives considered**:
- Calling `startTimer()` to resume: rejected because it resets the shift clock to 180 seconds.
- Adding a `paused` flag consumed by `startTimer()`: rejected because it complicates the timer contract for one caller; a separate `resumeTimer()` keeps both entry points obvious.
- Built-in `window.confirm()`: rejected because it bypasses the themed dialog style, accessibility contract, and pause behavior.
- Placing Cancel Game on every in-game screen: rejected by clarification (Emergency Room only).

### Decision: Accessibility and responsive behavior are part of the contract

**Rationale**: The spec requires keyboard-reachable controls and no horizontal scrolling at mobile, tablet, and desktop widths. Use semantic buttons, visible focus rings, dialog roles, Escape-to-close for dialogs, and mobile-first Tailwind layouts. Do not use JavaScript viewport detection.

**Alternatives considered**:
- Mouse-only interactions: rejected because the spec requires keyboard access.
- JavaScript resize listeners for layout: rejected by `AGENTS.md`; CSS media queries handle layout.

## Unresolved Items

None. The Technical Context fields are resolved from the existing codebase, the constitution, and the feature spec. No `[NEEDS CLARIFICATION]` markers remain. The cancel-game clarification (FR-018) is fully resolved: scope (Emergency Room only), progress semantics (soft exit), and timer semantics (pause/resume) are recorded as decisions above.
