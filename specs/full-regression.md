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
| Staff smoke and sign-in | `tests/staff/seed.spec.ts`, `tests/staff/sign-in.spec.ts`, `tests/staff/sign-in-regression.spec.ts` | Anonymous visit redirects to sign-in. A staff user can sign in, see the home sections, sign out, and request a password reset. |
| Paper processing | `tests/staff/paper/paper-application.spec.ts`, `tests/staff/paper/paper-regression.spec.ts` | The `q4_23` paper path, validation, partner details, savings branches, benefits evidence, legal representative, married income, HMRC, and a benefits full remission. |
| Online processing | `tests/staff/online/process-online-application.spec.ts` | Look up, empty fee, completion, processed and incomplete references, fee approval, refund details, and HMRC. |
| Evidence, part payment, search, and admin | `tests/staff/evidence-checks.spec.ts`, `tests/staff/part-payments.spec.ts`, `tests/staff/search-and-lists.spec.ts`, `tests/staff/admin-and-reports.spec.ts`, `tests/staff/admin-regression.spec.ts` | Evidence and part-payment processing, search and lists, reports, profile, feedback, business entities, and role checks. |
| Letters | `tests/staff/paper/letter-templates.spec.ts` | 45 CSV rows covering the confirmation letter keys, Paper and Online, applicant and representative. |
| Public journeys | `tests/public/online-application.spec.ts` and the other `tests/public/` specs | Checklist, validation, branches, summary, confirmation, cookies, Welsh, static pages, and employment tribunal. |

The public plan is fully automated. The staff plan covers 169 of 174 scenarios.

## Cross-app journeys a full regression must keep

These journeys need both apps running, with the public `SUBMISSION_URL` pointing at `http://localhost:3001`.

1. Citizen submits an online application and receives an `HWF-` reference.
2. Staff look that reference up with **Process an online application**, complete **Application details**, and reach `/applications/:id/digital/confirmation`.
3. The confirmation letter matches the same template rules as a paper application.
4. A completed `HWF-` reference cannot be processed again.
5. An incomplete online application stays on the staff home page and is not processed.

The letter CSV runs the happy path of steps 1 to 3 for the covered letter keys. `tests/staff/online/process-online-application.spec.ts` covers lookup errors, incomplete applications, fee approval, refunds, and HMRC.

## Public application regression

`specs/public/full-regression.md` has 109 scenarios:

| Section | Scenarios | Already automated |
| --- | --- | --- |
| Smoke | 4 | 4 |
| Happy-path journeys | 14 | 14 |
| Validation | 42 | 42 |
| Branches | 12 | 12 |
| Summary, confirmation, session, cookies, Welsh, static pages, employment tribunal, change links | 37 | 37 |

All 109 public scenarios are automated. The public plan covers every question in `config/settings.yml`, including representative, married, Home Office, savings extra, benefits, probate, refund, paper or online, Welsh, cookies, and the help form.

## Staff application regression

`specs/staff/full-regression.md` has 174 scenarios:

| Section | Scenarios | Already automated |
| --- | --- | --- |
| Smoke and authentication | 8 | 8 |
| Paper processing | 50 | 50 |
| Online processing | 11 | 11 |
| Evidence checks | 16 | 16 |
| Part payments | 11 | 11 |
| Search and application lists | 18 | 17 |
| Letter templates and reports | 25 | 25 |
| Admin pages | 25 | 21 |
| Guides and support | 4 | 4 |
| Role differences | 6 | 6 |
| **Total** | **174** | **169** |

The remaining staff scenarios are a successful password change, inviting a previously deleted user, removing a staff member, transferring a staff member, and reprocessing a failed-benefit application with **No**. Failed-benefit letter rows fail while the DWP evidence check is disabled.

## Gaps that a full regression must close

Public:

- The public plan is automated. Remaining public gaps are listed in `specs/public/full-regression.md` and the suite README.

Staff:

- A successful password change, inviting a previously deleted user, removing a staff member, and transferring a staff member
- Reprocessing a failed-benefit application with **No**
- Failed-benefit letters while the DWP evidence check is disabled
- Decision override

## Suggested implementation order

1. Keep the current smoke, paper, letter, online, evidence, part-payment, search, admin, and public specs as the regression gate.
2. Cover the remaining staff admin and failed-benefit reprocess **No** scenarios when those flows can run without changing seeded users or depending on a disabled DWP evidence check.
3. Keep failed-benefit letter rows in the CSV so they pass when the DWP evidence check can finish.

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
