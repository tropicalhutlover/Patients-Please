# Patients Please! User Manual

The official instructions and guide of Patients Please! Game.

## 1. Getting Started
- Open the project using a supported web browser.
- Access the game through its hosted website or run the application locally using the provided development environment.
- From the main menu, select the Start Game option to begin the simulation.

--- 

## 2. Initial Input
- Review the daily hospital guidelines and triage rules presented at the beginning of each day.
- Examine the patient information and documents provided, including identification details, medical history, and reported symptoms.
- Familiarize yourself with the available hospital departments and their corresponding requirements.

--- 

## 3. System Operation
- Inspect the patient's submitted documents and verify whether the information is complete and consistent.
- The system automatically validates the entered information using predefined Regex patterns.
- The DFA evaluates the patient's information against the current day's rules and determines the appropriate decision.
- Based on the evaluation, select the corresponding action, such as accepting the patient, assigning them to the appropriate department, or rejecting/quarantining them.
- Repeat the process for each incoming patient until the day's operations are completed.

--- 

## 4. Expected Output
- The system displays the result of each patient's evaluation.
- Patients are either accepted and assigned to the appropriate department or flagged for rejection or quarantine based on the predefined rules.
- The system provides feedback regarding the correctness of the player's decisions.
- At the end of each day, the player can review their performance and proceed to the next day's scenario.
- Game progress and supported records are saved locally through the browser's localStorage.

--- 

## 5. Troubleshooting
- Game does not load: Refresh the browser or reopen the application. Ensure that you are using a supported browser.
- Buttons or controls are unresponsive: Reload the page and try again. Avoid opening multiple instances of the game simultaneously.
- Patient information is not displaying correctly: Refresh the current page and check whether the issue persists.
- Game progress is missing: Ensure that browser localStorage is enabled and that the browser's site data has not been cleared.
- Unexpected evaluation results: Recheck the patient's documents and the current day's guidelines. If the issue persists, report the problem to the development team.

--- 

[!NOTE] Note
> The application is an educational simulation and is not intended for actual hospital operations, medical diagnosis, or real-world patient triage.
