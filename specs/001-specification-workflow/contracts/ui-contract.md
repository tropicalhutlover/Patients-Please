# UI Contract: Patients Please Triage Feature

**Feature**: Patients Please Triage Specification  
**Date**: 2026-11-20  
**Source**: `specs/001-specification-workflow/spec.md`

## Overview

The Patients Please game exposes a single-player web UI through which a hospital triage nurse inspects patients and makes department assignment decisions. This contract documents the player-facing screens, interactions, and feedback patterns. It is technology-agnostic (no React, PixiJS, or framework specifics).

## Screens

### Main Menu
- **Entry point**: Application launch.
- **Actions**: Start Game.
- **Output**: Transitions to Day 1 shift start.

### Daily Rules Screen
- **Triggered**: At the start of each shift.
- **Displays**: Daily hospital guidelines, triage rules, and active departments for the day.
- **Actions**: Proceed to first patient.

### Triage Desk
- **Triggered**: When a patient arrives.
- **Displays**: Patient document file (name, age, patient ID, symptoms, medical history), patient sprite, speech bubble.
- **Actions**: Open Documents (view patient file), Open Handbook (view medical reference), Stamp Decision (select department).
- **Feedback**: Visual desk effects, stamp drag/drop, patient walk-in/walk-out animation.

### Medical Handbook
- **Triggered**: Player opens handbook during inspection.
- **Displays**: Symptom criteria, condition references, standardized patient ID format rules.
- **Actions**: Look up symptom or ID rule, close handbook.

### Shift Summary
- **Triggered**: Shift ends (timer expired or quota met).
- **Displays**: Accuracy percentage, correct/citation counts, pass/fail status, grade.
- **Actions**: Proceed to next day (if passed) or Game Over (if failed).

### Game Over
- **Triggered**: Shift failed (accuracy < 70% or quota not met).
- **Displays**: Final score.
- **Actions**: Restart game.

## Interactions

| Interaction | Trigger | Expected Outcome |
|---|---|---|
| Start Game | Main menu | Day 1 begins, Daily Rules screen shown |
| Open Documents | Patient file button | Patient details (ID, age, symptoms, history) displayed |
| Open Handbook | Handbook button | Medical reference content displayed |
| Stamp Decision | Department selection | Decision recorded, DFA/Rx validation runs, feedback shown |
| Patient Walk-out | After decision | Patient sprite exits desk, queue advances |
| Shift End | Timer zero or quota met | Shift Summary displayed |
| Next Day | Passed shift | DayNumber increments, new Daily Rules screen |
| Game Over | Failed shift | Final score shown, restart option |

## Feedback Patterns

- **Approved**: Visual and audio success feedback when decision matches DFA/Rx validation and ID format is valid.
- **Citation**: Visual and audio error feedback with mismatch reason when decision is incorrect or ID format is invalid.
- **Shift Result**: Pass/fail status with accuracy percentage at shift end.

## Constraints

- Single-player only; no multiplayer or real-time coordination.
- Desktop/laptop optimized; mobile not a primary target for MVP.
- No backend API calls; all logic runs client-side.
- Progress persisted in browser localStorage only.
