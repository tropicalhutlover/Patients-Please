# DFA Trace Table - Game Levels Overview

## Project: Patients Please - Medical Triage Automata

This summary trace table presents an overview of the DFA across all game levels (Days 1-3). Each day expands the symptom alphabet and triage rules, introducing new departments and more complex decision logic.

---

## Game Level Overview

| Day | Alphabet Size | Alphabet (Symptoms) | Departments | Rules | Default | States (2ⁿ+1) |
|-----|---------------|---------------------|-------------|-------|---------|---------------|
| Day 1 | 3 | COUGH, FEVER, SORE_THROAT | INPATIENT, OUTPATIENT | 2 | OUTPATIENT | 9 |
| Day 2 | 6 | COUGH, FEVER, SORE_THROAT, CHEST_PAIN, FRACTURE, BURNS | INPATIENT, OUTPATIENT, URGENT, REFERRED | 6 | OUTPATIENT | 65 |
| Day 3 | 8 | COUGH, FEVER, SORE_THROAT, CHEST_PAIN, FRACTURE, BURNS, RASH, UNCONSCIOUS | INPATIENT, OUTPATIENT, URGENT, EMERGENCY, QUARANTINE, REFERRED | 8 | OUTPATIENT | 257 |

---

## Day-by-Day Rule Summary

### Day 1 - Basic Triage (3 symptoms)
| Rule # | Symptoms Required | Department | Note |
|--------|-------------------|------------|------|
| 1 | FEVER + COUGH | INPATIENT | Fever with cough needs admission |
| 2 | SORE_THROAT + FEVER | INPATIENT | Sore throat with fever may be severe |
| — | (no match) | OUTPATIENT | Default routine visit |

### Day 2 - Expanded Care (6 symptoms)
| Rule # | Symptoms Required | Department | Note |
|--------|-------------------|------------|------|
| 1 | BURNS | REFERRED | No burn unit at this facility |
| 2 | FEVER + COUGH | URGENT | Needs treatment today, not admission |
| 3 | SORE_THROAT + FEVER | INPATIENT | May be severe infection |
| 4 | CHEST_PAIN + COUGH | INPATIENT | Needs admission for observation |
| 5 | CHEST_PAIN | URGENT | Needs treatment today |
| 6 | FRACTURE | URGENT | Needs treatment today |
| — | (no match) | OUTPATIENT | Default routine visit |

### Day 3 - Full Hospital Care (8 symptoms)
| Rule # | Symptoms Required | Department | Note |
|--------|-------------------|------------|------|
| 1 | UNCONSCIOUS | EMERGENCY | Life-threatening, immediate treatment |
| 2 | FEVER + RASH | QUARANTINE | May be infectious |
| 3 | BURNS | REFERRED | No burn unit at this facility |
| 4 | FEVER + COUGH | URGENT | Needs treatment today |
| 5 | SORE_THROAT + FEVER | INPATIENT | May be severe infection |
| 6 | CHEST_PAIN + COUGH | QUARANTINE | Outbreak protocol: isolate |
| 7 | CHEST_PAIN | URGENT | Needs treatment today |
| 8 | FRACTURE | URGENT | Needs treatment today |
| — | (no match) | OUTPATIENT | Default routine visit |

---

## Department Evolution Across Days

| Department | Day 1 | Day 2 | Day 3 |
|------------|-------|-------|-------|
| OUTPATIENT | ✓ Default | ✓ Default | ✓ Default |
| INPATIENT | ✓ Rule 1, 2 | ✓ Rule 3, 4 | ✓ Rule 5 |
| URGENT | — | ✓ Rule 2, 5, 6 | ✓ Rule 4, 7, 8 |
| REFERRED | — | ✓ Rule 1 | ✓ Rule 3 |
| EMERGENCY | — | — | ✓ Rule 1 |
| QUARANTINE | — | — | ✓ Rule 2, 6 |

---

## Symptom Alphabet Growth

| Symptom | Day 1 | Day 2 | Day 3 |
|---------|-------|-------|-------|
| COUGH | ✓ | ✓ | ✓ |
| FEVER | ✓ | ✓ | ✓ |
| SORE_THROAT | ✓ | ✓ | ✓ |
| CHEST_PAIN | — | ✓ | ✓ |
| FRACTURE | — | ✓ | ✓ |
| BURNS | — | ✓ | ✓ |
| RASH | — | — | ✓ |
| UNCONSCIOUS | — | — | ✓ |

---

## DFA Properties (Common to All Days)

| Property | Description |
|----------|-------------|
| **Deterministic** | Every state + input has exactly one next state |
| **Order-independent** | Symptoms are treated as a set; order doesn't affect outcome |
| **Idempotent** | Reading the same symptom twice doesn't change state |
| **Total** | Every state has a transition for every alphabet symbol |
| **Dead/Trap State** | Unknown symptoms transition to DEAD, which loops to itself → REFERRED |
| **Output Function** | First matching rule (top-to-bottom) determines department; default otherwise |

---

## Quick Reference: Symptom → Department (Day 3)

| Symptom(s) | Department |
|------------|------------|
| UNCONSCIOUS | EMERGENCY |
| FEVER + RASH | QUARANTINE |
| BURNS | REFERRED |
| CHEST_PAIN + COUGH | QUARANTINE |
| FEVER + COUGH | URGENT |
| CHEST_PAIN | URGENT |
| FRACTURE | URGENT |
| SORE_THROAT + FEVER | INPATIENT |
| (no match) | OUTPATIENT |

---

## Trace Examples Across All Days

### Example A: [FEVER, COUGH] Across Days

| Day | Day 1 | Day 2 | Day 3 |
|-----|-------|-------|-------|
| Department | INPATIENT | URGENT | URGENT |
| Rule Matched | Rule 1 | Rule 2 | Rule 4 |

### Example B: [SORE_THROAT, FEVER] Across Days

| Day | Day 1 | Day 2 | Day 3 |
|-----|-------|-------|-------|
| Department | INPATIENT | INPATIENT | INPATIENT |
| Rule Matched | Rule 2 | Rule 3 | Rule 5 |

### Example C: [BURNS] Across Days

| Day | Day 1 | Day 2 | Day 3 |
|-----|-------|-------|-------|
| Department | OUTPATIENT | REFERRED | REFERRED |
| Rule Matched | Default | Rule 1 | Rule 3 |

### Example D: [UNCONSCIOUS] Across Days

| Day | Day 1 | Day 2 | Day 3 |
|-----|-------|-------|-------|
| Department | OUTPATIENT | OUTPATIENT | EMERGENCY |
| Rule Matched | Default | Default | Rule 1 |

### Example E: [COUGH, SORE_THROAT] Across Days

| Day | Day 1 | Day 2 | Day 3 |
|-----|-------|-------|-------|
| Department | OUTPATIENT | OUTPATIENT | OUTPATIENT |
| Rule Matched | Default | Default | Default |

---

## DFA Transition Function (General Form)

For any day with alphabet Σ of size n:

```
δ(S, a) = S ∪ {a}        (add symptom to current set)
δ(DEAD, a) = DEAD         (dead state loops to itself)
```

State count: |Q| = 2ⁿ + 1 (all subsets of Σ plus the DEAD trap state)

Start state: q₀ = START (empty set ∅)

Output: First rule whose symptoms are all present in current state; otherwise defaultResult

---

# Shift Queue Trace Table - Gameplay Shift System

## Project: Patients Please - Shift Queue Automata

This trace table demonstrates the shift queue system (`src/services/shiftService.js`) that governs each gameplay shift: a timed queue where players must process patients within a time limit and meet a quota to pass.

---

## Shift Queue Definition

| Parameter | Value | Description |
|-----------|-------|-------------|
| Shift Time Limit | 180 seconds | Maximum time per shift (3 minutes) |
| Default Quota | 5 patients | Minimum patients to process (overridden per day) |
| Accuracy Threshold | 70% | Minimum correct decisions to pass |
| Timer Tick Interval | 1 second | Countdown granularity |

---

## Shift Constants

| Constant | Value | Used For |
|----------|-------|----------|
| `SHIFT_TIME_SECONDS` | 180 | Initial and reset timer value |
| `MIN_QUOTA_PER_SHIFT` | 5 | Default quota when day rulebook doesn't specify |
| `ACCURACY_THRESHOLD` | 70 | Minimum accuracy percentage to pass |

---

## Day Quotas (from Rulebooks)

| Day | Quota | Available Departments |
|-----|-------|----------------------|
| Day 1 | 4 | INPATIENT, OUTPATIENT |
| Day 2 | 5 | INPATIENT, OUTPATIENT, URGENT, REFERRED |
| Day 3 | 5 | INPATIENT, OUTPATIENT, URGENT, EMERGENCY, QUARANTINE, REFERRED |

---

## Shift State Machine

| State | Condition | Meaning |
|-------|-----------|---------|
| IDLE | Shift not started | No active timer, no decisions yet |
| ACTIVE | Timer running, timeRemaining > 0 | Player is inspecting patients and making decisions |
| TIME_UP | timeRemaining ≤ 0 | Shift ended due to time expiration |
| QUOTA_MET | patientsProcessed ≥ quota | Required number of patients processed |
| PASSED | accuracy ≥ 70% AND quotaMet | Shift completed successfully |
| FAILED | accuracy < 70% OR !quotaMet | Shift not completed successfully |

---

## Trace Table 1: Shift Lifecycle - Successful Pass

**Scenario**: Day 1, quota = 4, player processes 4 patients with 3 correct decisions (75% accuracy) before time runs out.

| Step | Event | Time Remaining | Patients Processed | Correct Count | Citation Count | Accuracy | Quota Met | Shift State | Action Taken |
|------|-------|----------------|-------------------|---------------|----------------|----------|-----------|-------------|--------------|
| 0 | Shift starts | 180 | 0 | 0 | 0 | 0% | No | IDLE | `startTimer()` called |
| 1 | Patient 1 arrives | 179 | 0 | 0 | 0 | 0% | No | ACTIVE | Player reviews document |
| 2 | Decision 1 (correct) | 178 | 1 | 1 | 0 | 100% | No | ACTIVE | `recordDecision(true)` |
| 3 | Patient 2 arrives | 175 | 1 | 1 | 0 | 100% | No | ACTIVE | Player reviews document |
| 4 | Decision 2 (correct) | 174 | 2 | 2 | 0 | 100% | No | ACTIVE | `recordDecision(true)` |
| 5 | Patient 3 arrives | 170 | 2 | 2 | 0 | 100% | No | ACTIVE | Player reviews document |
| 6 | Decision 3 (incorrect) | 169 | 3 | 2 | 1 | 66.7% | No | ACTIVE | `recordDecision(false)` |
| 7 | Patient 4 arrives | 165 | 3 | 2 | 1 | 66.7% | No | ACTIVE | Player reviews document |
| 8 | Decision 4 (correct) | 164 | 4 | 3 | 1 | 75% | Yes | QUOTA_MET | `recordDecision(true)` |
| 9 | Shift end | 164 | 4 | 3 | 1 | 75% | Yes | PASSED | Accuracy 75% ≥ 70% AND quota met |

**Final Result**: PASSED (accuracy 75% ≥ 70% AND quota 4/4 met)

---

## Trace Table 2: Shift Lifecycle - Failed (Accuracy Below Threshold)

**Scenario**: Day 1, quota = 4, player processes 4 patients with only 2 correct decisions (50% accuracy).

| Step | Event | Time Remaining | Patients Processed | Correct Count | Citation Count | Accuracy | Quota Met | Shift State | Action Taken |
|------|-------|----------------|-------------------|---------------|----------------|----------|-----------|-------------|--------------|
| 0 | Shift starts | 180 | 0 | 0 | 0 | 0% | No | IDLE | `startTimer()` called |
| 1 | Decision 1 (correct) | 178 | 1 | 1 | 0 | 100% | No | ACTIVE | `recordDecision(true)` |
| 2 | Decision 2 (incorrect) | 176 | 2 | 1 | 1 | 50% | No | ACTIVE | `recordDecision(false)` |
| 3 | Decision 3 (incorrect) | 174 | 3 | 1 | 2 | 33.3% | No | ACTIVE | `recordDecision(false)` |
| 4 | Decision 4 (correct) | 172 | 4 | 2 | 2 | 50% | Yes | QUOTA_MET | `recordDecision(true)` |
| 5 | Shift end | 172 | 4 | 2 | 2 | 50% | Yes | FAILED | Accuracy 50% < 70% |

**Final Result**: FAILED (accuracy 50% < 70%, even though quota met)

---

## Trace Table 3: Shift Lifecycle - Failed (Quota Not Met)

**Scenario**: Day 2, quota = 5, time runs out after processing only 3 patients.

| Step | Event | Time Remaining | Patients Processed | Correct Count | Citation Count | Accuracy | Quota Met | Shift State | Action Taken |
|------|-------|----------------|-------------------|---------------|----------------|----------|-----------|-------------|--------------|
| 0 | Shift starts | 180 | 0 | 0 | 0 | 0% | No | IDLE | `startTimer()` called |
| 1 | Decision 1 (correct) | 178 | 1 | 1 | 0 | 100% | No | ACTIVE | `recordDecision(true)` |
| 2 | Decision 2 (correct) | 175 | 2 | 2 | 0 | 100% | No | ACTIVE | `recordDecision(true)` |
| 3 | Decision 3 (correct) | 172 | 3 | 3 | 0 | 100% | No | ACTIVE | `recordDecision(true)` |
| 4 | Timer expires | 0 | 3 | 3 | 0 | 100% | No | TIME_UP | `onTimeUp()` called |
| 5 | Shift end | 0 | 3 | 3 | 0 | 100% | No | FAILED | Quota 3/5 not met |

**Final Result**: FAILED (quota 3/5 not met, even though accuracy 100% ≥ 70%)

---

## Trace Table 4: Shift Lifecycle - Timer Pause/Resume (Cancel Confirmation)

**Scenario**: Player opens cancel confirmation mid-shift, pausing the timer, then continues.

| Step | Event | Time Remaining | Timer State | Shift State | Action Taken |
|------|-------|----------------|-------------|-------------|--------------|
| 0 | Shift starts | 180 | Running | IDLE | `startTimer()` |
| 1 | Timer ticks down | 150 | Running | ACTIVE | Timer decrements each second |
| 2 | Cancel confirmation opened | 120 | Paused | ACTIVE | `stopTimer()` called |
| 3 | Player confirms cancel | 120 | Paused | ACTIVE | Timer remains stopped |
| 4 | Player chooses continue | 120 | Resumed | ACTIVE | `resumeTimer()` called |
| 5 | Timer continues | 119 | Running | ACTIVE | Timer decrements from 120 |

**Key Behavior**: Timer pauses during cancel confirmation and resumes from the exact same second — no time is lost.

---

## Trace Table 5: Timer Countdown Detail (Last 5 Seconds)

**Scenario**: Final seconds of a shift showing second-by-second countdown.

| Step | Time Remaining | Shift State | UI Update | Timer Action |
|------|---------------|-------------|-----------|--------------|
| 0 | 5 | ACTIVE | Display "0:05" | `onTick(5)` called |
| 1 | 4 | ACTIVE | Display "0:04" | `onTick(4)` called |
| 2 | 3 | ACTIVE | Display "0:03" | `onTick(3)` called |
| 3 | 2 | ACTIVE | Display "0:02" | `onTick(2)` called |
| 4 | 1 | ACTIVE | Display "0:01" | `onTick(1)` called |
| 5 | 0 | TIME_UP | Display "0:00" | `onTick(0)`, then `onTimeUp()` |
| 6 | 0 | TIME_UP | Shift ends | Timer interval cleared |

---

## Pass/Fail Evaluation Logic

```
PASS condition:
  accuracy >= 70% AND quotaMet == true

Where:
  accuracy = correctCount / patientsProcessed * 100
  quotaMet = patientsProcessed >= quota

FAIL conditions:
  1. accuracy < 70% (too many incorrect decisions)
  2. quotaMet == false (not enough patients processed)
  3. Both conditions fail
```

---

## Queue Processing Flow

```
┌─────────────┐
│   Start     │
│  Shift      │
└──────┬──────┘
       ▼
┌─────────────┐
│ Timer Running│
│ 180 → 0 sec │
└──────┬──────┘
       ▼
┌─────────────┐
│ Patient     │
│ Arrives     │
└──────┬──────┘
       ▼
┌─────────────┐
│ Decision    │
│ Correct?    │
├──────┬──────┤
│ Yes  │ No   │
│ ▼    │ ▼    │
│ +1   │ +1   │
│ correct│citation│
└──────┴──────┘
       ▼
┌─────────────┐
│ Quota Met?  │
├──────┬──────┤
│ Yes  │ No   │
│ ▼    │ ▼    │
│ More │ More │
│ patients│patients│
└──────┴──────┘
       ▼ (when time runs out OR quota met)
┌─────────────┐
│ Evaluate    │
│ Pass/Fail   │
│ accuracy ≥ 70%│
│ AND quota   │
└──────┬──────┘
       ▼
┌─────────────┐
│   End       │
│   Shift     │
└─────────────┘
```

---

## Shift Service API Reference

| Method | Parameters | Returns | Description |
|--------|------------|---------|-------------|
| `startTimer(onTick, onTimeUp)` | callback, callback | cleanup function | Resets timer to 180s and starts countdown |
| `resumeTimer(onTick, onTimeUp)` | callback, callback | cleanup function | Resumes from current timeRemaining |
| `stopTimer()` | none | undefined | Pauses the timer |
| `getTimeRemaining()` | none | number | Seconds left in shift |
| `recordDecision(isCorrect)` | boolean | undefined | Records a patient decision result |
| `getAccuracy()` | none | number | Percentage correct (0-100) |
| `getQuotaMet()` | none | boolean | Whether quota has been reached |
| `getPassed()` | none | boolean | Whether shift was passed |
| `getStats()` | none | object | Full statistics object |
| `reset(newQuota)` | number | undefined | Resets shift state for new day |
| `saveShiftResult(dayNumber, score)` | number, number | object | Persists shift result to storage |
| `getShiftSummary()` | none | object | Stats with pass/fail flag |

---

## Edge Cases

| Scenario | Behavior |
|----------|----------|
| No patients processed | Accuracy = 0% (division by zero guarded) |
| Timer paused then resumed | TimeRemaining preserved exactly |
| Unknown symptom in DFA | Transitions to DEAD state → REFERRED |
| Multiple rules match | First matching rule (top-to-bottom) wins |
| Shift ends exactly at quota | Passes if accuracy ≥ 70% |
| All decisions correct | Accuracy = 100%, passes if quota met |
| All decisions incorrect | Accuracy = 0%, fails regardless of quota |

---

# Entire Game DFA Trace Table - Complete Game Flow

## Project: Patients Please - Complete Game Automata

This trace table demonstrates the complete game flow DFA (`src/App.jsx`, `src/services/gameFlowService.js`, `src/services/shiftService.js`) that governs the entire gameplay session from Main Menu to Game Over, covering all 5 top-level views and their transitions.

---

## Entire Game DFA Definition

| Element | Value | Description |
|---------|-------|-------------|
| **States (Q)** | 5 | MAIN_MENU, DAILY_RULES, EMERGENCY_ROOM, SHIFT_SUMMARY, GAME_OVER |
| **Alphabet (Σ)** | 7 | Play, Proceed, Shift Complete, Next Day, Final Result, Game Over, Restart |
| **Start State (q₀)** | MAIN_MENU | Entry screen on every launch |
| **Accepting States** | GAME_OVER | Terminal state where game can restart |
| **Dead/Trap State** | None | All states have valid exits; GAME_OVER loops back to MAIN_MENU via Restart |
| **Transition Function δ** | State + Input → Next State | Driven by player actions and shift outcomes |
| **Output Function** | View rendered | The page/component displayed for each state |

---

## Day Quotas and Max Days

| Day | Quota | Available Departments | Max Days |
|-----|-------|----------------------|----------|
| Day 1 | 4 | INPATIENT, OUTPATIENT | 3 |
| Day 2 | 5 | INPATIENT, OUTPATIENT, URGENT, REFERRED | 3 |
| Day 3 | 5 | INPATIENT, OUTPATIENT, URGENT, EMERGENCY, QUARANTINE, REFERRED | 3 |

**MAX_DAYS = 3** — The game ends after Day 3 regardless of pass/fail status.

---

## Complete State Diagram

```
┌──────────────┐
│   START      │
│  (Launch)    │
└──────┬───────┘
       ▼
┌──────────────┐
│ MAIN_MENU    │◄──────┐
│ (Entry)      │ Restart│
└──────┬───────┘       │
       │ Play           │
       ▼                │
┌──────────────┐       │
│ DAILY_RULES  │       │
│ (Briefing)   │       │
└──────┬───────┘       │
       │ Proceed        │
       ▼                │
┌──────────────┐       │
│ EMERGENCY_ROOM│      │
│ (Triage)     │      │
└──────┬───────┘       │
       │ Shift Complete │
       ▼                │
┌──────────────┐       │
│ SHIFT_SUMMARY│      │
│ (Results)    │      │
└──────┬───────┘       │
   Next Day/           │
   Final Result/       │
   Game Over           │
       ▼                │
┌──────────────┐       │
│ GAME_OVER    │───────┘
│ (End)        │ Restart
└──────────────┘
```

---

## Transition Function δ (Complete Table)

| Current State | Input | Next State | Condition / Trigger |
|---------------|-------|------------|---------------------|
| MAIN_MENU | Play | DAILY_RULES | `canResume(progress)` = true (valid saved progress) |
| MAIN_MENU | Play | GAME_OVER | `canResume(progress)` = false (fired or completed save) |
| DAILY_RULES | Proceed | EMERGENCY_ROOM | Player clicks "Start First Patient" |
| EMERGENCY_ROOM | Shift Complete | SHIFT_SUMMARY | Quota met OR timer expired (`summaryReady`) |
| SHIFT_SUMMARY | Next Day | DAILY_RULES | Passed shift, not final day (`day < 3`) |
| SHIFT_SUMMARY | Final Result | GAME_OVER | Passed shift, final day (`day === 3`) |
| SHIFT_SUMMARY | Game Over | GAME_OVER | Failed shift |
| GAME_OVER | Restart | MAIN_MENU | Player clicks Restart (progress reset) |

---

## Trace Table 1: Complete Game - Winning Path (All 3 Days Passed)

**Scenario**: Player completes all 3 days with passing accuracy each time.

| Step | Current State | Input | Next State | Day | Shift Result | Accuracy | Quota | Action |
|------|---------------|-------|------------|-----|--------------|----------|-------|--------|
| 0 | — | — | MAIN_MENU | — | — | — | — | Game launches |
| 1 | MAIN_MENU | Play | DAILY_RULES | 1 | — | — | — | Valid saved progress (or new game) |
| 2 | DAILY_RULES | Proceed | EMERGENCY_ROOM | 1 | — | — | — | Day 1 briefing shown |
| 3 | EMERGENCY_ROOM | Shift Complete | SHIFT_SUMMARY | 1 | Passed | 80% | 4/4 | Quota met, accuracy ≥ 70% |
| 4 | SHIFT_SUMMARY | Next Day | DAILY_RULES | 2 | — | — | — | Day 1 passed, not final |
| 5 | DAILY_RULES | Proceed | EMERGENCY_ROOM | 2 | — | — | — | Day 2 briefing shown |
| 6 | EMERGENCY_ROOM | Shift Complete | SHIFT_SUMMARY | 2 | Passed | 85% | 5/5 | Quota met, accuracy ≥ 70% |
| 7 | SHIFT_SUMMARY | Next Day | DAILY_RULES | 3 | — | — | — | Day 2 passed, not final |
| 8 | DAILY_RULES | Proceed | EMERGENCY_ROOM | 3 | — | — | — | Day 3 briefing shown |
| 9 | EMERGENCY_ROOM | Shift Complete | SHIFT_SUMMARY | 3 | Passed | 90% | 5/5 | Quota met, accuracy ≥ 70% |
| 10 | SHIFT_SUMMARY | Final Result | GAME_OVER | 3 | — | — | — | Final day passed |
| 11 | GAME_OVER | Restart | MAIN_MENU | — | — | — | — | Progress reset, game returns to menu |

**Final Result**: GAME_OVER (Completed all 3 days) → Restart → MAIN_MENU

---

## Trace Table 2: Complete Game - Failed Path (Failed on Day 2)

**Scenario**: Player passes Day 1 but fails Day 2.

| Step | Current State | Input | Next State | Day | Shift Result | Accuracy | Quota | Action |
|------|---------------|-------|------------|-----|--------------|----------|-------|--------|
| 0 | — | — | MAIN_MENU | — | — | — | — | Game launches |
| 1 | MAIN_MENU | Play | DAILY_RULES | 1 | — | — | — | New game |
| 2 | DAILY_RULES | Proceed | EMERGENCY_ROOM | 1 | — | — | — | Day 1 briefing |
| 3 | EMERGENCY_ROOM | Shift Complete | SHIFT_SUMMARY | 1 | Passed | 80% | 4/4 | Day 1 passed |
| 4 | SHIFT_SUMMARY | Next Day | DAILY_RULES | 2 | — | — | — | Day 1 not final |
| 5 | DAILY_RULES | Proceed | EMERGENCY_ROOM | 2 | — | — | — | Day 2 briefing |
| 6 | EMERGENCY_ROOM | Shift Complete | SHIFT_SUMMARY | 2 | Failed | 50% | 5/5 | Quota met but accuracy < 70% |
| 7 | SHIFT_SUMMARY | Game Over | GAME_OVER | 2 | — | — | — | Day 2 failed |
| 8 | GAME_OVER | Restart | MAIN_MENU | — | — | — | — | Progress reset |

**Final Result**: GAME_OVER (Failed Day 2) → Restart → MAIN_MENU

---

## Trace Table 3: Complete Game - Failed Path (Failed Day 1)

**Scenario**: Player fails Day 1 immediately.

| Step | Current State | Input | Next State | Day | Shift Result | Accuracy | Quota | Action |
|------|---------------|-------|------------|-----|--------------|----------|-------|--------|
| 0 | — | — | MAIN_MENU | — | — | — | — | Game launches |
| 1 | MAIN_MENU | Play | DAILY_RULES | 1 | — | — | — | New game |
| 2 | DAILY_RULES | Proceed | EMERGENCY_ROOM | 1 | — | — | — | Day 1 briefing |
| 3 | EMERGENCY_ROOM | Shift Complete | SHIFT_SUMMARY | 1 | Failed | 40% | 3/4 | Quota not met AND accuracy < 70% |
| 4 | SHIFT_SUMMARY | Game Over | GAME_OVER | 1 | — | — | — | Day 1 failed |
| 5 | GAME_OVER | Restart | MAIN_MENU | — | — | — | — | Progress reset |

**Final Result**: GAME_OVER (Failed Day 1) → Restart → MAIN_MENU

---

## Trace Table 4: Complete Game - Resume Saved Progress

**Scenario**: Player has saved progress at Day 2, launches game, and resumes.

| Step | Current State | Input | Next State | Day | Action |
|------|---------------|-------|------------|-----|--------|
| 0 | — | — | MAIN_MENU | — | Game launches, loads saved progress |
| 1 | MAIN_MENU | Play | DAILY_RULES | 2 | `canResume(progress)` = true, resumes at saved day |
| 2 | DAILY_RULES | Proceed | EMERGENCY_ROOM | 2 | Day 2 briefing |
| 3 | EMERGENCY_ROOM | Shift Complete | SHIFT_SUMMARY | 2 | Day 2 result |
| 4 | SHIFT_SUMMARY | Next Day | DAILY_RULES | 3 | Day 2 passed |
| 5 | DAILY_RULES | Proceed | EMERGENCY_ROOM | 3 | Day 3 briefing |
| 6 | EMERGENCY_ROOM | Shift Complete | SHIFT_SUMMARY | 3 | Day 3 result |
| 7 | SHIFT_SUMMARY | Final Result | GAME_OVER | 3 | Final day |
| 8 | GAME_OVER | Restart | MAIN_MENU | — | Progress reset |

**Final Result**: GAME_OVER → Restart → MAIN_MENU

---

## State Properties

| Property | Description |
|----------|-------------|
| **Deterministic** | Every state + input has exactly one next state |
| **Reachable** | All 5 states are reachable from MAIN_MENU |
| **Terminating** | GAME_OVER is reachable from all paths (via Restart, game loops) |
| **No Dead State** | Unlike the patient DFA, there is no trap state; every state has a valid exit |
| **Cyclic** | GAME_OVER → Restart → MAIN_MENU creates a game loop |

---

## Game Flow Data Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    GAME STATE (App.jsx)                     │
├─────────────────────────────────────────────────────────────┤
│ view: VIEWS.MAIN_MENU | DAILY_RULES | EMERGENCY_ROOM       │
│       | SHIFT_SUMMARY | GAME_OVER                              │
│ progress: { currentDay, totalScore, completedShifts,       │
│           isEmployed }                                       │
│ lastShift: { day, stats }                                   │
│ shiftService: { timer, quota, accuracy, patientsProcessed } │
└─────────────────────────────────────────────────────────────┘
```

### Data Persistence (localStorage)

| Key | Value | Purpose |
|-----|-------|---------|
| `patientsplease_progress` | JSON object | Saved progress: currentDay, totalScore, completedShifts, isEmployed |

---

## View-to-Component Mapping

| View | Component | File |
|------|-----------|------|
| MAIN_MENU | MainMenu | `src/pages/MainMenu.jsx` |
| DAILY_RULES | DailyRules | `src/pages/DailyRules.jsx` |
| EMERGENCY_ROOM | EmergencyRoom | `src/pages/EmergencyRoom.jsx` |
| SHIFT_SUMMARY | ShiftSummary | `src/components/ShiftSummary.jsx` |
| GAME_OVER | GameOver | `src/pages/GameOver.jsx` |

---

## Complete Game Transition Summary

| From State | To State | Trigger | Condition |
|------------|----------|---------|-----------|
| MAIN_MENU | DAILY_RULES | Play | Valid saved progress OR new game |
| MAIN_MENU | GAME_OVER | Play | Fired or completed save (no valid resume) |
| DAILY_RULES | EMERGENCY_ROOM | Proceed | Player clicks "Start First Patient" |
| EMERGENCY_ROOM | SHIFT_SUMMARY | Shift End | Quota met OR timer expired |
| SHIFT_SUMMARY | DAILY_RULES | Next Day | Passed, not final day |
| SHIFT_SUMMARY | GAME_OVER | Final Result | Passed, final day |
| SHIFT_SUMMARY | GAME_OVER | Game Over | Failed shift |
| GAME_OVER | MAIN_MENU | Restart | Progress reset to defaults |

This complete game DFA shows how the entire Patients Please application flows from entry to termination, with the shift queue DFA (previous section) operating within each EMERGENCY_ROOM state, and the patient triage DFA (first section) operating within each patient decision.

---

# Appendix: Detailed Trace Tables - Day 2 & Day 3 (4-Column Format)

## Day 2 DFA - Detailed Trace Tables (Alphabet: 6 symptoms)

### Day 2 Definition
- **Alphabet (Σ)**: `{COUGH, FEVER, SORE_THROAT, CHEST_PAIN, FRACTURE, BURNS}`
- **States**: 2⁶ + 1 = 65 states
- **Rules** (top-to-bottom):
  1. BURNS → REFERRED
  2. FEVER + COUGH → URGENT
  3. SORE_THROAT + FEVER → INPATIENT
  4. CHEST_PAIN + COUGH → INPATIENT
  5. CHEST_PAIN → URGENT
  6. FRACTURE → URGENT
  7. (default) → OUTPATIENT

### Trace Table D2-1: [FEVER, COUGH] → URGENT (Policy Change from Day 1)

| Step | Input Read | Current State | Next State |
|------|------------|---------------|------------|
| 0 | — | START | START |
| 1 | FEVER | START | FEVER |
| 2 | COUGH | FEVER | FEVER+COUGH |

**Final Output**: URGENT (Rule 2 matched)

---

### Trace Table D2-2: [CHEST_PAIN, COUGH] → INPATIENT

| Step | Input Read | Current State | Next State |
|------|------------|---------------|------------|
| 0 | — | START | START |
| 1 | CHEST_PAIN | START | CHEST_PAIN |
| 2 | COUGH | CHEST_PAIN | CHEST_PAIN+COUGH |

**Final Output**: INPATIENT (Rule 4 matched)

---

### Trace Table D2-3: [CHEST_PAIN] → URGENT

| Step | Input Read | Current State | Next State |
|------|------------|---------------|------------|
| 0 | — | START | START |
| 1 | CHEST_PAIN | START | CHEST_PAIN |

**Final Output**: URGENT (Rule 5 matched)

---

### Trace Table D2-4: [FRACTURE] → URGENT

| Step | Input Read | Current State | Next State |
|------|------------|---------------|------------|
| 0 | — | START | START |
| 1 | FRACTURE | START | FRACTURE |

**Final Output**: URGENT (Rule 6 matched)

---

### Trace Table D2-5: [BURNS] → REFERRED

| Step | Input Read | Current State | Next State |
|------|------------|---------------|------------|
| 0 | — | START | START |
| 1 | BURNS | START | BURNS |

**Final Output**: REFERRED (Rule 1 matched)

---

### Trace Table D2-6: [SORE_THROAT, FEVER] → INPATIENT (Same as Day 1)

| Step | Input Read | Current State | Next State |
|------|------------|---------------|------------|
| 0 | — | START | START |
| 1 | SORE_THROAT | START | SORE_THROAT |
| 2 | FEVER | SORE_THROAT | SORE_THROAT+FEVER |

**Final Output**: INPATIENT (Rule 3 matched)

---

### Trace Table D2-7: [COUGH, SORE_THROAT] → OUTPATIENT (Default)

| Step | Input Read | Current State | Next State |
|------|------------|---------------|------------|
| 0 | — | START | START |
| 1 | COUGH | START | COUGH |
| 2 | SORE_THROAT | COUGH | COUGH+SORE_THROAT |

**Final Output**: OUTPATIENT (No rule matched)

---

### Trace Table D2-8: [FEVER, COUGH, HEADACHE] → DEAD → REFERRED (Unknown Symptom)

| Step | Input Read | Current State | Next State |
|------|------------|---------------|------------|
| 0 | — | START | START |
| 1 | FEVER | START | FEVER |
| 2 | COUGH | FEVER | FEVER+COUGH |
| 3 | HEADACHE | FEVER+COUGH | DEAD |

**Final Output**: REFERRED (HEADACHE ∉ Σ → DEAD trap state)

---

## Day 3 DFA - Detailed Trace Tables (Alphabet: 8 symptoms)

### Day 3 Definition
- **Alphabet (Σ)**: `{COUGH, FEVER, SORE_THROAT, CHEST_PAIN, FRACTURE, BURNS, RASH, UNCONSCIOUS}`
- **States**: 2⁸ + 1 = 257 states
- **Rules** (top-to-bottom):
  1. UNCONSCIOUS → EMERGENCY
  2. FEVER + RASH → QUARANTINE
  3. BURNS → REFERRED
  4. FEVER + COUGH → URGENT
  5. SORE_THROAT + FEVER → INPATIENT
  6. CHEST_PAIN + COUGH → QUARANTINE (Policy change from Day 2)
  7. CHEST_PAIN → URGENT
  8. FRACTURE → URGENT
  9. (default) → OUTPATIENT

---

### Trace Table D3-1: [UNCONSCIOUS] → EMERGENCY (New Department)

| Step | Input Read | Current State | Next State |
|------|------------|---------------|------------|
| 0 | — | START | START |
| 1 | UNCONSCIOUS | START | UNCONSCIOUS |

**Final Output**: EMERGENCY (Rule 1 matched)

---

### Trace Table D3-2: [FEVER, RASH] → QUARANTINE (New Department)

| Step | Input Read | Current State | Next State |
|------|------------|---------------|------------|
| 0 | — | START | START |
| 1 | FEVER | START | FEVER |
| 2 | RASH | FEVER | FEVER+RASH |

**Final Output**: QUARANTINE (Rule 2 matched)

---

### Trace Table D3-3: [CHEST_PAIN, COUGH] → QUARANTINE (Policy Change from Day 2)

| Step | Input Read | Current State | Next State |
|------|------------|---------------|------------|
| 0 | — | START | START |
| 1 | CHEST_PAIN | START | CHEST_PAIN |
| 2 | COUGH | CHEST_PAIN | CHEST_PAIN+COUGH |

**Final Output**: QUARANTINE (Rule 6 matched; was INPATIENT on Day 2)

---

### Trace Table D3-4: [BURNS] → REFERRED (Persisted)

| Step | Input Read | Current State | Next State |
|------|------------|---------------|------------|
| 0 | — | START | START |
| 1 | BURNS | START | BURNS |

**Final Output**: REFERRED (Rule 3 matched)

---

### Trace Table D3-5: [FEVER, COUGH] → URGENT (Persisted Policy)

| Step | Input Read | Current State | Next State |
|------|------------|---------------|------------|
| 0 | — | START | START |
| 1 | FEVER | START | FEVER |
| 2 | COUGH | FEVER | FEVER+COUGH |

**Final Output**: URGENT (Rule 4 matched; was INPATIENT on Day 1)

---

### Trace Table D3-6: [SORE_THROAT, FEVER] → INPATIENT (Persisted)

| Step | Input Read | Current State | Next State |
|------|------------|---------------|------------|
| 0 | — | START | START |
| 1 | SORE_THROAT | START | SORE_THROAT |
| 2 | FEVER | SORE_THROAT | SORE_THROAT+FEVER |

**Final Output**: INPATIENT (Rule 5 matched; unchanged from Day 1)

---

### Trace Table D3-7: [CHEST_PAIN] → URGENT (Persisted)

| Step | Input Read | Current State | Next State |
|------|------------|---------------|------------|
| 0 | — | START | START |
| 1 | CHEST_PAIN | START | CHEST_PAIN |

**Final Output**: URGENT (Rule 7 matched)

---

### Trace Table D3-8: [FRACTURE] → URGENT (Persisted)

| Step | Input Read | Current State | Next State |
|------|------------|---------------|------------|
| 0 | — | START | START |
| 1 | FRACTURE | START | FRACTURE |

**Final Output**: URGENT (Rule 8 matched)

---

### Trace Table D3-9: [FEVER, RASH, COUGH] → QUARANTINE (Extra symptom doesn't change)

| Step | Input Read | Current State | Next State |
|------|------------|---------------|------------|
| 0 | — | START | START |
| 1 | FEVER | START | FEVER |
| 2 | RASH | FEVER | FEVER+RASH |
| 3 | COUGH | FEVER+RASH | FEVER+RASH+COUGH |

**Final Output**: QUARANTINE (Rule 2 matched at Step 2; adding COUGH doesn't change)

---

### Trace Table D3-10: [COUGH, SORE_THROAT] → OUTPATIENT (Default)

| Step | Input Read | Current State | Next State |
|------|------------|---------------|------------|
| 0 | — | START | START |
| 1 | COUGH | START | COUGH |
| 2 | SORE_THROAT | COUGH | COUGH+SORE_THROAT |

**Final Output**: OUTPATIENT (No rule matched)

---

### Trace Table D3-11: [FEVER, COUGH, HEADACHE] → DEAD → REFERRED (Unknown Symptom)

| Step | Input Read | Current State | Next State |
|------|------------|---------------|------------|
| 0 | — | START | START |
| 1 | FEVER | START | FEVER |
| 2 | COUGH | FEVER | FEVER+COUGH |
| 3 | HEADACHE | FEVER+COUGH | DEAD |

**Final Output**: REFERRED (HEADACHE ∉ Σ → DEAD trap state)

---

## Cross-Day Comparison: Same Input, Different Outputs

### [FEVER, COUGH] Across Days

| Step | Day 1 State | Day 1 Output | Day 2 State | Day 2 Output | Day 3 State | Day 3 Output |
|------|-------------|--------------|-------------|--------------|-------------|--------------|
| 0 | START | OUTPATIENT | START | OUTPATIENT | START | OUTPATIENT |
| 1 | FEVER | OUTPATIENT | FEVER | OUTPATIENT | FEVER | OUTPATIENT |
| 2 | FEVER+COUGH | **INPATIENT** | FEVER+COUGH | **URGENT** | FEVER+COUGH | **URGENT** |

---

### [CHEST_PAIN, COUGH] Across Days

| Step | Day 1 State | Day 1 Output | Day 2 State | Day 2 Output | Day 3 State | Day 3 Output |
|------|-------------|--------------|-------------|--------------|-------------|--------------|
| 0 | START | OUTPATIENT | START | OUTPATIENT | START | OUTPATIENT |
| 1 | CHEST_PAIN | OUTPATIENT | CHEST_PAIN | URGENT | CHEST_PAIN | URGENT |
| 2 | CHEST_PAIN+COUGH | OUTPATIENT | CHEST_PAIN+COUGH | **INPATIENT** | CHEST_PAIN+COUGH | **QUARANTINE** |

---

### [BURNS] Across Days

| Step | Day 1 State | Day 1 Output | Day 2 State | Day 2 Output | Day 3 State | Day 3 Output |
|------|-------------|--------------|-------------|--------------|-------------|--------------|
| 0 | START | OUTPATIENT | START | OUTPATIENT | START | OUTPATIENT |
| 1 | BURNS | OUTPATIENT | BURNS | **REFERRED** | BURNS | **REFERRED** |

---

### [UNCONSCIOUS] Across Days

| Step | Day 1 State | Day 1 Output | Day 2 State | Day 2 Output | Day 3 State | Day 3 Output |
|------|-------------|--------------|-------------|--------------|-------------|--------------|
| 0 | START | OUTPATIENT | START | OUTPATIENT | START | OUTPATIENT |
| 1 | UNCONSCIOUS | DEAD | UNCONSCIOUS | DEAD | UNCONSCIOUS | **EMERGENCY** |

---

## Summary: All Trace Tables in This Document

| Section | Trace Tables | Format |
|---------|-------------|--------|
| Day 1 Patient DFA | 6 tables | 5 columns (includes Output) |
| Day 2 Patient DFA | 8 tables | **4 columns** (Step, Input Read, Current State, Next State) |
| Day 3 Patient DFA | 11 tables | **4 columns** |
| Cross-Day Comparison | 4 tables | 4 columns per day |
| Shift Queue DFA | 5 tables | Extended columns |
| Complete Game DFA | 4 tables | Extended columns |

Total: **38 trace tables** covering all automata in the project.