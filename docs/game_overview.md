# Patients Please!

**Description:** This web-based hospital management simulator combines the triage document-inspection mechanics of _Papers, Please_ and _That's Not My Neighbor_ with applied formal computer science concepts from Automata & Formal Languages. The player acts as a _hospital triage nurse_, inspecting incoming patient IDs, medical histories, and symptoms to determine the correct department assignment (or rejection/quarantine) under daily operational constraints. Designed for execution by a 4-member team over a 3-to-4-week sprint, this project focuses on a Minimum Viable Product (MVP) powered by a formal **Deterministic Finite Automaton (DFA)** engine and **Regular Expression (Regex)** input validators.

## Target Users

- Students or gamers interested in healthcare management simulations
- Gamers who enjoy inspection, decision-making, and management games
- Students learning about Finite-State Machines and decision-based systems

## Benefits:

- For entertainment and understanding the basics of triage management in the hospital setting.

## Application/Environment:

- Game Setting: Hospital
- Environment: Web-based

---

## Project Motivation

The inspiration behind this project comes from document-inspection and decision-making simulation games such as Papers, Please and That's Not My Neighbor, where players are required to examine documents, identify inconsistencies, and make decisions based on a given set of rules. By adapting these mechanics into a hospital triage setting, the project aims to create an interactive and educational simulation that demonstrates how concepts from Automata and Formal Languages can be applied to a practical scenario.

In a real hospital environment, patient registration and triage involve reviewing personal information, medical histories, and reported symptoms to determine the appropriate course of action. Manually checking these details can be time-consuming and may result in inconsistencies or incorrect assignments, particularly when dealing with multiple patients and changing requirements.

To address this concept, the proposed system automates the inspection and validation process through Regex and a DFA. Regex will be used to validate patient information and document formats, while the DFA will evaluate patient records against predefined rules to determine whether a patient should be accepted, assigned to a particular department, or flagged for rejection or quarantine.

Through this project, the proponents aim to demonstrate how formal computational models can be used to simulate structured decision-making processes while providing an engaging learning experience. The system is intended for educational and entertainment purposes, allowing users to explore the practical applications of automata through an interactive hospital triage simulation.

---

## Project Limitations

**To help define our project’s supported environments and functionalities, while keeping the development scope manageable and focused on the core Automata Theory concepts, our project limitations include:**

### Hardware and Software Requirements:

- The application requires a modern web browser, such as Google Chrome, Microsoft Edge, Mozilla Firefox, etc., and a device capable of running a web application.
- Older browsers or devices with limited processing capabilities may experience slower loading times and animations, as well as visual inconsistencies.
- The application will primarily be optimized for desktop and laptop screens rather than mobile devices.

### Internet and Network Connectivity:

- The application is designed to run as a standalone web application, and its features will be handled locally through JSON files and browser localStorage.
- An internet connection is required to access the application and download its resources.

### Limitations in Automated Decision Making:

- Patient evaluation relies on predefined DFA transition rules, Regex validators, and manually configured hospital guidelines. The system only recognizes symptom combinations and document patterns that were included in its programmed rules.
- The application cannot recognize unprogrammed symptoms, or independently determine actual medical diagnoses. Patients with an unfamiliar symptom combination may not receive an appropriate classification within the simulation.

### System Capacity and Supported Functionalities:

- The MVP is designed for single-player experience only, with a limited number of predefined patient profiles, hospital departments, and daily rulebook configurations.
- The application does not support simultaneous multiplayer sessions, real-time hospital coordination, unlimited patient generation, or actual appointment booking.
- Patient processing and available decisions are restricted to the scenarios and rules implemented by the development team.

### Security, Privacy, and Data Accuracy:

- The application uses fictional patient information and browser localStorage to maintain supported game progress and performance records. No actual patient records or sensitive medical information are required.
- Since data is stored locally, save progress is limited to the browser and device being used. Clearing browser data may permanently erase saved progress.
- The MVP does not include advanced authentication or encrypted cloud storage. The accuracy of patient evaluations depends entirely on the correctness and completeness of the predefined rules, patient profiles, and Regex patterns.

**To ensure high-quality delivery within the 3-to-4-week deadline for a 4-person team, the following advanced features are deferred to future iterations:**

### Branching Interrogation System:

- **Description:** Interactive dialogue tree allowing players to ask patients follow-up questions when data discrepancies are found.
  Reason for Deferral: Requires extensive narrative dialog tree logic and extra UI branching states. Replaced in MVP with direct document validation.
  Multi-Department Facility View:

- **Description:** Rendered top-down view showing patients walking into assigned hospital wings (ICU, Emergency, Outpatient).
  Reason for Deferral: High graphics overhead; the core course focus is automata evaluation, not facility management simulation.
  Cloud Persistence & Online Leaderboards:

- **Description:** Backend API with database storage for global high scores and multi-device saved states.
  Reason for Deferral: Shift target is pure web-app standalone execution. localStorage is used for MVP state persistence instead.
  Infinite Dynamic Outbreak Event Engine:

- **Description:** Procedurally generated epidemiological outbreaks with evolving daily symptom mutators.
  Reason for Deferral: Replaced with pre-scripted 3-day rulebook sets to guarantee reproducible DFA test cases during project grading.
