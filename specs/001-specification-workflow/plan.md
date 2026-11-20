# Implementation Plan: Patients Please Triage Feature

**Branch**: `001-specification-workflow` | **Date**: 2026-11-20 | **Spec**: `specs/001-specification-workflow/spec.md`

**Input**: Feature specification from `specs/001-specification-workflow/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command; its definition describes the execution workflow.

## Summary

Implement the Patients Please hospital triage game as a frontend-only web application. Players inspect patient documents, cross-reference symptoms in a medical handbook, assign departments, and have decisions validated by a DFA engine with Regex ID validation. Progress persists in browser localStorage across 3 scripted days. The backend folder remains a blank placeholder per the frontend-only constitution.

## Technical Context

**Language/Version**: JavaScript (ESModule)

**Primary Dependencies**: React, ReactDOM, PixiJS, Vitest, Tailwind CSS, @tailwindcss/vite, ESLint; optional additive MUI (@mui/material, @mui/icons-material, @emotion/react, @emotion/styled), marzipano

**Storage**: Browser localStorage (MVP); no database or backend storage

**Testing**: Vitest (frontend); Vitest + Supertest (backend placeholder tests only)

**Target Platform**: Modern web browsers (Chrome, Edge, Firefox); desktop and laptop screens optimized

**Project Type**: Web application (frontend-only, single-player)

**Performance Goals**: Shift timer of 180 seconds; smooth PixiJS canvas animations for patient walk-in/walk-out; responsive UI on desktop viewports

**Constraints**: Frontend-only — no backend files, servers, or database code in MVP; blank `apps/backend` placeholder only; single-player; predefined patient profiles and 3-day rulebook sets; educational simulation (not real medical diagnosis)

**Scale/Scope**: Single player; limited predefined patient profiles and departments; pre-scripted 3-day rulebook sets; developed by 4-member team over 3-to-4-week sprint

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Constitution Principle | Gate Requirement | Status |
|---|---|---|
| I. Frontend-Only Tech Stack with Backend Placeholder | No backend files, servers, database code, or API routes created in MVP; `apps/backend` remains a blank placeholder | PASS |
| II. DFA-Driven Automata Evaluation (Core Game Rule) | DFA engine with Regex ID validation evaluates patient decisions; DFA follows @docs/automata_concepts.md (Σ, Q, q₀, δ, F, day progression) | PASS |
| III. User Manual Compliance | Player flows match @docs/user_manual.md (getting started, initial input, system operation, expected output, troubleshooting) | PASS |
| IV. MVC Architecture and Folder Conventions | Frontend owns all UI/assets; `apps/frontend/src/lib/catalog.json` for tour content; media under `apps/frontend/public/panoramas/<location-slug>/` | PASS |
| V. MVP Scope and Deferred Features | Single-player, localStorage persistence, 3-day rulebook; deferred features (branching interrogation, facility view, cloud persistence, outbreak engine) not included | PASS |

All gates pass. No violations to justify. Complexity Tracking section omitted.

## Project Structure

### Documentation (this feature)

```text
specs/001-specification-workflow/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
apps/
├── backend/                      # Blank placeholder (Principle I - frontend-only, no files created)
└── frontend/
    ├── public/
    │   └── panoramas/            # Panorama tiles, gallery images, narration audio per <location-slug>
    ├── src/
    │   ├── components/           # React UI components (Tailwind primary; MUI surfaces here if used)
    │   ├── lib/
    │   │   ├── catalog.json      # Tour content
    │   │   ├── dfa-engine.js     # DFA automaton evaluation (Principle II)
    │   │   ├── regex-validator.js# Patient ID and document format validation
    │   │   ├── rulebook.js       # Daily triage rules and active departments (3-day progression)
    │   │   ├── patient.js        # Patient profile generation and data
    │   │   ├── storage.js        # localStorage persistence (Principle V)
    │   │   └── index.css         # Tailwind design tokens
    │   ├── pages/                # Route-level views (main menu, triage desk, handbook, shift summary, game over)
    │   ├── services/             # Game loop, shift timer, scoring, day progression
    │   ├── App.jsx               # Application root
    │   └── main.jsx              # Entry point
    ├── tests/                    # Vitest unit tests
    ├── index.html
    ├── vite.config.js
    └── package.json
```

**Structure Decision**: Web application structure under `apps/frontend/`, following the MVC convention and `docs/tech_stack.md` sample folder layout. `apps/backend/` remains a blank placeholder with no source files. Tour content and media follow the paths specified in Principle IV. The DFA engine, Regex validator, rulebook, patient data, and storage modules live under `apps/frontend/src/lib/` as plain JavaScript modules, keeping business logic separable from UI components.

## Complexity Tracking

> Not applicable — Constitution Check passed with no violations. No justification required.
