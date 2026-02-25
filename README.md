# Project Manager

A clean, Apple-inspired personal project management app that runs locally on your machine. No login, no cloud — just you and your tasks, stored in a local SQLite database.

![Stack](https://img.shields.io/badge/React-18-blue) ![Stack](https://img.shields.io/badge/Express-4-green) ![Stack](https://img.shields.io/badge/SQLite-sql.js-orange) ![Stack](https://img.shields.io/badge/Tailwind-3-purple)

## Quick Start

```bash
# Install dependencies
npm install

# Run the app (starts both frontend + backend)
npm run dev
```

Then open **[http://localhost:5173](http://localhost:5173)** in your browser.

## Pages

| Page | Route | Description |
|------|-------|-------------|
| **Home** | `/` | Quick task entry, overview stat cards, filterable task list |
| **Today** | `/today` | Today's tasks grouped by status with a progress bar |
| **This Week** | `/weekly` | 7-day grid, click a day to view/add tasks, weekly stats summary |
| **Monthly** | `/monthly` | Calendar grid with task indicators, per-day detail, monthly stats |
| **Year in Review** | `/yearly` | Completion rate ring, monthly activity chart, priority & category breakdowns |

## Features

- **Task Management** — Create, edit, complete, and delete tasks
- **Priority Levels** — Low, Medium, High, Urgent — each color-coded
- **Due Dates** — Schedule tasks; overdue tasks are highlighted
- **Categories** — Organize tasks with free-form labels
- **Status Tracking** — To Do → In Progress → Done
- **Dashboards** — Weekly, monthly, and yearly stats with charts and progress bars
- **Persistent Storage** — SQLite database at `data/tasks.db`
- **No Auth Required** — It's your machine, no login needed

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router 6, Tailwind CSS 3 |
| Charts | Recharts |
| Icons | Lucide React |
| Dates | date-fns |
| Backend | Express.js 4 |
| Database | SQLite via sql.js (pure JS, no native compilation) |
| Build | Vite 6 |
| Dev | Concurrently, Nodemon |

## Project Structure

```
├── server/
│   ├── index.js          # Express API routes
│   └── database.js       # SQLite setup & helpers
├── src/
│   ├── components/
│   │   ├── AddTask.jsx    # Inline task creation form
│   │   ├── EmptyState.jsx # Placeholder for empty views
│   │   ├── Sidebar.jsx    # Navigation sidebar
│   │   ├── TaskCard.jsx   # Task display component
│   │   └── TaskModal.jsx  # Edit task modal
│   ├── hooks/
│   │   └── useTasks.js    # Data fetching hooks
│   ├── pages/
│   │   ├── Home.jsx       # Home / inbox view
│   │   ├── Today.jsx      # Today's tasks
│   │   ├── Weekly.jsx     # Weekly view
│   │   ├── Monthly.jsx    # Monthly calendar view
│   │   └── Yearly.jsx     # Yearly dashboard
│   ├── utils/
│   │   ├── api.js         # API client
│   │   └── dates.js       # Date utilities
│   ├── App.jsx            # Root component + routing
│   ├── main.jsx           # Entry point
│   └── index.css          # Global styles + Tailwind
├── data/                  # SQLite database (auto-created, gitignored)
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## API Reference

All endpoints are served at `http://localhost:3001`.

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/tasks` | List tasks (supports `?status`, `?priority`, `?from`, `?to`, `?search`, `?category`) |
| `GET` | `/api/tasks/:id` | Get a single task |
| `POST` | `/api/tasks` | Create a task (`{ title, description?, priority?, due_date?, category? }`) |
| `PUT` | `/api/tasks/:id` | Update a task |
| `DELETE` | `/api/tasks/:id` | Delete a task |
| `GET` | `/api/stats` | Dashboard statistics (`?year` for yearly filter) |
| `GET` | `/api/categories` | List unique categories |

## Scripts

```bash
npm run dev          # Start frontend + backend concurrently
npm run dev:client   # Start Vite dev server only
npm run dev:server   # Start Express with Nodemon only
npm run build        # Build frontend for production
npm run start        # Start production server
```

## Design

Built with Apple's design language in mind:

- **Typography** — System font stack (`-apple-system`, SF Pro, Inter)
- **Colors** — Apple HIG color palette (blues, greens, oranges, reds)
- **Layout** — Generous whitespace, content hierarchy
- **Cards** — Soft shadows, large border radii
- **Glass** — Frosted sidebar with `backdrop-filter: blur`
- **Motion** — Subtle fade/scale animations
- **Scrollbars** — Minimal, macOS-native style
