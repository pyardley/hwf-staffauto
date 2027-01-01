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
| 6 | Staff processing, queues, and list controls | about 60 minutes | Yes |
| 7 | Staff admin, user filters, banners, and reports | about 45 minutes | Yes |
| 8 | Public journeys, validation, multi-tab, and Welsh | about 50 minutes | Yes |
| 9 | Accessibility scans across interactive public and staff pages | about 35 minutes | Yes |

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

## Phase 6: Staff processing, queues, and list controls

Added 1 January 2027 after exploring `hwf-publicapp` (`http://127.0.0.1:3000`) and `hwf-staffapp` (`http://127.0.0.1:3001`) locally.

- [x] **6.1** Waiting-list filtering and two-level sorting on **Waiting for evidence** (`/evidence_checks`) and **Waiting for part-payments** (`/part_payments`): Jurisdiction filter, primary sort radios (**Newest first** / **Oldest first**), **Then by** dropdown (**Form name**, **Case number**, **Court fee**), clickable column header sorts, **Reset sorting**, and `/evidence_checks` pagination.
- [x] **6.2** **Processed applications**, **Deleted applications**, and **Find an application** list controls: Jurisdiction filter on processed/deleted lists, searching by applicant name and case number (not only reference), sorting multi-row search results by column header, and resuming an in-progress draft from **Your last applications** on the home page.
- [x] **6.3** Evidence-check and part-payment **Check details** Change links and rejection/return branches: Change links on `evidence/:id/summary` (**Ready to process**, **Total income**, **Reasons**) and `part_payments/:id/summary` (**Ready to process**, **Reasons**); blank validation on `accuracy_incorrect_reason` and `accuracy_failed_reason`; **Return application** with **Staff error** (including required `staff_error_details` validation) and **Not arrived or late**; and blank/invalid income validation on `evidence/:id/income`.
- [x] **6.4** Uncovered paper processing branches and Check details variants: end-to-end **probate** submission (deceased name/date validation, Check details values, and Change links), **emergency** case submission with reason, **children** entered across both `0–13` and `14+` age bands (income threshold effect and Check details), **Average income for last three calendar months**, `None of the above` income kind (alone and combined with another option) plus Child Benefit without children, and married/representative Check details values and Change links.
- [x] **6.5** Uncovered online processing branches: refund online Check details values and **Date fee paid** Change link, online **emergency** case, online **discretion** (date received more than 3 months after submission), blank manager validation on online fee approval, and online Check details for married, children, probate, and representative applications.
- [x] **6.6** Staff **Old scheme templates** (`/letter_templates`), **Accessibility statement** (`/accessibility_statement`), and **Pending benefit applications** (`/dwp_failed_applications`): verify the pages render and links work (ST-7.1 checks the Old scheme link is visible without opening it).
- [x] **6.7** HMRC income checking flow (`/evidence_checks/:id/hmrc/new` to `/hmrc/:id` and `hmrc_summary`): test date-range validation errors locally; full HMRC match, additional income, and HMRC summary completion require HMRC API credentials or a local stub (mark as environment-limited if unconfigured).

**Done when:** the new staff specs pass (or skip with an explicit environment reason for 6.7) on Chromium, `npm run check:ids` passes, and `specs/` and the README list the new coverage.

Chromium on 1 January 2027: 32 passed and ST-4.25 skipped because local HMRC cannot complete the income match. `npm run check:ids` checked 358 scenario ids. Online discretion is required when the date received is more than 3 months after the citizen submitted, not when the fee was paid more than 3 months ago. ONLINE-11 backdates the submitted date, then chooses **Yes**.

## Phase 7: Staff admin, user filters, banners, and reports

- [x] **7.1** Staff user search, filters, and deleted-user restore: `/users/search` by name and office, `/users` **Last logged in filter** (**Activity** active/inactive, **Office** for admin, **Clear**), `/users/deleted` listing a removed throwaway user, and **Restore** (`PATCH /users/:id/restore`) returning them to `/users`.
- [x] **7.2** Office creation and editing: `/offices/new` (create an office and reject a blank name) and `/offices/:id/edit` (update name/jurisdictions), cleaning up any throwaway office afterwards.
- [x] **7.3** DWP and HMRC status banner toggles: on `/dwp_warnings/edit` and `/hmrc_warnings/edit`, save an override (`offline` / `online`), confirm the banner updates on home and sign-in, and restore the original setting in `finally` (ST-7.23 only checks headings).
- [x] **7.4** Additional report forms and validation: submit date ranges and check output or validation errors on `/report/raw_data`, `/report/applications_by_court`, `/report/power_bi` (extracts 1–3), `/reports/finance_report` (blank/invalid dates and filters), and `/reports/finance_transactional_report` (validation errors).

**Done when:** the admin and report specs pass on Chromium, leave no throwaway users/offices or altered banners behind, and `specs/` and the README list the new coverage.

Chromium on 1 January 2027: 5 passed in `tests/staff/admin-controls.spec.ts` (7 including setup). A new office has no jurisdiction checkboxes until a business entity is assigned, so ST-8.28 updates the name and checks that notice. An invalid finance date such as 31/02/2026 is treated as blank. Leftover Playwright offices and users from earlier hung runs were removed. DWP and HMRC stayed on `default_checker`. `npm run check:ids` checked 363 scenario ids. `specs/` and the README list the new coverage.

## Phase 8: Public journeys, validation, multi-tab, and Welsh

- [ ] **8.1** Multi-tab / concurrent application isolation: open two `/applications/:app_id/...` flows in separate tabs of the same browser context, enter distinct answers in each, and confirm neither overwrites the other's answers or Check your answers summary.
- [ ] **8.2** **Go to previous page** (Back) navigation across public questions (and Back links in the staff paper flow), confirming previously entered answers remain populated.
- [ ] **8.3** Public validation gaps: `contact` (invalid email format, and ticking feedback opt-in without an email), `national_insurance` and `partner_national_insurance` (blank when Yes, invalid format and disallowed prefixes), `income_kind` (`None of the above` combined with another option; `None of the above` alone skipping income amount/period), `income_period` (blank, negative, or `>= £1,000,000` amount, missing period, and **average over the last 3 calendar months** path), `savings_and_investment_extra` upper bound (`>= £16,000`), and remaining required fields on `legal_representative_detail` (last name, email, address).
- [ ] **8.4** Public Check-your-answers values and Change links for non-standard journeys (married, litigation friend, legal representative, refund, probate, Home Office, children age bands, savings between limits, claim and form numbers), plus rejecting analytics cookies on the banner and changing preferences from **Yes** back to **No** on `/cookies`.
- [ ] **8.5** End-to-end Welsh (`locale=cy`) journey through Check your answers and Confirmation, plus Welsh validation error messages (only home, checklist, fee, and form name are checked today).

**Done when:** the new public specs pass across Chromium, Firefox, and WebKit, `npm run check:ids` passes, and `specs/` and the README list the new coverage.

## Phase 9: Accessibility scans across interactive public and staff pages

- [ ] **9.1** Extend `tests/public/accessibility.spec.ts` beyond the five static pages to scan interactive public pages: key question pages (including error-summary state), Check your answers, Confirmation, `/privacy-policy`, and `/accessibility-statement`.
- [ ] **9.2** Add axe-core scans for the staff application (`tests/staff/accessibility.spec.ts`): sign-in, home, paper application steps (including error state and Check details), Waiting for evidence, Waiting for part-payments, Processed applications, and admin reports/staff pages (excluding third-party Google Charts containers where needed, as noted on `/accessibility_statement`).

The public and staff scans are in place, and Chromium passed. Firefox 1586 is blocked by Application Control (`spawn UNKNOWN`). WebKit 2405 reports missing `javascriptcore.dll` and `jpeg62.dll`, which are present on disk and blocked the same way. 9.1 and 9.2 stay unticked until the public scans pass on Firefox and WebKit.

**Done when:** public axe scans pass on Chromium, Firefox, and WebKit, staff axe scans pass on Chromium, and `specs/full-regression.md` reflects the expanded accessibility scope.

## Decisions needed

- [ ] **D1** Should CI eventually run the browser tests? Suggested: decide after phase 3. It means building both Rails apps, PostgreSQL, and Redis in the workflow. The repo is public, so uploaded traces could expose test credentials.
- [x] **D2** Is it a defect that the technical help form accepts `notanemail`? PUB-STA-07 is titled "invalid email rejected", but its test asserts that the address is accepted. If it is a defect, the test should fail or be marked as a known issue.

Decided 30 December 2026: an invalid email on the technical help form is a defect. PUB-STA-07 now expects an error, and the test fails when no error message is shown.
