# To-Do for Windows — Product Requirements

Owner: BackEndChris · Status: v1 in development

## Problem
I work at my PC a lot. I plan tomorrow the evening before, then put the PC to sleep
instead of shutting it down. Next morning the plan should make itself noticed
without taking over the screen.

## Goals
- Plan tomorrow's tasks in a few seconds the night before.
- On wake or startup, show a small, calm reminder that is dismissed with one click.
- Keep tasks, notes and reminders private and on this PC.
- A public codebase that never contains personal data.

## Non-goals (v1)
Accounts, sync, mobile apps, shared lists, cloud hosting.

## Features

### Tasks
- Checklist grouped as **Today**, **Tomorrow** and **Later**.
- Add, edit, check off and delete. Each task may carry a short note.
- Unfinished tasks from earlier days appear under Today, marked *carried over*.

### Popup
- Small card in the bottom-right corner that does not steal keyboard focus.
- Shows up to five of today's open tasks, "+N more", and today's reminders.
- Has one button: **Noted**. Everything else lives in the main app.

### When the popup appears (each switchable)
| Trigger | Default |
| --- | --- |
| After the PC wakes from sleep | on |
| After the PC starts (app launched at sign-in) | on |
| Every N hours (1–24) | off, 3 h |

### Reminders
- One-off, monthly or yearly (birthdays).
- Shown on the day, with an optional heads-up 0–30 days before.
- A date that does not exist in a month (31st, 29 February) falls on that month's last day.

### Notes
Free-form pages with a title and text.

### App behaviour
- Dark, minimal, modern interface.
- Lives in the system tray. Closing the window keeps it running.
- Optional "start with Windows".

## Architecture
| Part | Choice |
| --- | --- |
| Frontend | React, TypeScript, Vite |
| Backend | NestJS on Node.js, TypeScript |
| Database | PostgreSQL |
| Desktop shell | Electron (tray, popup, wake detection) |
| Dev / test database | Docker Compose |
| Tests / CI | Jest, GitHub Actions |

Electron starts the API as a child process. The API listens on `127.0.0.1` only and
serves the built frontend, so nothing is reachable from the network.

For daily use the app connects to a PostgreSQL service installed on the PC.
Docker Compose provides a separate throwaway database for development and tests.

## Privacy
- Personal content lives only in PostgreSQL, outside the project folder.
- `.env` files, dumps, exports and backups are gitignored.
- Tests use made-up data.
- The API rejects requests from other hosts and origins, so web pages cannot read it.

## Success criteria
- Tasks written for tomorrow appear under Today the next morning.
- After waking the PC the popup appears, and **Noted** closes it.
- `git status` never shows personal data.

## Later ideas
Windows installer, export/backup button, search, drag to reorder, recurring tasks.
