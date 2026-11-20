# Quickstart: Game Flow

**Feature**: Game Flow

**Date**: 2026-11-20

**Source**: `specs/002-game-flow/spec.md`, `plan.md`, and `contracts/ui-contract.md`

## Prerequisites

- Node.js and npm installed.
- Dependencies installed from the repository root:

```bash
npm install
```

- A modern browser (Chrome, Edge, or Firefox).
- No backend or `.env` setup is required; this feature is frontend-only.

## Run the App

```bash
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

## Automated Checks

Run the existing engine and service tests:

```bash
npm test -- --run
```

Run lint and a production build:

```bash
npm run lint
npm run build
```

Expected result: the existing Vitest suite passes, lint reports no errors, and the Vite build completes.

## Validation Scenarios

### 1. Main Menu launch

1. Clear the site's saved data or use a private window.
2. Open the app.
3. Confirm the Main Menu is the first screen.
4. Confirm the game title, Play action, and About action are visible and centered.
5. Confirm the background is white, the menu surface is cream, the action buttons are pink, and text and borders are black.

**Expected**: The Main Menu is centered and uses the four-color palette.

### 2. About dialog

1. From the Main Menu, select About.
2. Confirm the description, objective, how-to-play guidance, and educational disclaimer are visible.
3. Close the dialog with its close control and again with the Escape key.
4. Confirm the Main Menu is restored and saved progress is unchanged.

**Expected**: About opens and closes without leaving the Main Menu or resetting progress.

### 3. Start a new game

1. With no saved progress, select Play.
2. Confirm the Day 1 rules and active departments are shown.
3. Select Proceed.
4. Confirm the Emergency Room opens for Day 1.

**Expected**: The player reaches the Emergency Room through the daily rules briefing.

### 4. Inspect and decide

1. In the Emergency Room, confirm the patient document shows the patient's name, age, patient ID, sex, symptoms, and medical history or a safe fallback.
2. Select a department. Confirm the selected button uses the pink accent color.
3. Select Stamp Decision.
4. Confirm approved or citation feedback appears with a reason.
5. Confirm the shift header updates the patients processed and quota progress.
6. Select Next Patient and confirm a different patient appears.

**Expected**: Each decision is validated by the existing DFA/Regex logic and recorded in the shift stats.

### 5. Complete a shift

1. Process at least five patients with at least 70% accuracy.
2. Confirm the shift-complete action appears after the quota is met.
3. Select View Shift Summary.
4. Confirm the summary shows the completed day, patients processed, correct decisions, citations, accuracy, quota status, and pass/fail status.

**Expected**: The summary reflects the completed shift and offers the next day.

### 6. Next day

1. From a passed shift summary, select Next Day.
2. Confirm the next day's rules and departments are shown.
3. Select Proceed and confirm the Emergency Room opens for the new day.

**Expected**: Day progression is correct and does not skip a day.

### 7. Failure and restart

1. Complete a shift with accuracy below 70% or without meeting the quota.
2. Confirm the fired end-game screen appears with the final score.
3. Select Restart.
4. Confirm the Main Menu appears and saved progress is reset.

**Expected**: A failed shift ends the game, and restart returns to the Main Menu with fresh progress.

### 8. Final-day completion

1. Pass Day 3.
2. Confirm the Shift Summary appears for Day 3.
3. Select Final Result.
4. Confirm the completion end-game screen appears with the final score and does not use the fired copy.
5. Select Restart and confirm the Main Menu appears with reset progress.

**Expected**: Completing all days is distinct from being fired.

### 9. Resume saved progress

1. Start a game and pass Day 1.
2. Continue to Day 2 and stop before completing the shift.
3. Refresh the browser.
4. Confirm the Main Menu appears.
5. Select Play and confirm the game resumes at Day 2.

**Expected**: Valid saved progress resumes; it is not reset.

### 10. Fired or completed save

1. After a failed shift, refresh the browser.
2. Confirm the Main Menu appears.
3. Select Play.
4. Confirm the fired end-game screen appears rather than a new shift.

Repeat with a completed save and confirm the completion end-game screen appears.

**Expected**: Invalid-to-resume saves show the correct end-game outcome.

### 11. Responsive layout

1. Open the browser developer tools and test at 360 px, 768 px, and 1280 px widths.
2. Check the Main Menu, About dialog, Daily Rules, Emergency Room, Medical Handbook, Shift Summary, and End Game screens.
3. Confirm the Main Menu stays centered, the Emergency Room stacks or uses two columns appropriately, and no screen has horizontal scrolling.

**Expected**: All screens remain readable and usable at all three widths.

### 12. Keyboard access

1. Use Tab to reach Play, About, Proceed, department buttons, Stamp Decision, Next Patient, handbook close, and end-game actions.
2. Confirm every focused control shows a visible focus state.
3. Open About and the Medical Handbook, press Escape, and confirm each closes.

**Expected**: All primary controls are keyboard reachable, focus is visible, and dialogs close with Escape.

### 13. Cancel game confirmation

1. Start a shift and let the timer run for about 10 seconds.
2. Select Cancel Game in the Emergency Room header.
3. Confirm the dialog asks whether to cancel the game or continue, and note the displayed time.
4. Wait a few seconds with the dialog open and confirm the timer does not change.
5. Select Continue (and repeat, this time pressing Escape) and confirm the shift resumes with the same patient, decision state, stats, and a timer that keeps counting from the paused value.
6. Open the dialog again and select Cancel Game.
7. Confirm the Main Menu appears, then select Play and confirm the same day restarts with a fresh shift.
8. Confirm saved progress (current day, total score) is unchanged — cancel must not fire the player or reset the game.

**Expected**: Canceling is a soft exit that pauses the timer while asking, keeps saved progress, and never dead-ends the flow.

## References

- Feature requirements: `specs/002-game-flow/spec.md`
- Screen and interaction contract: `specs/002-game-flow/contracts/ui-contract.md`
- Entity and state details: `specs/002-game-flow/data-model.md`
- Implementation plan: `specs/002-game-flow/plan.md`
