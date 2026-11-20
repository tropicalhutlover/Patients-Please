# Research: Patients Please Triage Feature

**Feature**: Patients Please Triage Specification  
**Date**: 2026-11-20  
**Source**: `specs/001-specification-workflow/spec.md` and `.specify/memory/constitution.md`

## Decisions

### Decision: DFA engine implemented as a plain JavaScript module under `apps/frontend/src/lib/dfa-engine.js`

**Rationale**: The constitution (Principle II) requires a DFA engine with Regex ID validation following @docs/automata_concepts.md. A plain JS module keeps the automaton logic separable from React UI components, aligns with the MVC architecture (Principle IV), and is directly testable with Vitest without React rendering.

**Alternatives considered**:
- Embedding DFA logic inside React components: rejected because it couples automaton logic to UI, making unit testing harder and violating separation of concerns.
- Implementing DFA as a separate web worker: rejected because the state set is small (129 states) and synchronous evaluation is fast enough; a web worker adds complexity without benefit.

### Decision: PixiJS used for WebGL canvas rendering of patient animations and desk interactions

**Rationale**: The tech stack (`docs/tech_stack.md`) designates PixiJS as the rendering engine for WebGL canvas rendering, interactive patient animations, visual desk effects, and stamp drag/drop. PixiJS native pointer events handle canvas dragging cleanly.

**Alternatives considered**:
- Pure CSS/React DOM rendering: rejected because it cannot efficiently handle the canvas-based patient sprite animations and drag/drop desk effects described in the game design.
- Three.js: rejected because the game is 2D, not 3D; Three.js adds unnecessary overhead.

### Decision: Drag-and-drop handled by PixiJS native pointer events rather than ReactDND/dnd-kit

**Rationale**: The tech stack notes `@dnd-kit`/`dnd-kit` and PixiJS native events as options, with PixiJS native events preferred for canvas dragging since all drag interactions occur on the PixiJS canvas layer. Using ReactDND for the canvas layer would add redundant complexity.

**Alternatives considered**:
- `@dnd-kit/core` for React UI layers: could be used for non-canvas UI drag interactions, but the core stamp/desk drag interactions are canvas-based and handled by PixiJS.

### Decision: Game state persisted via browser localStorage

**Rationale**: The constitution (Principle I and V) states the MVP runs as a standalone web app with localStorage for save progress and performance records. No backend or cloud storage is in scope.

**Alternatives considered**:
- IndexedDB: rejected because localStorage is sufficient for the MVP's modest save data (current day, score, completed shifts) and has simpler API surface.
- Backend API persistence: rejected per Principle I (frontend-only, blank backend placeholder).

### Decision: Testing with Vitest for frontend; backend placeholder tests use Vitest + Supertest

**Rationale**: Vitest is the approved testing dependency in `docs/tech_stack.md` and `package.json`. Supertest is approved for backend HTTP API tests but applies only to the placeholder backend (not implemented in MVP).

**Alternatives considered**:
- Jest: rejected because Vitest is already configured and approved in the project.
- React Testing Library: deferred per `docs/tech_stack.md` and AGENTS.md constraints.

### Decision: 3-day rulebook progression hardcoded per @docs/automata_concepts.md

**Rationale**: Day 1 (inpatient/outpatient), Day 2 (adds urgent/referred), Day 3 (adds emergency/quarantine). Pre-scripted rulebooks guarantee reproducible DFA test cases for grading (Principle V).

**Alternatives considered**:
- Procedurally generated daily rulebooks: rejected because reproducibility is required for grading; the infinite outbreak engine is deferred.

## Unresolved Items

None. All Technical Context fields were resolved from the constitution and tech stack docs. No `[NEEDS CLARIFICATION]` markers remain.
