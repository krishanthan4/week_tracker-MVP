<div align="center">
  <img src="./docs/banner.svg" alt="Week Tracker - a visual weekly planner for intentional time tracking" width="100%" />
</div>

<br />

<div align="center">
  <p><strong>Plan your week visually. Understand your time honestly.</strong></p>
  <p>
    Week Tracker is a dark, touch-friendly weekly time grid for logging how you actually spend your days.
    Drag across hours, assign activities, split blocks across multiple tasks, and review the week with
    sleep-aware analytics.
  </p>
  <p>
    <a href="#overview">Overview</a> &nbsp;|&nbsp;
    <a href="#features">Features</a> &nbsp;|&nbsp;
    <a href="#architecture">Architecture</a> &nbsp;|&nbsp;
    <a href="#getting-started">Getting Started</a> &nbsp;|&nbsp;
    <a href="#usage">Usage</a> &nbsp;|&nbsp;
    <a href="#roadmap">Roadmap</a>
  </p>
</div>

<div align="center">
  <a href="https://nextjs.org/"><img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white" /></a>
  <a href="https://react.dev/"><img alt="React 19" src="https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB" /></a>
  <a href="https://www.typescriptlang.org/"><img alt="TypeScript 5" src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" /></a>
  <a href="https://tailwindcss.com/"><img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" /></a>
  <a href="https://firebase.google.com/"><img alt="Firebase 10" src="https://img.shields.io/badge/Firebase-10-FFCA28?style=flat-square&logo=firebase&logoColor=black" /></a>
</div>

---

## Overview

Most time trackers ask you to start a timer before you begin. Week Tracker takes a different approach: it asks what your week looked like and turns the answer into a clear visual map.

Every day is a 24-hour grid. You select a block of time, assign it to a custom activity, and optionally add a note. Blocks can represent a single activity or be split across up to four activities when your time is shared. The analytics view then rolls those entries into productive, sleep, casual, and wasted time.

The application is built with the Next.js App Router and Firebase. Signed-out visitors can use the schedule with local persistence. Signing in with Google enables Firestore sync, cloud-backed labels, and analytics.

## Features

- **Visual weekly schedule.** A continuous Monday-to-Sunday grid makes it easy to see routines, gaps, and overcommitment at a glance.
- **Fast range logging.** Click or drag across cells to select one or many time slots, then assign a label and an optional note. `Shift` extends a selection and `Ctrl`/`Cmd` toggles individual cells.
- **Composite time blocks.** Split a single slot into up to four activities with a draggable allocation ribbon. Percentages are balanced automatically and rendered as a gradient inside the grid.
- **Custom labels and categories.** Create labels with a name, color, and category. Categories power the analytics roll-up and can be edited at any time from the label manager.
- **Sleep-aware percentages.** Define a sleep window in settings. Unlogged time inside that window is accounted for as sleep, so your weekly totals reflect more than just the hours you remembered to log.
- **Analytics at useful scales.** Review today, yesterday, the last seven days, or the last thirty days in a doughnut chart with per-label and per-category breakdowns.
- **Responsive by design.** Desktop shows the full week. Mobile shows a sliding three-day window, a bottom navigation bar, and a bottom-sheet activity selector.
- **Guest mode and cloud sync.** The schedule works without an account through persisted local state. Sign in to sync activities, labels, and preferences across devices.
- **Dark-first interface.** A restrained, low-contrast palette keeps attention on the grid and the data rather than the chrome.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 with the App Router |
| UI | React 19, Tailwind CSS 4, Headless UI, Framer Motion |
| Language | TypeScript 5 |
| State | Zustand with persistence |
| Backend | Firebase Authentication and Cloud Firestore |
| Charts | Chart.js through `react-chartjs-2` |
| Dates | `date-fns` |
| Icons and feedback | React Icons, Heroicons, Sonner |
| Color input | `react-colorful` |

## Architecture

```mermaid
flowchart LR
    UI["App Router pages"] --> Components["UI components"]
    Components --> Hooks["Week grid and analytics hooks"]
    Hooks --> Stores["Zustand stores"]
    Stores <--> Local[("localStorage")]
    Auth["Auth context"] <--> FirebaseAuth["Firebase Authentication"]
    Auth --> Stores
    Stores <--> Firestore[("Cloud Firestore")]
```

The schedule is orchestrated by `useWeekGrid`, which composes four focused hooks:

- `useWeekNavigation` owns the selected week, the mobile day window, and responsive state.
- `useWeekSelection` handles mouse, touch, range, and keyboard-assisted cell selection.
- `useWeekActivityActions` writes, updates, and clears activities.
- `useWeekGridData` connects settings and activities to the rendered grid.

Zustand is the single source of truth for activities, labels, settings, and grid UI state. Store actions perform Firestore writes when a user is signed in and fall back to local state otherwise. Analytics are derived with `useMemo` from activities, labels, and settings rather than being persisted separately.

## Project Structure

```text
week_tracker/
├── app/                          # App Router pages and global styles
│   ├── page.tsx                  # Weekly schedule
│   ├── analytics/page.tsx        # Activity insights
│   └── settings/page.tsx         # Account and preferences
├── components/
│   ├── weekTimeGrid/             # Grid rendering, selector, split editor
│   ├── ActivityStats/            # Doughnut chart and category breakdown
│   ├── ActivityLabelManager/     # Label CRUD and color picker
│   ├── WeeklyTimeGrid.tsx        # Schedule composition root
│   ├── Navbar.tsx                # Header, week controls, and auth entry
│   └── BottomNav.tsx             # Mobile navigation
├── contexts/
│   └── AuthContext.tsx           # Firebase auth provider
├── hooks/
│   ├── weekGrid/                 # Navigation, selection, data, actions
│   └── useActivityStatsCalculation.ts
├── lib/
│   ├── firebase.ts               # Firebase client initialization
│   └── constants/navigation.ts   # Page metadata and navigation links
├── store/                        # Zustand stores for activities, grid, settings
├── types/                        # Shared TypeScript types
├── util/                         # Grid geometry and time helpers
├── firestore.rules               # Per-user security rules
└── docs/banner.svg               # Repository banner
```

## Getting Started

### Prerequisites

- Node.js 20.9 or newer
- npm or a compatible package manager
- A Firebase project with Authentication and Cloud Firestore enabled

### 1. Clone and install

```bash
git clone https://github.com/krishanthan4/week_tracker-MVP.git
cd week_tracker-MVP
npm install
```

### 2. Configure Firebase

1. Create a project in the [Firebase console](https://console.firebase.google.com/).
2. Register a web app and copy its configuration values.
3. Enable **Google** under **Authentication > Sign-in method**.
4. Create a **Cloud Firestore** database.
5. Apply the rules in `firestore.rules` under **Firestore Database > Rules**.

The rules restrict every read and write to the authenticated owner of `users/{uid}`. All other access is denied.

### 3. Add environment variables

Create `.env.local` in the project root:

```bash
NEXT_PUBLIC_FIREBASE_PUBLIC_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

These values are consumed in `lib/firebase.ts`. Environment files are already excluded from version control.

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

For a production check:

```bash
npm run build
npm start
```

## Data Model

Each account owns a single document tree. The structure is created as needed on first sign-in.

```text
users/{uid}
├── settings                         # Map on the user document
│   ├── userName
│   ├── avatar
│   ├── sleepingHoursStart           # 0-23
│   ├── sleepingHoursEnd             # 0-23
│   └── gridInterval                 # 30 or 60 minutes
├── activities/{activityId}
│   ├── date                         # ISO timestamp
│   ├── labelId
│   ├── note
│   └── components?                  # [{ labelId, percentage }]
└── activityLabels/{labelId}
    ├── name
    ├── color
    └── category                     # productive | less_productive | sleep | wasted
```

An activity occupies one grid slot, identified by its date, hour, and minute. When `components` is present, the slot is shared between multiple labels and each percentage contributes fractionally to analytics. Settings are stored as a map on the user document rather than in a separate collection.

### How totals stay honest

- A normal activity contributes one grid interval of time to its label.
- A split activity contributes its percentage share to each component label.
- Empty slots inside the configured sleep window count as sleep.
- Category totals are computed from label categories, not from hard-coded activity names.

## Usage

| Task | How |
| --- | --- |
| Log a time block | Open **Schedule**, click or drag across cells, then choose a label in the activity selector. Add a note before choosing the label if you want it attached to the entry. |
| Select several cells | Drag across the grid. Hold `Shift` to extend the current selection or `Ctrl`/`Cmd` to toggle individual cells. Press `Escape` to cancel. |
| Split a shared block | Select a single cell and choose **Edit Splits**. Add up to four labels, drag the dividers in the allocation ribbon, and save. |
| Manage labels | Use **Labels** in the schedule header to create, recolor, recategorize, or delete labels. Deleting a label also deletes activities that reference it. |
| Review analytics | Sign in, then open **Analytics**. Switch between Today, Yesterday, Last 7 Days, and Last 30 Days. |
| Personalize the grid | Open **Settings** to set sleeping hours and choose a 30-minute or 60-minute grid. Use the header control to hide or reveal sleeping hours. |
| Navigate weeks | Use the previous, Today, and next controls in the schedule header. On mobile, use the day arrows above the grid. |

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint with the Next.js configuration |

## Design Principles

- **Capture should be faster than planning.** Selecting a range and picking a label takes less effort than starting a timer, so the schedule is more likely to stay current.
- **Partial time is still real time.** Shared blocks are first-class. A meeting that was half planning and half discussion should not have to choose one label.
- **Totals should not punish missing data.** The sleep window fills the most predictable gap automatically, keeping weekly summaries closer to reality.
- **One source of truth.** Activities and settings live in stores; analytics are derived. There is no second copy of the data to drift out of sync.

## Roadmap

- [ ] Undo and redo for schedule edits
- [ ] Dedicated data structure for grid state
- [ ] Persistent sidebar navigation
- [ ] Native mobile companion for quick logging
- [ ] Automated test suite and continuous integration

## Contributing

Contributions are welcome. For substantial changes, open an issue first so the approach can be discussed.

1. Fork the repository and create a focused branch.
2. Keep changes consistent with the existing component, hook, and store patterns.
3. Run `npm run lint` and `npm run build` before opening a pull request.
4. Describe the behavior change and include screenshots for visual updates.

## License

No license file is currently included in this repository. All rights reserved by the author.

---

<div align="center">
  <sub>Built with Next.js, Firebase, and Zustand.</sub>
</div>
