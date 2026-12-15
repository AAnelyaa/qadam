# Verification record — 14 December 2026

## Completed

- `npm test`: 8 checks pass, 0 fail; 1 opt-in real HTTP/PostgreSQL integration check skipped.
- Three server-validation checks: blank names, email/date/leap-year/guest bounds, category/photo allowlist and descriptions.
- Express route check with a controlled pool double: all five routes, parameter arrays, invalid input 400, created 201, empty-body DELETE 204, missing 404, logged generic 500. This is not an actual network/database integration test.
- Four jsdom checks: theme brightness changes and burger Escape/focus; fetched catalogue, search, ID > 8 favourites, modal open/close/focus and API retry; form resets only on successful save and retains values on error; admin lists escaped visitor text and adds/deletes using API calls. API responses are controlled doubles; dialog methods are shimmed. jsdom does not verify actual visual layout or native dialog browser behaviour.
- Actual PostgreSQL 17.9 standalone mode: schema.sql creates both tables; seed.sql yields 10 destinations; a request inserted in one database process is present after starting a new process. Guest-range and category CHECK constraints reject bad rows. These checks used a separate QA cluster, never application credentials or data. No QA database is included in the archive.
- All local HTML src/href targets exist. JavaScript syntax checks pass. PDF rendered to images and all six slides visually inspected.

## Remaining on the presenting laptop

The execution environment disallowed the loopback connection needed by the live Node/PostgreSQL combination. A preview could not start because its PostgreSQL connection was refused. No live browser/layout or combined HTTP/PostgreSQL restart test is claimed.

Run the opt-in integration test against a disposable PostgreSQL database as described in README.md. Then manually verify at localhost:3000:

1. Catalogue loading, search, filtering, sort, favourites, details ×/outside/Escape/focus.
2. Form invalid fields; successful JSON save; admin list; failure message without reset.
3. Admin add → public Refresh → delete; request persists after Ctrl+C and npm start.
4. Light/dark on all three Home scenes; 390px phone, 768px tablet, laptop; burger and keyboard controls. Check browser console and network status.
5. Show both tables in pgAdmin; review actual Git diff and team names; confirm instructor permission for five students.

The included tests intentionally do not pretend that mocked API responses prove real database integration. The full-stack demonstration is a required local pre-defence check.
