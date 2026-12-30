# Test suite improvement plan

Written 29 December 2026, from a read of the code plus lint, type check, and `--list`. The tests themselves were not run.

An item is ticked only when its change is made and its phase's "Done when" check has been run for it. If an item is dropped or blocked, leave it unticked and add the reason beneath it.

| Phase | Aim | Estimate | Needs the apps running |
| --- | --- | --- | --- |
| 1 | Get a working gate | about 5 minutes | No |
| 2 | Make results honest | about 30 minutes | Yes |
| 3 | Isolate state and remove machine-specific paths | about 35 minutes | Yes |
| 4 | Cut duplication | about 45 minutes | Yes |
| 5 | Fill coverage gaps | about 30 minutes, plus triage | Yes |

Estimates are for the coding agent doing the work. Most of the time is test runs, based on the README timings. Real failures will add to it.

## Phase 1: Get a working gate

- [x] **1.1** Point `.github/workflows/playwright.yml` at `main`. It watches `master`, so it has never run.
- [x] **1.2** Limit CI to lint, type check, and `npx playwright test --list`. The workflow does not start the apps or set credentials, so the browser tests cannot pass there.
- [x] **1.3** Fix the two unused-variable lint errors: `DeclarationPage` in `support/staff/paper/completeApplication.ts`, and `publicHomePage` in PUB-SES-02 in `tests/public/public-pages.spec.ts`.
- [x] **1.4** Tag ST-1.3, ST-1.4, and ST-1.8 in `tests/staff/sign-in-regression.spec.ts`. Neither `test:smoke` nor `test:e2e` runs them.
- [x] **1.5** Set `trace: 'retain-on-failure'` in `playwright.config.ts`. A run without retries saves no trace today, although the README says it does.

**Done when:** `npm run lint` has no errors, `npm run typecheck` passes, every test has a tag, and the workflow passes on GitHub.

Local checks on 29 December 2026: lint 0 errors, typecheck passed, `--list --grep-invert "@smoke|@e2e"` found no tests. The GitHub workflow passed on `main` after commit `3840ebf`.

## Phase 2: Make results honest

### Letter scenarios

- [x] **2.1** Make each row in `data/letter-scenarios.csv` its own test. All 45 rows are one test, so a failing row makes `test:e2e` repeat all of them twice.
- [x] **2.2** Keep writing `results/letter-scenarios.csv`, including after a retry or a partial run.
- [x] **2.3** Skip the eight `BEN-NO` rows, with a reason, while the DWP evidence check is disabled. They failed in the last saved run on 22 December.

### Tests that pass without proving the scenario

- [x] **2.4** ST-2.34 and ST-6.16: skip with a reason when paper evidence is blocked, instead of returning early and passing. ST-6.16 also carries ST-6.18.
- [x] **2.5** ST-7.21 and ST-7.22: check the report output or download. They only check that a level 1 heading is visible.
- [x] **2.6** ST-8.5: check that access to another real user's profile is refused. It looks for the signed-in user's own email on the next user id.
- [x] **2.7** ST-8.25: change the banner text, check that it appears, then restore it. The test saves without changing anything.
- [x] **2.8** ST-2.32: assert one outcome. It accepts either the evidence page or the declaration page.
- [x] **2.9** ST-6.7: make sure there is more than one page, or skip with a reason. Paging is silently left out when there is one page.

### Failures hidden by the environment or by helpers

- [x] **2.10** PUB-STA-08, PUB-SUM-05, and ST-8.15: mark as environment-limited when a Rails error page is what makes them pass.
- [x] **2.11** `submitPublicSummary` in `support/public/onlineApplication.ts`: remove the silent second submit, or report it in the test results.
- [x] **2.12** Recount the "169 of 174" staff and "109 of 109" public coverage figures in `specs/full-regression.md`, and update the README.

**Done when:** the changed specs have been run on Chromium, and each scenario passes on a real check, fails, or is skipped with a visible reason.

Chromium on 29 December 2026: letter templates 37 passed and 8 `BEN-NO` skipped; paper regression, search, admin, and public pages passed or skipped with a reason. PUB-STA-08 and ST-8.15 skipped because local Notify has no template. PUB-SUM-05 skipped because stopping the staff app shows a Rails connection error instead of the handled submission message. `staff-down` now stops and starts the staff port from `BASE_URL`.

## Phase 3: Isolate state and remove machine-specific paths

- [x] **3.1** Give admin its own saved session. Admin tests replace the shared staff session and restore it afterwards.
- [x] **3.2** Stop `persistStaffSession` in `fixtures/fixtures.ts` from saving an admin session to the staff file.
- [x] **3.3** Replace the hard-coded user paths with repo-relative paths, `STAFF_APP_ROOT`, and a new `PUBLIC_APP_ROOT`. They are in `staffApp.ts`, `sessionTimeout.ts`, `start-staffapp.sh`, and `expire-public-session.sh` under `support/public/`, and in the default guide path in `support/letterTemplates.ts`. Add the new variable to `.env.example` and the README.
- [x] **3.4** Move PUB-SUM-05 to its own project that runs last. It stops and restarts the staff app mid-suite.

**Done when:** the staff specs and `public-pages.spec.ts` pass on Chromium, and no user-specific path is left in `support/`.

Chromium on 29 December 2026: the staff specs and `public-pages.spec.ts` passed or skipped with a reason. No `PaulYardley`, `C:\Users`, or `/Users/` path is left in `support/`.

## Phase 4: Cut duplication

- [x] **4.1** Replace the plan text copied into the specs with scenario ids. Comments are 3,818 of 8,624 lines under `tests/`.
- [x] **4.2** Add a script that checks the scenario ids in `tests/` against `specs/`, and run it in CI.
- [x] **4.3** Merge the two copies of the public journey in `support/public/onlineApplication.ts` and `support/public/reachQuestion.ts`.
- [x] **4.4** Reuse `skipHmrcIfNeeded` in `pages/staff/EvidenceCheckPage.ts` in place of the repeated blocks.
- [x] **4.5** Split up `pages/public/QuestionPage.ts`, which is about 400 lines.
- [x] **4.6** Run staff tests on Chromium only. Keep Chromium, Firefox, and WebKit for public tests.
- [x] **4.7** Update the README commands, counts, and times to match.

**Done when:** the full Chromium suite gives the same results as before the phase, and the id check passes.

Chromium on 29 December 2026: 234 passed and 14 skipped in 48.0 minutes. The skips were PUB-STA-08, ST-8.15, the eight `BEN-NO` letter rows, ST-2.34, ST-6.7, ST-6.16, and ST-6.17. `npm run check:ids` checked 322 scenario ids.

## Phase 5: Fill coverage gaps

- [x] **5.1** Successful staff password change, with a throwaway user.
- [x] **5.2** Remove a staff member, with a throwaway user.
- [x] **5.3** Transfer a staff member, with a throwaway user.
- [x] **5.4** Invite a previously deleted user. Local development has no Notify invitation template, so this may be blocked.
- [x] **5.5** Decision override, including Application complete with no letter.
- [ ] **5.6** Reprocess a failed-benefit application with **No**. Blocked while the DWP evidence check is disabled.
- [x] **5.7** Add axe accessibility scans of the main public pages, and update the out-of-scope list in `specs/full-regression.md`.

**Done when:** each new test passes on Chromium, and `specs/` and the README list the new coverage.

Chromium on 29 December 2026: ST-8.9, ST-8.16, ST-8.17, ST-8.18, the decision override, and the five public axe scans passed. ST-6.17 skipped with the reason that the DWP evidence check is disabled, so a failed-benefit application cannot be created. `specs/` and the README list the new coverage.

## Decisions needed

- [ ] **D1** Should CI eventually run the browser tests? Suggested: decide after phase 3. It means building both Rails apps, PostgreSQL, and Redis in the workflow. The repo is public, so uploaded traces could expose test credentials.
- [x] **D2** Is it a defect that the technical help form accepts `notanemail`? PUB-STA-07 is titled "invalid email rejected", but its test asserts that the address is accepted. If it is a defect, the test should fail or be marked as a known issue.

Decided 30 December 2026: an invalid email on the technical help form is a defect. PUB-STA-07 now expects an error, and the test fails when no error message is shown.
