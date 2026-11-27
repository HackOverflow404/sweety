# Sweety

A small blood glucose tracker. Patients log up to four readings a day (fasting, after breakfast,
after lunch, after dinner) and get daily, month-to-date and previous-month reports. They can also
share their reports with a doctor.

Built with Express, PostgreSQL and React. It's the MERN stack with PostgreSQL in place of MongoDB
(sometimes called PERN).

![Reports page](docs/screenshots/04-reports.png)

## Features

**Required**

- Sign up / log in. Passwords are hashed with bcrypt, and sessions use a JWT.
- Add, edit and delete readings, with every validation rule from the brief (the error appears
  next to the field it belongs to).
- Daily, month-to-date and previous-month reports showing highest, lowest, average (1 decimal)
  and count, plus an empty state when there's no data.

**Bonus (all of them)**

- Pagination on `GET /api/readings` (`?page=1&limit=20`) with a pager in the UI
- Line chart of the month's readings (Recharts), one line per slot, with the target range shaded
- `docker compose up` runs Postgres, Redis, the API, the background worker and the client
- React Testing Library tests for the reading form and the report card
- Report results cached in Redis and invalidated whenever a reading changes
- BullMQ job that runs every evening and logs patients with fewer than 4 readings that day
- Doctor role: patients share their reports with a doctor by email and can revoke access

## Screenshots

**Readings:** add, edit, delete and paginated history. The yellow notice comes from the
reminder job.

| Readings                                           | Editing a reading                                  |
| -------------------------------------------------- | -------------------------------------------------- |
| ![Readings page](docs/screenshots/02-readings.png) | ![Edit mode](docs/screenshots/14-edit-reading.png) |

**Validation:** each rule from the brief, with the message shown next to the field it belongs to.

| Value is required                                               | Value must be 40–600                                             |
| --------------------------------------------------------------- | ---------------------------------------------------------------- |
| ![Value required](docs/screenshots/10-error-value-required.png) | ![Value out of range](docs/screenshots/11-error-value-range.png) |

| One reading per slot per day                                    | Max 4 readings per day                                    |
| --------------------------------------------------------------- | --------------------------------------------------------- |
| ![Duplicate slot](docs/screenshots/03-duplicate-slot-error.png) | ![Daily limit](docs/screenshots/13-error-daily-limit.png) |

| Date cannot be in the future                              | Sign-up validation                                                  |
| --------------------------------------------------------- | ------------------------------------------------------------------- |
| ![Future date](docs/screenshots/12-error-future-date.png) | ![Register validation](docs/screenshots/09-register-validation.png) |

**Reports:** daily, month-to-date and previous month, with a friendly empty state.

| Reports with chart                          | No readings in range                                        |
| ------------------------------------------- | ----------------------------------------------------------- |
| ![Reports](docs/screenshots/04-reports.png) | ![Empty state](docs/screenshots/05-reports-empty-state.png) |

**Sharing and doctor view**

| Patient shares with a doctor                | Doctor's patient list                                | Doctor viewing a patient                                           |
| ------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------ |
| ![Sharing](docs/screenshots/06-sharing.png) | ![Patients](docs/screenshots/07-doctor-patients.png) | ![Patient reports](docs/screenshots/08-doctor-patient-reports.png) |

**Login and mobile**

| Login                                   | Mobile                                                    |
| --------------------------------------- | --------------------------------------------------------- |
| ![Login](docs/screenshots/01-login.png) | ![Mobile reports](docs/screenshots/15-mobile-reports.png) |

## Tech stack

| Layer    | Tools                                                            |
| -------- | ---------------------------------------------------------------- |
| API      | Node 22+, Express 5, `pg`, zod, bcryptjs, jsonwebtoken, pino     |
| Database | PostgreSQL 16 (plain SQL migrations)                             |
| Cache    | Redis 7 via ioredis                                              |
| Jobs     | BullMQ                                                           |
| Client   | React 19, React Router, Recharts, Vite                           |
| Tests    | Vitest, Supertest (API, against a real database), RTL + jsdom    |
| Tooling  | npm workspaces, ESLint, Prettier, Docker Compose, GitHub Actions |

## Getting started

### Option A: everything in Docker

Needs Docker with Compose v2.

```bash
docker compose up --build -d
docker compose exec -e TZ=Asia/Kolkata api node src/db/seed.js   # demo data, use your own time zone
```

Open http://localhost:8080. The API runs migrations itself on startup.

### Option B: run the API and client locally

Needs Node 22+ and Docker (only for Postgres and Redis). You can use your own Postgres/Redis
instead: just point `DATABASE_URL` / `REDIS_URL` at them.

```bash
npm install
cp .env.example .env              # then set JWT_SECRET to something long and random

docker compose up -d db redis     # Postgres on 5432 (creates sweety + sweety_test), Redis on 6379
npm run migrate
npm run seed

npm run dev                       # API on :4000, client on http://localhost:5173
npm run worker                    # optional, in another terminal: the reminder job
```

The Vite dev server proxies `/api` to the API, so there is no CORS setup and no API URL to configure.

#### Database setup without Docker

```sql
CREATE USER sweety WITH PASSWORD 'sweety';
CREATE DATABASE sweety OWNER sweety;
CREATE DATABASE sweety_test OWNER sweety;
```

Then `npm run migrate` creates the tables (`server/src/db/migrations`). Applied migrations are
tracked in a `schema_migrations` table, so it's safe to run again.

### Demo accounts

`npm run seed` creates these (password for all: `Demo@1234`):

| Email               | Role    | Notes                                         |
| ------------------- | ------- | --------------------------------------------- |
| `demo@sweety.app`   | patient | ~75 days of readings, shares with the doctor  |
| `ravi@sweety.app`   | patient | sparser readings, also shares with the doctor |
| `doctor@sweety.app` | doctor  | sees both patients' reports                   |

The seed is idempotent: it deletes and recreates only these accounts. Dates are relative to
today, so the demo never goes stale.

## Running tests

Tests need the `sweety_test` database (the Docker Postgres creates it automatically).

```bash
npm test                    # server + client
npm test -w server          # API: unit + integration (Supertest against Postgres)
npm test -w client          # React Testing Library
npm run lint
```

Set `TEST_DATABASE_URL` if your test database isn't at
`postgres://sweety:sweety@localhost:5432/sweety_test`. The server tests truncate it between tests,
so never point it at real data.

## Scripts

| Command                                        | What it does                             |
| ---------------------------------------------- | ---------------------------------------- |
| `npm run dev`                                  | API (with `--watch`) and Vite together   |
| `npm run migrate`                              | Apply pending SQL migrations             |
| `npm run seed`                                 | Create demo accounts and readings        |
| `npm run worker`                               | Start the BullMQ reminder worker         |
| `npm run reminders:run -w server -- --date=…`  | Run the reminder job once, without Redis |
| `npm test` / `npm run lint` / `npm run format` | Tests, ESLint, Prettier                  |

## Environment variables

Everything is listed in [`.env.example`](.env.example).

| Variable                | Default                  | Purpose                                                   |
| ----------------------- | ------------------------ | --------------------------------------------------------- |
| `DATABASE_URL`          | required                 | Postgres connection string                                |
| `TEST_DATABASE_URL`     | `…/sweety_test`          | Database used by the server tests                         |
| `JWT_SECRET`            | required                 | Signing key (32+ chars enforced in production)            |
| `JWT_EXPIRES_IN`        | `1d`                     | Token lifetime                                            |
| `BCRYPT_ROUNDS`         | `10`                     | bcrypt cost factor                                        |
| `APP_TIMEZONE`          | `Asia/Kolkata`           | Fallback zone for "today", and the reminder job           |
| `CLIENT_ORIGIN`         | `http://localhost:5173`  | Allowed CORS origin                                       |
| `REDIS_URL`             | `redis://localhost:6379` | Cache and job queue                                       |
| `CACHE_ENABLED`         | `true`                   | Set `false` to skip Redis for reports                     |
| `CACHE_TTL_SECONDS`     | `3600`                   | Lifetime of a cached report                               |
| `REMINDER_CRON`         | `0 21 * * *`             | When the reminder job runs (in `APP_TIMEZONE`)            |
| `PORT`, `LOG_LEVEL`     | `4000`, `info`           |                                                           |
| `VITE_API_PROXY_TARGET` | `http://localhost:4000`  | Where the Vite dev server proxies `/api` (shell variable) |

## API

All endpoints are under `/api`. Everything except auth and health needs
`Authorization: Bearer <token>`. The client also sends `X-Timezone` (see Notes).

| Method | Path                                  | Role    | Description                                       |
| ------ | ------------------------------------- | ------- | ------------------------------------------------- |
| GET    | `/health`                             | –       | Database and Redis status                         |
| POST   | `/auth/register`                      | –       | `{ name, email, password, role? }`                |
| POST   | `/auth/login`                         | –       | `{ email, password }` → `{ user, token }`         |
| GET    | `/auth/me`                            | any     | Current user                                      |
| GET    | `/readings?page&limit&from&to`        | patient | Paginated, newest first                           |
| POST   | `/readings`                           | patient | `{ date: 'YYYY-MM-DD', slot, value }`             |
| PUT    | `/readings/:id`                       | patient | Same body as POST                                 |
| DELETE | `/readings/:id`                       | patient |                                                   |
| GET    | `/reports?date=YYYY-MM-DD`            | patient | Daily, month-to-date, previous month + series     |
| GET    | `/reminders`                          | patient | Last week's days that still have missing readings |
| GET    | `/sharing/doctors`                    | patient | Doctors I share with                              |
| POST   | `/sharing/doctors`                    | patient | `{ email }` of a doctor account                   |
| DELETE | `/sharing/doctors/:doctorId`          | patient | Stop sharing                                      |
| GET    | `/doctor/patients`                    | doctor  | Patients who share with me                        |
| GET    | `/doctor/patients/:patientId/reports` | doctor  | Same payload as `/reports`                        |

Slots: `morning_fasting`, `after_breakfast`, `after_lunch`, `after_dinner`.

Errors always look like `{ "error": { "message": "…", "field": "value" | null } }`: 400 for
validation, 401 when not logged in, 403 for the wrong role, 404 when something doesn't exist
or isn't yours, 409 for conflicts (slot taken, daily limit, email taken).

## Project structure

```
sweety/
├── shared/              # slots, limits, error messages and reading validation used by both sides
├── server/
│   ├── src/
│   │   ├── app.js       # express app (imported by tests)
│   │   ├── server.js    # HTTP entry point
│   │   ├── worker.js    # BullMQ entry point
│   │   ├── config.js    # env parsing, fails fast on missing values
│   │   ├── db/          # pool, migration runner, migrations/*.sql, seed
│   │   ├── lib/         # AppError, date ranges, redis clients, logger
│   │   ├── middleware/  # auth, time zone, rate limit, error handling
│   │   └── modules/     # auth, users, readings, reports, sharing, doctor, reminders
│   │                    # each split into routes → controller → service → repository
│   └── tests/           # unit/ and integration/
├── client/
│   └── src/
│       ├── api/         # fetch wrapper + endpoint functions
│       ├── components/  # ReadingForm, ReportCard, MonthChart, …
│       ├── pages/       # one per route
│       ├── context/     # auth state
│       ├── hooks/       # useAsync, useReportDate
│       └── routes/      # protected/guest route guards
└── docker-compose.yml
```

## How some things work

**Validation lives in one place.** `shared/` holds the slot list, the 40–600 range and every error
message. The API and the React form both import it, so the messages can't drift apart. The form
checks first for instant feedback, and the API checks again because it can't trust the client.

**Duplicate slot and 4-per-day rules.** A `UNIQUE (user_id, reading_date, slot)` constraint is the
real guarantee. The service checks beforehand only to return the exact messages from the brief. If
two requests race, the constraint violation is still turned into the friendly "You already have…"
message. With four slots and one reading per slot, the 4-per-day limit can't actually be exceeded,
but it is checked first so a full day gets the "only 4 readings per day" message.

**Reports.** Each report is one SQL aggregate (`COUNT`, `MIN`, `MAX`, `ROUND(AVG(...), 1)`).
Rounding happens in Postgres to avoid float surprises in JS. The previous-month range is computed
in UTC, so January correctly rolls back to December of the previous year.

**Redis cache.** Reports are cached per patient and date under a key that includes a per-patient
version number. Creating, editing or deleting a reading bumps the version (one `INCR`), so every
cached report for that patient goes stale at once. There's no key scanning, and old entries simply
expire. The version is read before computing a report and bumped after the database write, so a
slow request can never cache stale data under the current version. If Redis is down, reports are
served straight from Postgres.

**Reminder job.** `worker.js` is a separate process. It registers a BullMQ job scheduler with a
fixed id, so restarts don't create duplicate schedules. Every evening it writes one row per patient
with fewer than 4 readings into `reminder_logs`, and a unique key makes retries harmless. Patients
see those days as a "Missed readings" notice, which disappears once they backfill the missing
readings.

**Doctor access.** Anyone can sign up as a doctor, but a doctor sees nothing until a patient adds
them by email on the Sharing page, and the patient can remove them at any time. A doctor asking
for a patient who hasn't shared with them gets a 404 (not 403), so patient ids can't be probed.
Doctors are read-only.

## Notes

### Assumptions

- **"Today" means the user's today.** The browser sends its IANA time zone in an `X-Timezone`
  header, and the future-date check uses it. Without the header (or with an invalid one), the
  server falls back to `APP_TIMEZONE` (Asia/Kolkata). Otherwise a server running in UTC would
  reject a reading for "today" from an Indian user before 5:30 am. A user could fake the header,
  but they'd only be lying about their own data, by at most a day.
- Readings are stored as a calendar `DATE` with no time; the slot already says when in the day.
- The value must be a whole number. Decimals like `120.5` get the "between 40 and 600" message,
  since the brief has a single message for this rule.
- Editing a reading can change its date, slot and value. All rules run again against the target
  date, ignoring the reading being edited.
- The report date can't be in the future either, and defaults to today.
- "Monthly" means the whole previous calendar month, regardless of the selected day.
- Emails are case-insensitive. Passwords are 8–72 characters (bcrypt ignores anything past 72 bytes).
- A doctor can only be added by a patient. There is no admin assigning patients to doctors.
- The seed script uses the time zone of the machine it runs on, so the demo's "today" matches
  the browser that views it.

### What I'd improve with more time

- Store the JWT in an httpOnly cookie instead of `localStorage`, to reduce XSS exposure.
- Add refresh tokens and a way to log out of all devices.
- Verify doctor accounts, or let an admin manage doctor–patient assignments.
- Use a Redis store for rate limiting, so it works across several API instances.
- Send real reminders (email or push) instead of only logging them.
- Save the user's time zone on their profile, so the reminder job can use each patient's own
  evening instead of one app-wide zone.
- Add end-to-end tests (Playwright) for the main flows, and test coverage reporting in CI.
- Add CSV export of readings, which doctors would likely want.
- Add an OpenAPI spec for the API.
