# To-Do for Windows

Plan tomorrow the night before. When the PC wakes, a small dark card in the corner
shows what is on today. One button: **Noted**.

- Tasks for today, tomorrow and later; unfinished ones carry over
- Reminders: one-off, monthly, yearly (birthdays), with a heads-up
- Notes
- Popup after sleep, after startup and/or every few hours
- Lives in the system tray

React · TypeScript · Vite · NestJS · PostgreSQL · Electron · Docker Compose · Jest · GitHub Actions

See the [product requirements](docs/PRD.md).

## Install for daily use

Needs Node.js 22+ and PostgreSQL (running as a Windows service, `psql` on PATH).
Run in PowerShell from the project folder:

```powershell
npm ci
```

```powershell
powershell -ExecutionPolicy Bypass -File scripts\setup-db.ps1
```

```powershell
npm run build
```

```powershell
npm start
```

The setup script asks for your PostgreSQL admin password, creates a `todo_app`
database and writes `.env`. Then switch on **Settings → Start with Windows**.
If you move the project folder, switch it off and on again.

## Your data stays private

Tasks, reminders and notes are stored only in PostgreSQL on your PC, never in this
folder. `.env`, dumps and backups are gitignored.

## Development

Needs Docker Desktop. The Compose database is separate from your personal one.

```powershell
npm run db:up
```

Copy `.env.example` to `.env` (only if you have not set up daily use), or set
`DATABASE_URL` in your shell so development does not touch your own tasks:

```powershell
$env:DATABASE_URL = "postgres://todo:todo_dev@127.0.0.1:5433/todo_dev"
```

```powershell
npm run dev:api
```

```powershell
npm run dev:web
```

Tests (`test:e2e` needs the Compose database):

```powershell
npm test
```

```powershell
npm run test:e2e
```

## Layout

| Folder | Contents |
| --- | --- |
| `apps/api` | NestJS API and database migrations |
| `apps/web` | React interface, including the popup |
| `apps/desktop` | Electron tray, popup and wake triggers |
