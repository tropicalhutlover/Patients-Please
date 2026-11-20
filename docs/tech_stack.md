# Patients, Please! Tech Stack

This document is used for establishing the tech stack, foundational tools, core system architecture, and checking for dependencies in the project.

## Tech Stack: React-only Frontend

**React-Only!**: The core tech stack to be used in the codebase. Check if the programming languages, applications, and tools are aligned in the project.

| Domain           | Technology            | Reason                                                                                                      |
| :--------------- | :-------------------- | :---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend         | React + Vite          | For building the modern User Interface (UI).                                                                |
| Rendering Engine | PixiJS                | Ideal for WebGL canvas rendering, interactive patient animations, visual desk effects, and stamp drag/drop. |
| Drag & Drop      | ReactDND / dnd-kit    | pxlkit                                                                                                      | Use @dnd-kit or PixiJS Native Events (Drop pxlkit): pxlkit was listed redundantly. @dnd-kit/core works well for React UI layers, while PixiJS native pointer events handle canvas dragging cleanly. |
| Language         | JavaScript (ESModule) | The main core language for frontend and backend.                                                            |
| Testing          | Vitest                | For units and integration testing.                                                                          |

[!NOTE] NOTE

> Create a folder for apps -> frontend and backend only. Just prepare the blank backend folder just in case it is needed in the future expansion of the app project (brownfield approach).
> DO NOT create a backend files and folders since this is a frontend-only project.
> Feel free to modify and update this file in case of clarifications that have been done.

---

## Dependencies

These are the core dependencies needed in the Patients, Please! web-based game. Look at the `package.json` file in each folder and check if there are missed dependencies in the codebase and ask before installing:

| Layer    | Dependency          | Approval | Description                                                           |
| :------- | :------------------ | :------- | :-------------------------------------------------------------------- |
| Backend  | cookie-parser       | Approved | For managing web cookies. Installed for session cookies.              |
| Backend  | cors                | Approved | Cross-Origin Resource Sharing with an explicit origin allowlist.      |
| Backend  | dotenv              | Approved | Manages API keys and other environment variables in `.env`.           |
| Backend  | express             | Approved | Handles the server-side logic.                                        |
| Backend  | jsonwebtoken        | Approved | Handles web token access for future authentication and authorization. |
| Backend  | mongoose            | Approved | Stores and manages database schemas.                                  |
| Frontend | @emotion/react      | Approved | Required style-engine peer for MUI components.                        |
| Frontend | @emotion/styled     | Approved | Required styled-component peer for MUI components.                    |
| Frontend | @mui/icons-material | Approved | Material icon components used with MUI controls.                      |
| Frontend | @mui/material       | Approved | Accessible React component library for future interface surfaces.     |
| Frontend | marzipano           | Approved | Renders the 360-degree panorama viewer.                               |
| Frontend | react               | Approved | ReactJS components.                                                   |
| Frontend | react-dom           | Approved | The Document Object Model of React.                                   |
| Frontend | @mui/material       | Approved | Material UI components such as the sidebar popover.                   |
| Frontend | @mui/icons-material | Approved | Material UI icons for sidebar controls.                               |
| Frontend | @emotion/react      | Approved | Styling engine required by Material UI.                               |
| Frontend | @emotion/styled     | Approved | Styled engine required by Material UI.                                |

| Layer       | DevDependency               | Approval | Description                                                         |
| :---------- | :-------------------------- | :------- | :------------------------------------------------------------------ |
| Backend     | nodemon                     | Deferred | NodeJS development reloader. `node --watch` is used until approved. |
| Backend     | supertest                   | Approved | For testing HTTP APIs and application endpoints.                    |
| Backend     | vitest                      | Approved | For unit and integration testing.                                   |
| Frontend    | @testing-library/react      | Deferred | Component behavior tests.                                           |
| Frontend    | @testing-library/jest-dom   | Deferred | Accessible DOM assertions.                                          |
| Frontend    | @testing-library/user-event | Deferred | Keyboard and pointer interaction tests.                             |
| Frontend    | jsdom                       | Deferred | Browser environment for Vitest.                                     |
| Frontend    | eslint                      | Approved | For linting programming syntax.                                     |
| Frontend    | vite                        | Approved | Frontend build and development server.                              |
| Frontend    | tailwindcss                 | Approved | Utility-first styling engine for the tour interface.                |
| Frontend    | @tailwindcss/vite           | Approved | Official Vite integration for Tailwind CSS.                         |
| Root folder | concurrently                | Approved | Runs `npm run dev` for both frontend and backend in one command.    |

**OPTIONAL DEPENDENCIES**:

- **Python**: for data analysis and description (future use).

## MVC Architecture

The Patients, Please! follows the MVC Architecture: Model-View-Controller. It separates the UI (frontend) from business data logic (backend) and data logic (database) of an application, with controller for the user and server response and requests.

**Sample Folder Structure**:

- Inside the root project folder, the `apps\` is the parent folder of `backend\` and `frontend\` folders.
- The `backend\` folder contains all of the business logic and database management. The `.env` file and `.rest` file also in this folder and should excluded in the GitHub repository (`.gitignore`).
- The `frontend\` folder contains all of the UI design and assets in the project.
- Marzipano API Integration: If there is an `app-files` folder, then move the Marzipano API sub-folders and files inside the `frontend\` folder. Convert it from JavaScript (`.js`) to **ReactJS (`.jsx`)** compatible.
- Tour content lives in `apps/frontend/src/lib/catalog.json`; panorama tiles, gallery images, and narration audio live under `apps/frontend/public/panoramas/<location-slug>/`.
- Shareable `.opencode/` and `.specify/` configuration is tracked. Only secrets, dependency caches, build output, logs, editor state, coverage, and machine-local state are ignored.

```

root/
|--- apps/
|     |---- backend/
|     |       |---- config/
|     |       |
|     |       |---- controllers/
|     |       |
|     |       |---- models/
|     |       |
|     |       |---- routes/
|     |       |
|     |       |---- services/
|     |       |
|     |       |---- tests/
|     |       |
|     |       |---- utils/
|     |       |
|     |       |---- .env
|     |       |
|     |       |---- client.rest
|     |       |
|     |       |---- index.js
|     |       |
|     |       |---- vitest.config.js
|     |
|     |---- frontend/
|     |       |
|     |       |---- public/
|     |       |
|     |       |---- src/
|     |       |
|     |       |---- tests/
|     |       |
|     |       |---- context/
|     |       |
|     |       |---- lib/
|     |       |
|     |       |---- api/
|     |       |
|     |       |---- assets/
|     |       |
...

```

## Foundation Implementation Notes

- The frontend owns the static tour catalog and all media so the tour remains usable without the backend.
- Tailwind CSS is the primary frontend styling approach. Design tokens live in `apps/frontend/src/index.css`, and contributor conventions live in `docs/styling.md`.
- MUI (Material UI) is an approved additive component library. Existing tour components remain on Tailwind, MUI `CssBaseline` is not mounted globally, and Tailwind Preflight stays disabled. New MUI surfaces belong in `apps/frontend/src/components/` and follow the coexistence rules in `specs/003-add-mui-dependencies/contracts/ui-contract.md`.
- The backend exposes `GET /api/health` from a single module-scope app in `apps/backend/index.js`. `PORT` uses `process.env.PORT || 3000`, startup is gated by `NODE_ENV !== "test"`, and the Mongoose connection is awaited before `app.listen()`. `PORT` and `NODE_ENV` are not separately validated.
- `JWT_SECRET` is required by the admin auth service and has no hardcoded fallback.
- CORS uses an explicit hardcoded origin allowlist in `apps/backend/index.js`; no `CORS_ORIGIN` variable is read.
- Run `npm install`, `npm run setup`, and copy `apps/backend/.env.example` to `apps/backend/.env` before development.
- Use `npm run dev`, `npm run test`, `npm run lint`, `npm run build`, `npm run verify:content`, and `npm run verify:ignore` from the repository root.
- Backend tests run with installed Vitest and Supertest. `cookie-parser` is installed and used for session cookies.

---

## Pseudocode

Read and analyze the Pseudocode to understand the game mechanics.

```Markdown

START GAME

INITIALIZE StateMachine, RuleBook, PlayerScore, DayNumber = 1
WHILE Player.isEmployed AND DayNumber <= MaxDays DO:
 INITIALIZE ShiftTimer = 180 seconds
 INITIALIZE DailyProcessedCount = 0
 INITIALIZE CorrectCount = 0
 INITIALIZE CitationCount = 0
DISPLAY DailyDirectives(DayNumber)
START ShiftTimer Clock

WHILE ShiftTimer > 0 DO:
    // Patient Arrival Phase
    CREATE Patient = GeneratePatientProfile(DayNumber)
    TRANSITION StateMachine TO State.PATIENT_ARRIVED
    DISPLAY Patient.Sprite AND SpeechBubble("Hello, Nurse.")

    // Inspection Phase
    WHILE StateMachine.State IN [PATIENT_ARRIVED, INSPECTING, REFERENCE_CHECK] DO:
        IF Player.Action == OPEN_DOCUMENTS THEN:
            DISPLAY Patient.IDCard, Patient.MedicalRecord
            TRANSITION StateMachine TO State.INSPECTING
        END IF

        IF Player.Action == OPEN_HANDBOOK THEN:
            DISPLAY MedicalHandbook
            TRANSITION StateMachine TO State.REFERENCE_CHECK
        END IF

        IF Player.Action == STAMP_DECISION THEN:
            ChosenDepartment = Player.SelectedStamp // ADMIT, REJECT, QUARANTINE
            TRANSITION StateMachine TO State.DECISION_MADE
        END IF
    END WHILE

    // DFA Validation Phase
    CorrectDepartment = AutomataEngine.Evaluate(Patient.Vitals, Patient.Symptoms, DailyRules)
    IsValidDataFormat = DFA.ValidateRegex(Patient.ID, "^PAT-[0-9]{4}-[A-Z]{2}$")

    IF ChosenDepartment == CorrectDepartment AND IsValidDataFormat THEN:
        CorrectCount = CorrectCount + 1
        PLAY_SOUND("chime_success")
        DISPLAY VisualFeedback("APPROVED")
    ELSE:
        CitationCount = CitationCount + 1
        PLAY_SOUND("buzzer_error")
        PRINT CitationSlip(Reason = AutomataEngine.GetMismatchReason())
    END IF

    DailyProcessedCount = DailyProcessedCount + 1
    TRANSITION StateMachine TO State.PATIENT_EXIT
    ANIMATE Patient.WalkOut()
END WHILE

// Shift Evaluation Phase
ShiftAccuracy = (CorrectCount / DailyProcessedCount) * 100
PassedQuota = DailyProcessedCount >= MinQuotaPerShift

IF ShiftAccuracy >= 70.0 AND PassedQuota THEN:
    PlayerGrade = CalculateGrade(ShiftAccuracy, DailyProcessedCount)
    PlayerScore = PlayerScore + CalculateNetScore(CorrectCount, CitationCount)
    DISPLAY ShiftSummaryModal(Status = "PASSED", Grade = PlayerGrade)
    DayNumber = DayNumber + 1
ELSE:
    DISPLAY ShiftSummaryModal(Status = "FAILED / FIRED")
    Player.isEmployed = FALSE
END IF

END WHILE
DISPLAY GameOverScreen(FinalScore = PlayerScore)
 END GAME

```
