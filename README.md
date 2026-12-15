# QADAM — Step out. Feel more.

A Kazakhstan travel guide continued from the same Midterm 2 project. The five public pages retain their design, photos, navigation, slider, modal, search, filters, sorting, favourites, theme, FAQ and form counter. The Final adds an Express server, PostgreSQL persistence, five API routes and a separate local admin page.

**Submission note:** the assessment PDF allows 1–4 students. This team reports five members. Confirm the five-person arrangement with the instructor; the code cannot resolve this requirement. Actual names and teacher feedback were not supplied. Replace Member 1–5 with your real names and agree on the responsibilities below.

## Run locally (Windows / macOS / Linux)

Prerequisites: Node.js 20 or newer with npm, PostgreSQL running, and your own PostgreSQL username/password. PostgreSQL 17 is a suitable version. This is a Node application: do not open HTML by double-clicking or use Live Server.

1. Extract the project, then open the folder containing `package.json` in VS Code.
2. In pgAdmin, connect to your local PostgreSQL server. Right-click **Databases → Create → Database**, enter `qadam`, and save. Alternatively run `CREATE DATABASE qadam;` from a connection to the `postgres` database, outside a transaction.
3. Copy `.env.example` to `.env` in the project root. Turn on file extensions in Explorer so the name does not become `.env.txt`. Set `PGUSER` and `PGPASSWORD` to your own local credentials. Keep `PGDATABASE=qadam`, `PGHOST=localhost`, `PGPORT=5432`, `PORT=3000`. Never commit `.env` or post a password in chat.
4. In a terminal in this folder run:

```sh
npm ci
npm run db:init
npm start
```

5. Open **http://localhost:3000/**. Open **http://localhost:3000/admin.html** directly for administration. Stop Node with Ctrl+C. On later runs, start PostgreSQL and run `npm start` again.

`db:init` creates missing tables and seeds ten destinations. It does not drop tables or delete requests. Seed conflicts are ignored; existing edits are retained. If you deliberately delete a seed destination, re-running the seed can recreate it. Do not reinitialise during the persistence demonstration.

**Troubleshooting:** connection refused → start PostgreSQL/check host and port; authentication failed → correct your local password; database missing → create `qadam`; address in use → stop the other Node process or change PORT and the browser address. The terminal prints startup/database errors. The browser displays a short API failure instead of a false success.

## Continue your existing repository

Use the same `AAnelyaa/qadam` repository and keep its Git history. Copy this project's contents into your existing checkout. The original HTML/CSS/JS/assets now live under `public/`; remove their older duplicate copies from the repository root after checking the new files. Keep the root documentation and photo credits. Do not copy `node_modules`, `.env` or another `.git` directory. Review `git status` and the diff before making a truthful commit such as `Add Express API, PostgreSQL persistence and final admin page`.

This archive has not been pushed to GitHub. Your old GitHub Pages URL remains the Midterm static deployment: GitHub Pages does not run Node or PostgreSQL. The assessment requires the local server/database demonstration; online hosting is optional. Do not upload `.env` to make the static URL work.

## Structure

- `public/`: five original public pages, local photos, styles and vanilla JS; `admin.html` is accessible only by its direct address, with no public navigation link.
- `server/index.js`: connection check and server startup; `server/app.js`: five routes and error handling; `server/db.js`: connection pool; `server/validation.js`: independent input checks; `server/photo-library.json`: allowed local photos and their credits.
- `database/schema.sql`, `database/seed.sql`: two tables and ten real destination entries.
- `scripts/init-db.js`: transactional setup; `tests/`: validation and opt-in integration checks.
- `docs/presentation.pdf`: six-slide pitch; `DEFENSE_KZ.md`: five-person demonstration plan; `docs/TEST_RESULTS.md`: actual checks and limits.
- `docs/midterm2-data.js`: reference archive of the former static data, never loaded by the website.

## API (same origin)

| Method | Route | Input | Success | Errors |
|---|---|---|---|---|
| GET | `/api/destinations` | None | 200, array | 500 |
| POST | `/api/destinations` | name, category, image, description | 201, created object | 400, 413, 500 |
| DELETE | `/api/destinations/:id` | Positive integer ID | 204, empty body | 400, 404, 500 |
| POST | `/api/trip-requests` | name, email, date (YYYY-MM-DD), guests (integer), message (optional) | 201, saved object | 400, 413, 500 |
| GET | `/api/trip-requests` | None | 200, newest-first array | 500 |

Bodies and errors are JSON except DELETE success: HTTP 204 requires an empty body. Validation errors contain `error` plus field messages in `fields`. Unknown API routes return JSON 404. Invalid JSON returns 400. Unexpected database failures are logged with `console.error` and return a short 500 without credentials or SQL.

Destinations: name 2–100 trimmed characters, category `city|water|mountain|canyon`, image from the local photo allowlist, description 10–1000 trimmed characters. Photo credits come from the server allowlist. Trip requests: name 1–100, basic valid email up to 254, real date today or later (server timezone Asia/Qyzylorda), integer guests 1–10, optional message up to 300. Browser checks improve feedback; server validation still runs when JavaScript/browser checks are bypassed.

All visitor-provided query values use PostgreSQL `$1`, `$2`, etc. Dynamic text is rendered with `textContent`/DOM creation. This local coursework admin intentionally has no login, as the brief allows; a real public deployment would need authentication and authorisation before exposing request data or write endpoints.

## Database fields

| Table | Field | Type / constraints |
|---|---|---|
| destinations | id | SERIAL PRIMARY KEY |
| destinations | name | VARCHAR(100), NOT NULL, UNIQUE, length CHECK |
| destinations | category | VARCHAR(20), NOT NULL, allowed-values CHECK |
| destinations | image | VARCHAR(255), NOT NULL |
| destinations | description | TEXT, NOT NULL, length CHECK |
| destinations | photo_author | VARCHAR(200), NOT NULL, default empty |
| destinations | photo_license | VARCHAR(100), NOT NULL, default empty |
| destinations | photo_source, photo_license_url | TEXT, NOT NULL, default empty |
| destinations | created_at | TIMESTAMPTZ, NOT NULL, default NOW() |
| trip_requests | id | SERIAL PRIMARY KEY |
| trip_requests | name | VARCHAR(100), NOT NULL, length CHECK |
| trip_requests | email | VARCHAR(254), NOT NULL, @ CHECK |
| trip_requests | travel_date | DATE, NOT NULL |
| trip_requests | guests | INTEGER, NOT NULL, 1–10 CHECK |
| trip_requests | message | VARCHAR(300), NOT NULL, default empty |
| trip_requests | created_at | TIMESTAMPTZ, NOT NULL, default NOW() |

The tables represent independent catalogue entries and general travel enquiries. An enquiry does not select one destination, so no artificial foreign key is added. Ten seeds reuse eight existing credited photos where the location matches (Aktau/Altyn-Emel and Kok Tobe/Almaty). See PHOTO_CREDITS.md.

## Reviewed issues / fixes

No separate teacher feedback was provided; these are verified implementation changes, not invented instructor comments.

| Previous behaviour / issue | Final fix | Location |
|---|---|---|
| Hero mountains kept the same brightness across themes | Scene brightness and overlay now follow the body theme | public/final.css |
| Catalogue used a hardcoded array | async/await API fetch, loading/error/retry and live refresh | public/js/destinations.js |
| Form only demonstrated local validation | Real JSON POST, saved ID, server errors, reset only after success | public/js/about.js |
| Saved IDs were restricted to the original 8 records | Positive IDs from newly created destinations also work | public/js/common.js |
| No persistent catalogue or enquiries | Two real PostgreSQL tables, 10 seeds, five routes | server/, database/ |
| No administrator operations | View requests, add and delete destinations | public/admin.html, public/js/admin.js |
| Old copy described an offline demo | Copy now explains server-backed enquiries and distinguishes booking | public/about.html, public/journal.html |

## Five-person responsibility / pitch plan

| Team member | Responsibility | Main files |
|---|---|---|
| Argynbek Anel | Burger Menu, Modal Window and Light/Dark mountain background | public/js/common.js, public/js/destinations.js, public/final.css |
| Yessimzhan Meruyert | Catalogue, Fetch API, Loading/Error, search, filtering and sorting | public/js/destinations.js, public/js/api.js |
| Salim Amina | PostgreSQL tables, seed data and database initialisation | database/schema.sql, database/seed.sql, server/db.js, scripts/init-db.js |
| Kuralova Gulaiym | Travel request form, browser/server validation and character counter | public/js/about.js, server/validation.js, server/app.js |
| Surat Nurzat | Express API and admin: viewing requests, adding and deleting destinations | server/index.js, server/app.js, public/admin.html, public/js/admin.js |

This is a proposed final division, not a claim that someone authored commits they did not make. Each member should understand their code, make actual contributions under their own account when required, and speak in the pitch. Read DEFENSE_KZ.md for the exact five-minute sequence.

## Verification

```sh
npm test
```

Runs validation checks, controlled Express route checks and jsdom interaction checks. See docs/TEST_RESULTS.md for the distinction between mocks and real PostgreSQL checks. The destructive-write integration suite is skipped by default. To run it, create a separate disposable database (for example `qadam_integration`), initialise it with `PGDATABASE=qadam_integration npm run db:init`, and run `QADAM_TEST_DATABASE=1 PGDATABASE=qadam_integration npm run test:integration` on bash. PowerShell: set `$env:PGDATABASE='qadam_integration'`, run `npm run db:init`, set `$env:QADAM_TEST_DATABASE='1'`, then run `npm run test:integration`. Never use a real enquiries database for this test. It checks five endpoints, validation, duplicate names, injection-as-data, restart persistence, 204/404, public pages and private source files.

Before defence: submit a new enquiry, see it in admin, stop/restart Node without reseeding, and see it again. Add a temporary destination, refresh the public catalogue, then delete it. Show invalid form fields and explain independent server validation. Toggle theme on Home, test burger on a narrow viewport and modal ×/Escape/outside/focus. Check docs/TEST_RESULTS.md for environment limitations, and test the full stack on the presenting laptop.
