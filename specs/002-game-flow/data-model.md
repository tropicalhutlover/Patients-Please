# Data Model: Game Flow

**Feature**: Game Flow

**Date**: 2026-11-20

**Source**: `specs/002-game-flow/spec.md` and the existing `src/` implementation

## Overview

The game-flow feature adds page-level navigation, a Main Menu, an About dialog, and a themed Emergency Room. It does not add a database or backend. The persistent model remains the existing `SavedProgress` record in browser `localStorage`. The runtime model adds a page-level view state and a last-completed-shift record used by the summary screen.

## Entities

### SavedProgress

The persistent player record stored under the `patientsplease_progress` localStorage key.

| Field | Type | Required | Rules |
|---|---|---|---|
| `currentDay` | integer | Yes | 1–3 during active play; may become 4 after passing the final day. Defaults to 1. |
| `totalScore` | number | Yes | Accumulated score; defaults to 0. |
| `completedShifts` | array of `ShiftRecord` | Yes | Defaults to an empty array. Must remain an array. |
| `isEmployed` | boolean | Yes | Defaults to true. Becomes false after a failed shift. |

**Validation rules**:
- `loadProgress` falls back to default values for missing fields.
- A malformed JSON payload returns default progress without throwing.
- `localStorage` failures are caught and silently degrade.
- A save is resumable only when `isEmployed` is true and `currentDay` is between 1 and 3.
- A save with `isEmployed` false is a fired save.
- A save with `currentDay` greater than 3 and `isEmployed` true is a completed save.

### ShiftRecord

A completed shift saved inside `SavedProgress.completedShifts`.

| Field | Type | Required | Rules |
|---|---|---|---|
| `dayNumber` | integer | Yes | The day that was completed. |
| `patientsProcessed` | integer | Yes | Number of decisions recorded in the shift. |
| `correctCount` | integer | Yes | Number of correct decisions. |
| `citationCount` | integer | Yes | Number of incorrect decisions. |
| `accuracyPercentage` | number | Yes | `correctCount / patientsProcessed * 100`; 0 when no patients were processed. |
| `quotaMet` | boolean | Yes | True when `patientsProcessed >= 5`. |
| `passed` | boolean | Yes | True when accuracy is at least 70% and the quota is met. |
| `score` | number | Yes | Rounded accuracy contribution used for the total score. |

### ShiftSession

Runtime state owned by `shiftService`; it is not persisted as a separate record.

| Field | Type | Initial value | Rules |
|---|---|---|---|
| `patientsProcessed` | integer | 0 | Incremented by `recordDecision`. |
| `correctCount` | integer | 0 | Incremented for a correct decision. |
| `citationCount` | integer | 0 | Incremented for an incorrect decision. |
| `timeRemaining` | integer | 180 | Decremented once per second while the Emergency Room is active. |
| `quotaMet` | boolean | false | True when `patientsProcessed >= 5`. |
| `accuracy` | number | 0 | `correctCount / patientsProcessed * 100`. |
| `passed` | boolean | false | Accuracy at least 70% and quota met. |

**Lifecycle**:
- Created once by `App.jsx` via `createShiftService()`.
- Reset when a new day starts or the game restarts.
- Timer started when the Emergency Room mounts and stopped when it unmounts.
- Paused with `stopTimer()` while the cancel confirmation is open; resumed with `resumeTimer()` from the same remaining second if the player continues.
- `recordDecision(isCorrect)` called after each stamp.
- `saveShiftResult(dayNumber, score)` called when the shift ends.
- Never saved when the player cancels: a canceled shift leaves `SavedProgress` untouched.

### Patient

A generated patient profile shown in the Emergency Room.

| Field | Type | Required | Rules |
|---|---|---|---|
| `id` | string | Yes | Must match `^PAT-[0-9]{4}-[A-Z]{2}$` for a valid ID; malformed IDs are generated only after `REFERRED` is unlocked. |
| `name` | string | Yes | Fictional first and last name. |
| `age` | integer | Yes | 0–95. |
| `sex` | string | Yes | `"M"` or `"F"`. |
| `symptoms` | array of strings | Yes | Subset of the day's symptom alphabet. |
| `medicalHistory` | string | No | The current generator does not produce it; the document shows a safe fallback when absent. |

### GameView

The page-level view state owned by `App.jsx`.

| View | Purpose | Entry points | Exit actions |
|---|---|---|---|
| `MAIN_MENU` | Game title, Play, About | App launch; restart | Play; About |
| `DAILY_RULES` | Day rules and active departments | Play with valid progress; Next Day | Proceed to Emergency Room |
| `EMERGENCY_ROOM` | Patient inspection and decisions | Daily Rules Proceed | Shift end to Shift Summary; Cancel Game to confirmation |
| Confirmation dialog | Cancel Game | Always | `MAIN_MENU`; saved progress unchanged; in-progress shift discarded |
| Confirmation dialog | Continue or Escape | Always | `EMERGENCY_ROOM`; timer resumes; patient, decision, and stats intact |
| `SHIFT_SUMMARY` | Completed shift stats and outcome | Emergency Room shift end | Next Day; Final Result; Game Over |
| `GAME_OVER` | Fired or completed result and final score | Failed shift; Final Result from a final-day Shift Summary; fired/completed save on Play | Restart to Main Menu |

**About** is a modal state inside `MainMenu`, not a top-level `GameView`. Likewise, the **cancel confirmation** is a modal state (`cancelConfirmOpen`) inside `EmergencyRoom`, not a top-level `GameView`.

### Page transition rules

| Current view | Action | Condition | Next view |
|---|---|---|---|
| `MAIN_MENU` | Play | Resumable save | `DAILY_RULES` for `progress.currentDay` |
| `MAIN_MENU` | Play | No save or default progress | `DAILY_RULES` for Day 1 |
| `MAIN_MENU` | Play | Fired or completed save | `GAME_OVER` with the saved outcome |
| `MAIN_MENU` | About | Always | About dialog opens over `MAIN_MENU` |
| About dialog | Close | Always | `MAIN_MENU` |
| `DAILY_RULES` | Proceed | Always | `EMERGENCY_ROOM` |
| `EMERGENCY_ROOM` | Shift ends | Timer zero or quota met and player continues | `SHIFT_SUMMARY` |
| `SHIFT_SUMMARY` | Next Day | Passed and not final day | `DAILY_RULES` for the next day |
| `SHIFT_SUMMARY` | Final Result | Passed on final day | `GAME_OVER` with `completed = true` |
| `SHIFT_SUMMARY` | Game Over | Failed shift | `GAME_OVER` with `completed = false` |
| `GAME_OVER` | Restart | Always | `MAIN_MENU` after progress reset |

### ThemePalette

| Token | Value | Usage |
|---|---|---|
| `background` | `#ffffff` | Page background |
| `surface` | `#fefcd0` | Cards, panels, dialogs |
| `accent` | `#c381b5` | Action buttons and selected states |
| `ink` | `#000000` | Text, icons, borders, shadows |

**Validation rules**:
- Every primary screen uses these values for its background, main surfaces, action buttons, and text/borders.
- Semantic success/error colors are allowed only inside transient feedback banners and must be paired with a text label.
- The Main Menu content is centered at mobile, tablet, and desktop widths.
- No screen introduces horizontal scrolling at 360 px, 768 px, or 1280 px widths.

### AboutContent

Static content shown in the About dialog.

| Field | Content |
|---|---|
| Title | Patients Please! |
| Description | A hospital triage simulation where the player inspects fictional patients and assigns them to the correct department. |
| Objective | Complete each day's shift with at least 70% accuracy and the required number of patients. |
| How to play | Review the daily rules, inspect patient documents, consult the handbook, and stamp a department decision. |
| Disclaimer | Educational simulation only; not for real medical diagnosis or hospital operations. |

## Relationships

```text
SavedProgress
├── completedShifts[] : ShiftRecord
└── currentDay, totalScore, isEmployed

App
├── view : GameView
├── progress : SavedProgress
├── shiftService : ShiftSession
└── lastShift : { day, stats }
    └── stats : ShiftSession summary

EmergencyRoom
├── patient : Patient
├── feedback : validation result
└── handbookOpen : boolean

MainMenu
└── aboutOpen : boolean
```

## State Notes

- `lastShift` is runtime-only. It is used to show the completed day in `ShiftSummary` and to compute the next day. It is cleared on restart.
- `progress.currentDay` is the day to play next. After a pass it may already point to the next day; the summary still displays `lastShift.day`.
- A completed save has `isEmployed === true` and `currentDay > 3`; the end-game screen shows the completion copy.
- A fired save has `isEmployed === false`; the end-game screen shows the fired copy.
- The Emergency Room must not call `onShiftComplete` more than once for the same shift. Guard with a local `shiftEnded` flag.
