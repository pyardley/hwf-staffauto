# Full regression plan for Help with Fees

This is the suite-level plan for a full Playwright regression of both Help with Fees apps:

- Public application: `http://127.0.0.1:3000/`
- Staff application: `http://127.0.0.1:3001/`

The detailed scenarios are in:

- `specs/public/full-regression.md`
- `specs/staff/full-regression.md`

Existing journey plans remain the source for the scenarios already automated:

- `specs/public/online-application.md`
- `specs/staff/paper/paper-application.md`
- `specs/staff/online/process-online-application.md`

## What the current suite already covers

| Area | Spec | What it proves |
| --- | --- | --- |
| Staff smoke and sign-in | `tests/staff/seed.spec.ts`, `tests/staff/sign-in.spec.ts` | Anonymous visit redirects to sign-in. A staff user can sign in and see **Start now**. |
| Paper processing | `tests/staff/paper/paper-application.spec.ts` | The `q4_23` paper path, the main validation checks, married partner details opening, fee approval, refund discretion, children **Yes** revealing age bands, benefits **Yes** skipping children, declaration blank and litigation friend, HMRC after a full income remission, search for the issued reference, and **Change** links. |
| Letters | `tests/staff/paper/letter-templates.spec.ts` | 37 CSV rows covering 14 confirmation letter keys, Paper and Online, applicant and representative. |
| Public journeys | `tests/public/online-application.spec.ts` | Checklist, empty fee submit, applicant and litigation-friend references, savings £16,000 or more, refund skipping paper-or-online, Finish without the checkbox, and summary without the declaration. |

The current suite is a journey suite. It is not yet a full regression of either app.

## Cross-app journeys a full regression must keep

These journeys need both apps running, with the public `SUBMISSION_URL` pointing at `http://localhost:3001`.

1. Citizen submits an online application and receives an `HWF-` reference.
2. Staff look that reference up with **Process an online application**, complete **Application details**, and reach `/applications/:id/digital/confirmation`.
3. The confirmation letter matches the same template rules as a paper application.
4. A completed `HWF-` reference cannot be processed again.
5. An incomplete online application stays on the staff home page and is not processed.

The letter CSV already runs the happy path of steps 1 to 3 for the covered letter keys. Dedicated online-processing specs are still needed for lookup errors, incomplete applications, fee approval, refunds, and HMRC.

## Public application regression

`specs/public/full-regression.md` has 109 scenarios:

| Section | Scenarios | Already automated |
| --- | --- | --- |
| Smoke | 4 | 1 |
| Happy-path journeys | 14 | 4 |
| Validation | 42 | 3 |
| Branches | 12 | 2 |
| Summary, confirmation, session, cookies, Welsh, static pages, employment tribunal, change links | 37 | 0 |

Of the 109 public scenarios, 10 are already automated and 99 are not. The public plan covers every question in `config/settings.yml`, including representative, married, Home Office, savings extra, benefits, probate, refund, paper or online, Welsh, cookies, and the help form. Question pages, summary, and confirmation were planned from the Cucumber features and the existing Playwright tests, because the planning browser could not create a live application session.

## Staff application regression

`specs/staff/full-regression.md` has 174 scenarios:

| Section | Scenarios | Already automated |
| --- | --- | --- |
| Smoke and authentication | 8 | 2 |
| Paper processing | 50 | 33 |
| Online processing | 11 | 2 |
| Evidence checks | 16 | 1 |
| Part payments | 11 | 0 |
| Search and application lists | 18 | 0 |
| Letter templates and reports | 25 | 7 |
| Admin pages | 25 | 0 |
| Guides and support | 4 | 0 |
| Role differences | 6 | 0 |
| **Total** | **174** | **45** |

Paper processing and the covered letter keys are the only staff areas with substantial Playwright coverage today. Online processing is exercised only through the letter CSV and the public journey tests that complete a staff lookup. Evidence, part payment, search lists, admin, and reports are not yet Playwright specs.

## Gaps that a full regression must close

Public:

- Remaining question validation
- Married, legal representative, Home Office, savings extra, benefits, children, probate, and paper journeys
- Summary **Change** links
- Cookies, Welsh, static pages, and the employment tribunal branch

Staff:

- Dedicated online lookup and completion specs
- Evidence check completion, including incorrect evidence as its own spec rather than only a letter row
- Part-payment ready and not-ready journeys
- Search, processed applications, deleted applications
- Failed-benefit letters, evidence-request letter, decision override, and next-steps-only confirmation
- Admin, reports, guides, and feedback
- Role differences for user, manager, and admin

## Suggested implementation order

1. Keep the current smoke, paper, letter, and public journey specs as the regression gate.
2. Add dedicated online-processing specs from `specs/staff/online/process-online-application.md`.
3. Add evidence and part-payment completion, including the remaining letter keys.
4. Add the remaining public branches and the highest-risk validation checks.
5. Add search, lists, admin, reports, and role checks.
6. Add Welsh, cookies, static pages, and the employment tribunal branch.

Generate tests from the detailed plans with `playwright-test-generator`. Keep page objects in the existing split: `pages/public/`, `pages/staff/paper/`, and `pages/staff/online/`.

## Environment

- Redis on 6379 and PostgreSQL on 5432.
- Both Rails apps started with `RAILS_RELOADING=false`.
- Staff on port 3001, public on port 3000.
- `band_calculation` on.
- DWP and HMRC checker banners working for income and benefits journeys.
- Staff user office has at least one jurisdiction.
- One Playwright worker against the local Puma servers.

## Out of scope for this functional regression

- Accessibility scans, load testing, and health endpoints
- Actual email delivery
- Direct API calls
- The pre-UCD part-payment letter, unless a separate environment turns `band_calculation` off
