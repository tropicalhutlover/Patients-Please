# Patients Please!

**Patients Please!** is a browser-based hospital admissions puzzle game inspired by paperwork and decision-making games. The player acts as an admissions clerk, inspects patient documents, reads the current policy handbook, and sends every patient to the correct department before the shift timer expires.

The project contains five increasingly complex in-game days. Each day introduces new symptoms, departments, rules, and policy changes.

## Gameplay

1. Start a shift from the main menu.
2. Review the day's memo and department rules.
3. Let the patient enter and approach the desk.
4. Inspect the patient's:
   - identification card
   - symptoms card
   - patient medical history
5. Open the medical handbook when needed.
6. Choose a department and stamp the patient's decision.
7. Review the feedback and process the next patient.
8. Complete the quota and maintain at least 70% accuracy to pass.

### Shift Rules

- Each shift lasts **180 seconds**.
- Each day has a patient-processing quota.
- The accuracy threshold is **70%**.
- Passing requires meeting both the quota and accuracy threshold.
- Progress is stored automatically in the browser.
- A shift can be paused, restarted, or cancelled from the workstation settings.

### Five-Day Progression

| Day | Quota | Available Departments                                          | Main Progression                                               |
| --- | ----: | -------------------------------------------------------------- | -------------------------------------------------------------- |
| 1   |     4 | Inpatient, Outpatient                                          | Learns basic fever, cough, and sore-throat rules               |
| 2   |     5 | Inpatient, Outpatient, Urgent, Referred                        | Adds urgent care and document referrals                        |
| 3   |     5 | Inpatient, Outpatient, Urgent, Emergency, Quarantine, Referred | Adds emergency and quarantine policies                         |
| 4   |     7 | All six departments                                            | Adds multi-symptom emergencies and new inpatient rules         |
| 5   |     7 | All six departments                                            | Introduces final policy changes and reverses earlier protocols |

## Tech Stack

| Area               | Technology                                         |
| ------------------ | -------------------------------------------------- |
| UI library         | React 19                                           |
| Language           | JavaScript with ES modules and JSX                 |
| Build tool         | Vite 8                                             |
| Styling            | Tailwind CSS 4 and custom CSS                      |
| UI components      | Pixel RetroUI (`pixel-retroui`)                    |
| State logic        | React state hooks and custom finite-state machines |
| Rules engine       | JavaScript deterministic finite automata (DFA)     |
| Patient generation | Seeded pseudo-random generation                    |
| Data               | JSON rulebook files                                |
| Persistence        | Browser `localStorage`                             |
| Testing            | Vitest                                             |
| Linting            | ESLint 10                                          |
| Package management | npm                                                |

The application is fully client-side. It does not require a backend or external database.

## Project Structure

```text
Patients-Please/
|-- public/                 # Static public assets
|-- src/
|   |-- assets/            # Patient portraits, sprites, backgrounds, and UI images
|   |-- components/        # Reusable React components and UI primitives
|   |-- data/
|   |   `-- rulebooks/     # Day configuration JSON files
|   |-- engine/            # DFA, validation, patient generation, and FSM logic
|   |-- lib/               # Storage, seeds, departments, and theme helpers
|   |-- pages/             # Main menu, rules, game, handbook, and summary views
|   |-- services/          # Shift, flow, rules, and decision services
|   |-- App.jsx            # Top-level view and progression orchestration
|   |-- entranceDemo.js    # Patient entrance animation demo
|   `-- main.jsx           # React entry point
|-- index.html             # Main application entry
|-- entrance-demo.html     # Separate entrance animation demo
|-- vite.config.js         # Vite, React, Tailwind, and Vitest configuration
|-- eslint.config.js       # ESLint configuration
`-- package.json           # Scripts and dependencies
```

## Architecture

### View and Game Flow

The main application is controlled by [src/App.jsx](src/App.jsx). It switches between:

- main menu
- daily rules and policy memo
- emergency-room shift
- shift summary
- game-over/completed result

The game-play interactions use a custom finite-state machine in [src/engine/gameStateMachine.js](src/engine/gameStateMachine.js). This prevents illegal transitions such as stamping a patient twice or continuing while the handbook is open.

### Rule and Validation System

Each day is represented by a JSON rulebook. A rulebook defines:

- available departments
- recognized symptoms
- normal/default department
- required symptom combinations
- patient quota
- policy changes and lifted policies
- scripted teaching scenarios

[src/engine/rulebook.js](src/engine/rulebook.js) converts the JSON rules into a deterministic finite automaton. The DFA is then used to:

- process a patient's symptoms in order
- find the first matching rule
- determine the correct department
- provide rule-specific feedback
- reject unknown symptom combinations to the referred department when appropriate

Patient documents are also checked with regular expressions in [src/engine/regex.js](src/engine/regex.js). Validity is checked for:

- patient ID format
- date format
- age
- sex
- name format

Malformed IDs may result in a referral once the `REFERRED` department is available.

### Patient Generation

[src/engine/patientGenerator.js](src/engine/patientGenerator.js) generates patients from seeded random number functions. The queue is designed to:

- provide a predictable sequence for demo/testing seeds
- use unique patient IDs
- use unique symptom combinations
- introduce scripted policy-change scenarios early
- ensure no consecutive patient uses the same portrait character
- reserve an extra patient beyond the quota so the desk never runs out

Append `?seed=demo` to the application's URL to generate reproducible patients.

### Progress Persistence

Progress is saved in `localStorage` under `patientsplease_progress`.

The saved value contains:

- current day
- total score
- completed shifts
- employment status

If stored data is invalid or browser storage is unavailable, the application falls back to default progress.

## Getting Started

### Prerequisites

- Node.js 20 or newer is recommended
- npm

To verify the installation:

```powershell
node --version
npm --version
```

### Installation

From the project root:

```powershell
npm install
```

### Start Development Server

```powershell
npm run dev
```

Open the application URL printed by Vite.

The development server includes hot module replacement.

### Build for Production

```powershell
npm run build
```

The optimized production files are written to `dist/`.

### Preview the Production Build

```powershell
npm run preview
```

### Run Tests

Run Vitest once:

```powershell
npm test -- --run
```

Run Vitest in watch mode:

```powershell
npm test
```

Run ESLint:

```powershell
npm run lint
```

## Test Coverage

The current unit tests cover:

- DFA construction and validation
- regex patient-document validation
- seeded patient generation
- game-state machine transitions
- invalid transition handling

Test files are located beside the implementation in [src/engine/](src/engine/).

## Common Troubleshooting

### `npm` is not recognized

- Install Node.js
- Restart the terminal or VS Code
- Confirm npm is available with `npm --version`

### Dependencies are missing or the page is unstyled

```powershell
npm install
npm run dev
```

Also verify that [src/index.css](src/index.css) and the Tailwind/Pixel RetroUI imports load correctly.

## Credits

- **Hospital Background & Computer Monitor sprites:** Bjorn Ng
- **Characters and Portraits sprites:** [Retro RPG Character Pack](https://the-pixel-nook.itch.io/retro-rpg-character-pack) by The Pixel Nook
