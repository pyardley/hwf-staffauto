# Specs

Markdown test plans produced by `playwright-test-planner`. The generator turns a plan in this folder into spec files under `tests/`.

Plans follow the same split as page objects: `staff/paper/`, `staff/online/`, and `public/`.

Full regression plans for both apps:

- `specs/full-regression.md` — suite-level plan across the public app and the staff app
- `specs/public/full-regression.md` — public application
- `specs/staff/full-regression.md` — staff application

## Test case references

Every scenario in the plans has a unique reference:

- `PAPER-01` — `specs/staff/paper/paper-application.md`
- `ONLINE-01` — `specs/staff/online/process-online-application.md`
- `PUBJ-01` — `specs/public/online-application.md`
- `ST-1.1` — `specs/staff/full-regression.md`
- `PUB-S-01` — `specs/public/full-regression.md`

The matching Playwright test title starts with that reference. The test also carries a comment with the plan path, steps, and expected result.
