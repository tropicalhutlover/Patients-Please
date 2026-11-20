# UI Contract: Game Flow

**Feature**: Game Flow

**Date**: 2026-11-20

**Source**: `specs/002-game-flow/spec.md`

## Overview

The game is a single-player, frontend-only hospital triage simulation. This contract defines the player-facing screens, actions, transitions, visual palette, and accessibility expectations for the game-flow feature. It is technology-agnostic and complements `data-model.md`.

## Screens

### Main Menu

- **Triggered**: Application launch and return from the end-game screen.
- **Displays**: Game title, Play action, About action.
- **Layout**: Centered content in the viewport.
- **Actions**: Play, About.
- **Output**: Play enters the game; About opens the About dialog.

### About Dialog

- **Triggered**: About action on the Main Menu.
- **Displays**: Game title, short description, objective, how-to-play guidance, and educational disclaimer.
- **Actions**: Close.
- **Output**: Returns to the Main Menu without changing saved progress.

### Daily Rules

- **Triggered**: Play with a valid save, or Next Day from the shift summary.
- **Displays**: Current day, active departments for the day, and a short instruction.
- **Actions**: Proceed.
- **Output**: Enters the Emergency Room for the current day.

### Emergency Room

- **Triggered**: Proceed from Daily Rules.
- **Displays**: Current day, time remaining, patients processed, quota progress, patient document (name, age, patient ID, sex, symptoms, medical history if available), department selector, stamp action, feedback, handbook access, and a Cancel Game action.
- **Actions**: Open handbook, select department, stamp decision, next patient, view shift summary when the shift is complete, open the cancel confirmation.
- **Output**: Each decision shows approved or citation feedback; the shift ends when the timer expires or the five-patient quota is met; Cancel Game opens the cancel confirmation and pauses the timer.

### Cancel Confirmation

- **Triggered**: Cancel Game action in the Emergency Room header (while a shift is active).
- **Displays**: The question "Cancel the game or continue?" with two explicit choices: Cancel Game and Continue.
- **Actions**: Cancel Game (confirm), Continue, Escape (equivalent to Continue).
- **Output**: Confirming cancel returns to the Main Menu with saved progress unchanged and the in-progress shift discarded; continuing closes the dialog and resumes the shift with the timer counting from where it paused.

### Medical Handbook

- **Triggered**: Handbook action in the Emergency Room.
- **Displays**: Symptom reference, patient ID format rules, and active departments for the current day.
- **Actions**: Close.
- **Output**: Returns to the Emergency Room with the current patient and decision state intact.

### Shift Summary

- **Triggered**: Shift end in the Emergency Room.
- **Displays**: Completed day, patients processed, correct decisions, citations, accuracy percentage, quota status, and pass/fail status.
- **Actions**: Next Day after a non-final pass; Final Result after a final-day pass; Game Over after a failure.
- **Output**: Advances the day, shows the completion result, or shows the fired result.

### End Game

- **Triggered**: Failed shift, final-day pass, or Play with a fired/completed save.
- **Displays**: Outcome (fired or completed all days), final score, and a short explanation.
- **Actions**: Restart.
- **Output**: Resets progress and returns to the Main Menu.

## Interaction Contract

| Interaction | Trigger | Preconditions | Expected outcome |
|---|---|---|---|
| Open About | Main Menu About action | Main Menu visible | About dialog opens over the menu |
| Close About | About close action or Escape | About dialog open | Main Menu visible; progress unchanged |
| Play | Main Menu Play action | None | Valid save resumes at its current day; default progress starts Day 1; fired/completed save shows the end-game screen |
| Proceed | Daily Rules action | Daily Rules visible | Emergency Room opens for the current day |
| Open Handbook | Emergency Room handbook action | Patient under review | Handbook overlay opens |
| Close Handbook | Handbook close action or Escape | Handbook open | Emergency Room remains in its previous state |
| Select Department | Department button | Patient under review; decision not submitted | Department is visibly selected |
| Stamp Decision | Stamp action | Department selected; decision not submitted | Decision is validated; feedback is shown; shift stats are recorded |
| Next Patient | Next Patient action | Feedback shown; shift not complete | A new distinct patient is presented |
| View Shift Summary | Summary action | Quota met or timer expired | Shift Summary is shown with the completed day's stats |
| Open cancel confirmation | Cancel Game action | Emergency Room active; shift in progress | Confirmation dialog opens and the shift timer pauses |
| Confirm cancel | Cancel Game choice in confirmation | Confirmation open | Main Menu shown; saved progress unchanged; in-progress shift discarded |
| Continue | Continue choice or Escape | Confirmation open | Confirmation closes; shift and timer resume exactly where they paused |
| Next Day | Summary action | Shift passed; not final day | Next day's Daily Rules screen is shown |
| Final Result | Summary action | Final day passed | Completion end-game screen is shown |
| Game Over | Summary action | Shift failed | Fired end-game screen is shown |
| Restart | End Game action | End Game visible | Progress resets; Main Menu is shown |

## Visual Theme Contract

| Token | Value | Required usage |
|---|---|---|
| Background | `#ffffff` | Page background on every primary screen |
| Surface | `#fefcd0` | Cards, panels, dialogs, and grouped content |
| Accent | `#c381b5` | Action buttons and selected department states |
| Ink | `#000000` | Text, icons, borders, and pixel shadows |

Rules:
- The Main Menu is centered horizontally and vertically.
- Primary action buttons use the accent color with black text and black borders.
- Selected department buttons use the accent color; unselected department buttons use the surface color.
- Feedback banners may use a light semantic success or error accent, but must always include a text label.
- No legacy dark-slate backgrounds, emerald headings, or blue links remain in the primary flow.
- The visual style should remain pixel-inspired and consistent across screens.

## Responsive Contract

| Width | Expected behavior |
|---|---|
| Mobile (360 px) | Main Menu content is centered and fits without horizontal scrolling; action buttons stack or fill available width; Emergency Room panels stack vertically; handbook and About dialogs scroll inside the viewport. |
| Tablet (768 px) | Main Menu remains centered; Emergency Room may use a two-column layout when space allows; dialogs remain readable. |
| Desktop (1280 px) | Main Menu remains centered; Emergency Room uses a two-column layout with patient document and decision controls; content is constrained by a readable maximum width. |

Rules:
- Use mobile-first Tailwind breakpoints.
- Do not use JavaScript viewport detection or resize listeners for layout.
- Avoid fixed widths that cause overflow.
- Keep all controls reachable at every width.

## Accessibility Contract

- All actions are semantic buttons or links.
- Every interactive control is reachable by keyboard and shows a visible focus state.
- Dialogs expose `role="dialog"` and `aria-modal="true"`, and have an accessible name.
- Escape closes the About dialog and the Medical Handbook; on the cancel confirmation, Escape acts as **Continue** so the default dismissal is never destructive.
- The cancel confirmation exposes the same dialog semantics as other dialogs (`role="dialog"`, `aria-modal`, accessible name) and both choices are explicit buttons.
- Feedback uses text labels, not color alone.
- The main title is the page's primary heading.
- Decorative icons are hidden from assistive technology; meaningful icons have accessible labels.

## Out of Scope

- Backend APIs, accounts, authentication, cloud saves, and leaderboards.
- Multiplayer or real-time coordination.
- New gameplay rules, new DFA behavior, or new patient content beyond what is needed to display the existing model.
- Browser routing or deep links.
- Sound effects, canvas animations, or PixiJS integration.
- New dependencies, including routers, testing libraries, or UI frameworks.
