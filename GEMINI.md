# FitFlow - Project Context

## Project Overview
**FitFlow** is a React-based intelligent workout companion application. It allows users to generate personalized workout schedules based on their equipment, goals, and available time. Key features include a workout tracker, exercise library with video tutorials, diet/macro calculator, and a calendar view for managing training plans.

The project utilizes **Vite** for the build tooling and **Tailwind CSS** for styling. Authentication and backend services are handled by **Firebase**.

## Tech Stack
*   **Frontend Framework:** React 19
*   **Build Tool:** Vite
*   **Styling:** Tailwind CSS 4
*   **Icons:** Lucide React
*   **Backend/Auth:** Firebase (Authentication)

## Key Files & Structure

### `src/`
*   **`App.jsx`**: The core monolith file containing:
    *   **State Management:** Handles user data, authentication state (`user`, `authUser`), workout history, and active workout sessions.
    *   **Views/Components:** Contains all sub-components like `LoginView`, `Onboarding`, `Dashboard`, `CalendarView`, `ExerciseLibrary`, and `ActiveWorkoutView`.
    *   **Logic:** Includes helpers for `generateSchedule`, `calculateMacros`, and `EXERCISE_DB` (static data).
*   **`main.jsx`**: Application entry point mounting the `App` component.
*   **`index.css`**: Global styles and Tailwind directives.

### Configuration
*   **`vite.config.js`**: Vite configuration with React and Tailwind plugins.
*   **`package.json`**: Project dependencies and scripts.
*   **`eslint.config.js`**: Linting configuration.
*   **`.env`**: (Required) Stores Firebase configuration keys (`VITE_FIREBASE_API_KEY`, etc.).

## Development Workflow

### Prerequisites
Ensure you have Node.js installed. You will also need a `.env` file in the root directory with the following Firebase configuration keys:
```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### Scripts
*   **Install Dependencies:** `npm install`
*   **Start Dev Server:** `npm run dev` (Runs on `localhost:5173` by default)
*   **Build for Production:** `npm run build`
*   **Lint Code:** `npm run lint`
*   **Preview Build:** `npm run preview`

## Coding Conventions
*   **Architecture:** Currently follows a monolithic pattern in `App.jsx`. Future refactoring might involve splitting components (e.g., `Dashboard`, `CalendarView`) into separate files in a `src/components` directory.
*   **Styling:** Utility-first CSS using Tailwind. Avoid inline styles where possible.
*   **State:** React Hooks (`useState`, `useEffect`, `useMemo`) are used extensively.
*   **Assets:** Images fall back to placeholders if unavailable. YouTube thumbnails are generated dynamically from video IDs.

## Notes for AI Agent
*   The application logic is heavily concentrated in `src/App.jsx`. When modifying features, be careful to navigate this large file accurately.
*   Authentication flow handles both "Authenticated User" (Firebase Auth) and "User Profile" (Local state collected during onboarding). Both are required for the main dashboard.
*   Data persistence (other than Auth) appears to be local/session-based or partially missing in the current code snapshot (history is in state). Verify if Firestore integration is needed for permanent storage.
