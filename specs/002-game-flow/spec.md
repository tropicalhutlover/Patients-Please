# Feature Specification: Game Flow

**Feature Branch**: `002-game-flow`

**Created**: 2026-11-20

**Status**: Draft

**Input**: User description: "Read and analyze @docs/game_flow.md and create a plan before implementing, the spec title would be 'game-flow'"

## Clarifications

### Session 2026-11-20

- Q: When the player confirms "cancel game" mid-shift, what should happen to their saved progress? → A: Keep progress — confirming cancel returns to the Main Menu as a soft exit; Play then resumes the same day with a fresh shift. Cancel is neither a firing nor a reset.
- Q: On which screens should the Cancel Game button appear? → A: Emergency Room only, shown while a shift is active; other screens are unchanged.
- Q: While the cancel-or-continue confirmation is open, should the shift timer keep counting down? → A: Pause the timer while the confirmation is open; resume it if the player chooses to continue.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Enter the game from the Main Menu (Priority: P1)

When the game loads, the player sees a Main Menu with the game title, a Play button, and an About option, all centered on the screen. Selecting Play begins or resumes the game and takes the player into the Emergency Room.

**Why this priority**: The Main Menu is the only way into the game. Without it, the player cannot start a session, and none of the other pages can be reached.

**Independent Test**: Launch the app, confirm the Main Menu is shown with the title, Play, and About centered, then select Play and confirm the game enters the Emergency Room.

**Acceptance Scenarios**:

1. **Given** the application has just loaded, **When** the Main Menu is displayed, **Then** the game title, Play button, and About option are visible and centered.
2. **Given** the Main Menu is displayed, **When** the player selects Play, **Then** the game enters the Emergency Room.
3. **Given** valid saved progress exists, **When** the player selects Play, **Then** the game resumes at the saved day instead of starting over.

---

### User Story 2 - Work a shift in the Emergency Room (Priority: P1)

The Emergency Room is the main play area. The player acts as a triage nurse, reviews the current patient's information, consults the available rules and handbook, and submits a department decision. The page then shows the outcome and lets the player continue to the next patient until the shift ends.

**Why this priority**: This is the core gameplay experience. The Main Menu only exists to bring the player here.

**Independent Test**: Start the game, confirm the Emergency Room shows the current day and a patient, submit a decision, and confirm feedback appears and the next patient can be loaded.

**Acceptance Scenarios**:

1. **Given** the player enters the Emergency Room, **When** the page loads, **Then** the current day, patient information, rules/handbook access, and decision controls are available.
2. **Given** a patient is under review, **When** the player submits a department decision, **Then** the result of the decision is shown before the next patient is presented.
3. **Given** a patient with a known correct department, **When** the player submits the correct decision, **Then** the result confirms the decision; **When** the player submits an incorrect decision, **Then** the result shows a citation.
4. **Given** the player has processed the required patients for the shift, **When** the shift ends, **Then** the player is taken to the shift result view.

---

### User Story 3 - Learn about the game from the Main Menu (Priority: P2)

The player selects About from the Main Menu to read a short explanation of the game, its objective, how to play, and the educational disclaimer. Closing About returns the player to the Main Menu without affecting progress.

**Why this priority**: About helps new players understand the simulation, but it is not required to play a shift.

**Independent Test**: Open About from the Main Menu, confirm the description, instructions, and disclaimer are visible, close it, and confirm the Main Menu is still available.

**Acceptance Scenarios**:

1. **Given** the Main Menu is displayed, **When** the player selects About, **Then** the About content is shown over or alongside the Main Menu.
2. **Given** About is open, **When** the player closes it, **Then** the Main Menu is restored and saved progress is unchanged.

---

### User Story 4 - See a consistent visual theme (Priority: P2)

Every page uses the same four-color theme: a white background, cream component surfaces, pink accent buttons, and black text, icons, and borders. The Main Menu is centered, and the Emergency Room stays readable and usable on mobile, tablet, and desktop screens.

**Why this priority**: The theme gives the game a consistent identity and keeps information readable. Inconsistent screens make the game feel unfinished.

**Independent Test**: Visit the Main Menu, About, Emergency Room, and shift result screens at mobile, tablet, and desktop widths and confirm the palette, centering, and readability hold.

**Acceptance Scenarios**:

1. **Given** any primary game screen, **When** it is displayed, **Then** the background is white, component surfaces are cream, action buttons are pink, and text, icons, and borders are black.
2. **Given** the Main Menu, **When** it is viewed at mobile, tablet, or desktop width, **Then** its content remains centered and every control is reachable.
3. **Given** the Emergency Room, **When** it is viewed at mobile, tablet, or desktop width, **Then** patient information and decision controls remain readable without horizontal scrolling.
4. **Given** a primary button, **When** the player hovers over it or focuses it with the keyboard, **Then** the button shows a visible state change.

---

### User Story 5 - Move through the complete game flow (Priority: P2)

The player can move from the Main Menu through a day's briefing, play the shift in the Emergency Room, review the shift result, continue to the next day after a pass, and reach the end-of-game screen after a failure or after the final day. Restarting resets progress and returns the player to the Main Menu.

**Why this priority**: The pages must connect into a complete loop. Without clear transitions, the player can get stuck or lose progress.

**Independent Test**: Start a game, complete a shift, confirm the result view appears, follow both the next-day and failure paths, and confirm restart returns to the Main Menu with reset progress.

**Acceptance Scenarios**:

1. **Given** the player starts a new day, **When** the Emergency Room opens, **Then** the day's rules are presented before the first patient.
2. **Given** a shift has ended, **When** the result is shown, **Then** a pass offers the next day and a failure leads to the end-of-game screen showing the final score.
3. **Given** the end-of-game screen, **When** the player restarts, **Then** progress is reset and the Main Menu is shown.
4. **Given** the player passes the final day, **When** the game ends, **Then** a completion result with the final score and a route back to the Main Menu is shown.
5. **Given** saved progress exists, **When** the player moves between the Main Menu, About, the day's rules, the Emergency Room, and the shift result, **Then** saved progress remains unchanged.
6. **Given** the Emergency Room is active, **When** the player selects Cancel Game and confirms cancel, **Then** the Main Menu appears with saved progress unchanged; **When** the player instead selects continue, **Then** the shift resumes with the current patient, decision state, and stats intact.

### Edge Cases

- **Saved progress exists**: Play resumes the saved day; it does not restart the game.
- **Saved progress is missing, corrupted, or unavailable**: The game starts a new game at Day 1 with default progress and does not crash.
- **Page is refreshed during a shift**: The game returns to a safe point, such as the Main Menu or the start of the current day, without corrupting saved progress.
- **About is opened while progress exists**: Opening and closing About does not reset or change saved progress.
- **Very narrow screen**: The Main Menu stays centered, controls stack or wrap, and no horizontal scrolling appears.
- **Failed shift**: The player is taken to the end-of-game screen, and restarting resets progress and returns to the Main Menu.
- **Final day passed**: The game shows a completion result with the final score rather than a "fired" message.
- **Cancel confirmed mid-shift**: The in-progress shift is discarded, saved progress is untouched, and returning via Play starts the current day over with a fresh shift.
- **Cancel declined (Continue), or Escape pressed on the confirmation**: The confirmation closes, the shift resumes exactly as it was with the current patient, decision state, and stats preserved, and the paused timer resumes from where it stopped.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The application MUST open on the Main Menu every time it is launched.
- **FR-002**: The Main Menu MUST display the game title, a Play button, and an About option, centered in the viewport.
- **FR-003**: Selecting Play MUST take the player into the game, starting a new game when no valid saved progress exists and resuming saved progress otherwise.
- **FR-004**: Selecting About MUST show the game's description, objective, how-to-play guidance, and educational disclaimer without leaving the Main Menu.
- **FR-005**: The player MUST be able to close About and return to the Main Menu without losing saved progress.
- **FR-006**: The Emergency Room MUST be the primary gameplay page and MUST show the current day, patient information, rules/handbook access, decision controls, and decision feedback.
- **FR-007**: The Emergency Room MUST preserve the game's existing triage rules and decision outcomes; this feature changes the page flow and presentation, not the evaluation logic.
- **FR-008**: The game MUST present the day's rules before the first patient when a new day begins.
- **FR-009**: The Emergency Room MUST lead to a shift result view when the shift ends, showing the outcome and the next available action.
- **FR-010**: A passed shift MUST offer the next day, and a failed shift MUST lead to the end-of-game screen.
- **FR-011**: The end-of-game screen MUST show the final score, reflect whether the player was fired or completed all days, and offer a restart.
- **FR-012**: Restarting from the end-of-game screen MUST reset saved progress and return the player to the Main Menu.
- **FR-013**: All primary game screens MUST use the four-color palette: white background, cream component surfaces, pink accent buttons, and black text, icons, and borders.
- **FR-014**: Action buttons MUST use the pink accent color and MUST show clear hover and keyboard-focus states.
- **FR-015**: The Main Menu MUST remain centered and readable at mobile, tablet, and desktop widths.
- **FR-016**: The Emergency Room MUST remain usable without horizontal scrolling at mobile, tablet, and desktop widths.
- **FR-017**: Moving between the Main Menu, About, the day's rules, the Emergency Room, and the shift result MUST NOT reset or corrupt saved progress unless the player explicitly restarts.
- **FR-018**: While a shift is active in the Emergency Room, the player MUST be able to select a Cancel Game action that asks whether to cancel the game or continue; the shift timer MUST pause while the confirmation is open; confirming cancel MUST return the player to the Main Menu while keeping saved progress intact (Play then resumes the same day with a fresh shift), and choosing continue MUST resume the current shift and timer unchanged.

### Key Entities *(include if feature involves data)*

- **Main Menu**: The entry screen containing the game title, Play, and About.
- **About Content**: The game description, objective, how-to-play guidance, and educational disclaimer.
- **Emergency Room**: The primary gameplay page containing the current day, patient under review, rules/handbook access, decision controls, feedback, and shift progress.
- **Shift Result**: The end-of-shift view containing the outcome and the next available action.
- **End-of-Game Result**: The final screen containing the outcome, final score, and restart action.
- **Saved Progress**: The player's current day, total score, completed shifts, and employment status.
- **Visual Theme**: The four-color palette applied to backgrounds, surfaces, primary buttons, text, icons, and borders.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A new player can identify the game title and start a session within 10 seconds using no more than two interactions.
- **SC-002**: 100% of primary game screens use the defined palette for their background, main surfaces, primary buttons, and text/borders; no legacy dark-theme surfaces remain.
- **SC-003**: A player can open About, read the game description and disclaimer, and return to the Main Menu in under 10 seconds.
- **SC-004**: Play resumes valid saved progress in 100% of tested cases; starting from Day 1 occurs only when no valid progress exists or after an explicit restart.
- **SC-005**: A tester can traverse the full flow — Main Menu, day rules, Emergency Room, shift result, next day or end-of-game, restart — without reaching a dead end or requiring developer assistance.
- **SC-006**: The Main Menu remains centered and the Emergency Room has no horizontal scrolling at 360 px, 768 px, and 1280 px widths.
- **SC-007**: All primary controls are reachable by keyboard and show a visible focus state.
- **SC-008**: A first-time player can locate the Play button and enter the Emergency Room on the first attempt.

## Assumptions

- The Main Menu is the initial screen on every launch. Play resumes valid saved progress; a separate "New Game" control is out of scope for this feature.
- About is a dismissible overlay or panel on the Main Menu, not a separate page.
- The Emergency Room replaces or contains the existing triage desk view; the game's current triage rules, validation, and scoring remain unchanged.
- The day's rules briefing, shift result, and end-of-game screens remain part of the flow and adopt the same theme. The briefing may appear as an initial state of the Emergency Room or as a step before it; the order is what matters.
- The four palette colors are the primary theme. Additional colors are limited to transient success or error feedback and must remain legible.
- The game remains single-player and frontend-only; no backend, account, or network features are added.
- Desktop and laptop screens are the primary target, but the layout must also support mobile and tablet widths without overflow.
- "Welcome Screen: Main game title" means the title is shown directly on the Main Menu; no timed splash screen is required.
- No new sound effects, animations, or gameplay mechanics are required by this feature.
