# hwf-staffauto

End-to-end tests for the HMCTS Help with Fees staff application at [http://127.0.0.1:3001/](http://127.0.0.1:3001/) and the public application at [http://127.0.0.1:3000/](http://127.0.0.1:3000/), built with [Playwright](https://playwright.dev) and TypeScript.

Page objects extend `BasePage`. Staff sign-in and home are in `pages/staff/`. Paper processing is in `pages/staff/paper/`. Completing an online application on the staff app is in `pages/staff/online/`. The citizen journey is in `pages/public/`. Tests and plans use the same split under `tests/` and `specs/`. Shared widgets live in `components/`. Tests get page objects through `fixtures/fixtures.ts` rather than constructing them inline.

Plans for the journeys live under `specs/`.

## Contents

- [Project structure](#project-structure)
- [What you need](#what-you-need)
- [Install](#install)
- [Start the applications](#start-the-applications)
  - [Feature switches](#feature-switches)
  - [Users](#users)
- [Run the tests](#run-the-tests)
  - [Test runs](#test-runs)
- [What the suite covers](#what-the-suite-covers)
  - [Smoke](#smoke-testsstaffseedspects-testsstaffsign-inspects)
  - [Sign-in and home](#sign-in-and-home-testsstaffsign-in-regressionspects)
  - [Paper application](#paper-application-testsstaffpaperpaper-applicationspects)
  - [Paper regression](#paper-regression-testsstaffpaperpaper-regressionspects)
  - [Paper coverage](#paper-coverage-testsstaffpaperpaper-coveragespects)
  - [Online processing](#online-processing-testsstaffonlineprocess-online-applicationspects)
  - [Evidence checks](#evidence-checks-testsstaffevidence-checksspects)
  - [Evidence processing](#evidence-processing-testsstaffevidence-processingspects)
  - [Part payments](#part-payments-testsstaffpart-paymentsspects)
  - [Search and lists](#search-and-lists-testsstaffsearch-and-listsspects)
  - [List controls](#list-controls-testsstafflist-controlsspects)
  - [Support pages](#support-pages-testsstaffsupport-pagesspects)
  - [Admin and reports](#admin-and-reports-testsstaffadmin-and-reportsspects)
  - [Admin controls](#admin-controls-testsstaffadmin-controlsspects)
  - [Admin regression](#admin-regression-testsstaffadmin-regressionspects)
  - [Letter templates](#letter-templates-testsstaffpaperletter-templatesspects)
  - [LetterTemplates.md coverage](#lettertemplatesmd-coverage)
  - [Adding a letter scenario](#adding-a-letter-scenario)
  - [Public application](#public-application-testspubliconline-applicationspects)
  - [Public regression](#public-regression-testspublicpublic-regressionspects)
  - [Public journeys](#public-journeys-testspublicpublic-journeysspects)
  - [Public pages](#public-pages-testspublicpublic-pagesspects)
  - [Public validation](#public-validation-testspublicpublic-validationspects)
  - [Public coverage](#public-coverage-testspublicpublic-coveragespects)
  - [Public accessibility](#public-accessibility-testspublicaccessibilityspects)
  - [Staff accessibility](#staff-accessibility-testsstaffaccessibilityspects)
- [Not covered](#not-covered)
- [Agents](#agents)
- [License](#license)

## Project structure

The suite is a Playwright and TypeScript project. Page objects, tests, and plans follow the same split: staff sign-in and home, paper processing, online processing on the staff app, and the public application.

```
hwf-staffauto/
  .claude/agents/          Planner, generator, and healer agents
  .github/workflows/       CI workflow
  components/              Shared widgets, such as the staff navigation
  data/                    Letter scenario input
  fixtures/                Playwright fixtures that construct the page objects
  pages/                   Page objects
    staff/                 Sign-in, home, staff admin, evidence, and part payment
    staff/paper/           Paper processing pages
    staff/online/          Staff pages that complete an online application
    public/                Citizen pages on the public app
  specs/                   Markdown plans for the journeys
    staff/paper/
    staff/online/
    public/
  support/                 Shared helpers and journey steps
    staff/                 Role changes and the part-payment check
    staff/paper/           Paper steps and the letter-scenario runner
    staff/online/          Completing an online application on the staff app
    public/                Public application answers
  tests/                   Playwright specs
    staff/                 Setup, smoke, sign-in, evidence, part payment, search, lists, support pages, admin, and accessibility
    staff/paper/           Paper application, paper coverage, and letter templates
    staff/online/          Completing an online application on the staff app
    public/                Public application
  playwright.config.ts     Browsers, timeouts, and the staff session
  package.json             Scripts and dependencies
  tsconfig.json            TypeScript paths for pages, fixtures, and support
  .env.example             Variables copied to `.env`
  CLAUDE.md                Page-object and locator rules
  README.md
```

| Path | What it holds |
| --- | --- |
| `pages/` | Page objects. Each one extends `BasePage`, exposes a `path`, and has no assertions. `pages/README.md` describes the split. |
| `components/` | Shared multi-element widgets. They are plain classes and do not extend `BasePage`. |
| `fixtures/fixtures.ts` | One fixture per page object. Tests take those fixtures instead of constructing pages inline. A public journey uses a second browser tab. |
| `support/` | Journey helpers that span more than one page, plus `testData.ts`, `csv.ts`, and `letterTemplates.ts`. |
| `tests/` | Specs. `tests/staff/auth.setup.ts` signs in and saves `playwright/.auth/staff.json` and `playwright/.auth/admin.json`. |
| `specs/` | Plans written for the planner, generator, and healer. |
| `data/letter-scenarios.csv` | Input rows for the letter test. |
| `results/` | Output of the last letter run. Not committed. |
| `playwright/.auth/` | Saved staff session. Not committed. |
| `.env` | Local URLs and passwords. Not committed. Copy `.env.example`. |

`node_modules/`, `test-results/`, and `playwright-report/` are created by install and by a test run.

## What you need

- Node.js 20 or later, and npm.
- Ubuntu under WSL, with rbenv and Ruby 4.0.10 for both Rails apps.
- Redis on port 6379, and PostgreSQL on port 5432 for the staff app.
- The staff app (`hwf-staffapp`) and the public app (`hwf-publicapp`) checked out beside this repo, so the staff app is `../hwf-staffapp`.
- A staff user whose office has at least one jurisdiction. **Start now** is missing when the office has none.
- `band_calculation` switched on on the staff app. With it on, **Start now** opens **Date received and fee status**, and a date received on or after 27 October 2023 uses the `q4_23` pages.
- The public app's `SUBMISSION_URL` pointing at the staff app (`http://localhost:3001` in development) and the same submission token on both apps. A failed post returns the citizen to the summary with "We couldn't process your application at this time."
- `LetterTemplates.md`, by default `../../../HwF_Public/LetterTemplates.md` from this repo. It lists the staff locale YAML files. The letter tests read those files from `STAFF_APP_ROOT` (default `../hwf-staffapp`).
- The DWP and HMRC checker banners on the staff home page showing that both links are working. The paper income journey finishes on the HMRC evidence page, and that page is only reached when the checker is up.

Both apps should be started with `RAILS_RELOADING=false` when the code is on the Windows drive and Rails is running under WSL. Code reloading and Propshaft's asset sweep stat the whole tree on every request, and that drive makes each request take about half a minute. Each `development.rb` should set:

```ruby
config.enable_reloading = ENV["RAILS_RELOADING"] != "false"
config.assets.sweep_cache = ENV["RAILS_RELOADING"] != "false"
```

With reloading off, a code or translation change is not picked up until that server is restarted. The first request after boot compiles assets and can still take about half a minute. Later requests are a second or less. Leave Playwright on one worker. A second suite against the same Puma queues behind it.

## Install

From this directory:

```powershell
npm install
npx playwright install
copy .env.example .env
```

`npx playwright install` downloads Chromium, Firefox, and WebKit. Fill in `.env`:

| Variable | Purpose |
| --- | --- |
| `BASE_URL` | Staff app. Default `http://127.0.0.1:3001/` |
| `PUBLIC_BASE_URL` | Public app. Default `http://127.0.0.1:3000` |
| `STAFF_EMAIL` | Staff user that can process applications |
| `STAFF_PASSWORD` | Password for that user |
| `ADMIN_EMAIL` | Admin who can open **View staff** and change a role |
| `ADMIN_PASSWORD` | Password for that admin |
| `LETTER_TEMPLATES_DOC` | Optional path to `LetterTemplates.md` |
| `STAFF_APP_ROOT` | Optional path to `hwf-staffapp` when it is not the sibling directory |
| `PUBLIC_APP_ROOT` | Optional path to `hwf-publicapp` when it is not the sibling directory |

`.env` is not committed. `setStaffRole` in `support/staff/setStaffRole.ts` signs out, signs in as the admin, filters **View staff** to active users, sets `STAFF_EMAIL` to User or Manager, then signs back in as that staff user.

## Start the applications

This suite uses the staff app at [http://127.0.0.1:3001/](http://127.0.0.1:3001/) and the public app at [http://127.0.0.1:3000/](http://127.0.0.1:3000/). Those ports match `.env.example`. Each app's `Procfile` uses the other port (`hwf-staffapp` defaults to 3000, `hwf-publicapp` defaults to 3001), so start both servers with an explicit `-p`.

Run the servers in Ubuntu under WSL. Use the Ruby from each app's `.ruby-version` (4.0.10) through rbenv. The Windows Ruby on `PATH` is a different install.

Redis must be listening on 6379. The staff app also needs PostgreSQL on 5432. The public app stores the journey in Redis. In WSL:

```bash
redis-cli ping
pg_isready -h localhost -p 5432
```

`redis-cli ping` should print `PONG`. If either service is down, start it before Rails.

Ports 3000 and 3001 must be free. From PowerShell:

```powershell
Get-NetTCPConnection -LocalPort 3000,3001 -ErrorAction SilentlyContinue |
  Select-Object LocalAddress,LocalPort,OwningProcess,State
```

If another process or container is already bound to those ports, stop it first. A page that is not Help with Fees on 3000 or 3001 is the usual sign that the wrong service is listening.

Open two Ubuntu shells. From PowerShell, `wsl.exe -d Ubuntu` starts one. In the first shell, start the staff app:

```bash
export PATH="$HOME/.rbenv/bin:$HOME/.rbenv/shims:$PATH"
eval "$(rbenv init - bash)"
cd /mnt/c/Users/PaulYardley/Projects/HMCTS_PET/HwF/hwf-staffapp
export RAILS_RELOADING=false
bundle exec rails server -b 127.0.0.1 -p 3001
```

In the second shell, start the public app:

```bash
export PATH="$HOME/.rbenv/bin:$HOME/.rbenv/shims:$PATH"
eval "$(rbenv init - bash)"
cd /mnt/c/Users/PaulYardley/Projects/HMCTS_PET/HwF/hwf-publicapp
export RAILS_RELOADING=false
bundle exec rails server -b 127.0.0.1 -p 3000
```

Leave each shell open. Puma prints `Listening on http://127.0.0.1:3001` for the staff app and `Listening on http://127.0.0.1:3000` for the public app. The first request after boot compiles assets and can take about half a minute.

Confirm both apps from PowerShell:

```powershell
(Invoke-WebRequest -Uri "http://127.0.0.1:3001/users/sign_in" -UseBasicParsing).Content |
  Select-String "Help with fees - Sign in"
(Invoke-WebRequest -Uri "http://127.0.0.1:3000/" -UseBasicParsing).Content |
  Select-String "Help with fees"
```

The staff sign-in page title is `Help with fees - Sign in`. The public home page title is `Help with fees - MoJ`. The public app's development `SUBMISSION_URL` must be `http://localhost:3001` so an online application posts to the staff app.

Smoke tests need only the staff app. Paper tests need only the staff app. Anything tagged as a public or online letter scenario needs both.

### Feature switches

The staff app stores feature switches in the `feature_switchings` table. `FeatureSwitching.active?` treats a row as on when `enabled` is true and `activation_time` is blank or already past. A row can also name an `office_id`. The table is edited from the Rails console.

The only `feature_key` the staff application reads is `band_calculation`. With it on, **Start now** opens **Date received and fee status**, and a date received on or after the legislation date uses the `q4_23` calculation. This suite expects that key on.

The staff app runs in Ubuntu under WSL, so open the console there. From PowerShell:

```powershell
wsl.exe -d Ubuntu
```

Then, in that Ubuntu shell:

```bash
cd /mnt/c/Users/PaulYardley/Projects/HMCTS_PET/HwF/hwf-staffapp
bundle exec rails console
```

Switch the feature on:

```ruby
FeatureSwitching.find_or_initialize_by(feature_key: 'band_calculation').update!(enabled: true)
```

To switch it off again:

```ruby
FeatureSwitching.find_or_initialize_by(feature_key: 'band_calculation').update!(enabled: false)
```

`feature_key` is unique, so `find_or_initialize_by` updates the existing row when one is already there. The staff app README uses `FeatureSwitching.create(feature_key: 'band_calculation', enabled: true)`, which fails if that row already exists.

The public app has no Rails console feature table. `config/settings.yml` lists `band test`, and no public application code reads that entry. The public calculation scheme comes from `config.ucd_schema` (`q4_23`) when a question saves it.

### Users

`db/seeds.rb` creates the jurisdictions, the Digital and Bristol offices, and these users when the database is not production:

| Email | Role | Office |
| --- | --- | --- |
| `fee-remission@digital.justice.gov.uk` | admin | Digital |
| `digital.mi@digital.justice.gov.uk` | mi | Digital |
| `bristol.user@hmcts.gsi.gov.uk` | user | Bristol |
| `bristol.manager@hmcts.gsi.gov.uk` | manager | Bristol |

From the staff app directory:

```bash
bundle exec rails db:seed
```

The tests sign in with `STAFF_EMAIL` and `ADMIN_EMAIL` from `.env`. Create those users with the staff app rake task. It seeds offices when none exist, and puts the new user on the first office. The email has to match the staff app format (`hmcts.net`, `hmcts.gsi.gov.uk`, or the justice domains). Use the same passwords as `.env`:

```bash
bundle exec rake "user:create[admin@hmcts.gsi.gov.uk,YOUR_ADMIN_PASSWORD,admin,Admin User]"
bundle exec rake "user:create[staff.user@hmcts.net,YOUR_STAFF_PASSWORD,user,Staff User]"
```

The quotes around the task are required. `bundle exec rake user:create` with no arguments creates `admin@hmcts.gsi.gov.uk`. A staff user whose office has no jurisdiction does not see **Start now**.

## Run the tests

The setup project signs in once as the staff user and once as the admin, and saves those sessions to `playwright/.auth/staff.json` and `playwright/.auth/admin.json`. Those files are not committed. If a file already holds a session cookie younger than 45 minutes, setup does not sign that user in again. Devise times the session out an hour after the last request. A later test that lands on the sign-in page signs in and refreshes the file. Admin tests load the admin session. The staff session file is not overwritten with an admin cookie.

| Script | What it runs |
| --- | --- |
| `npm test` | Staff tests on Chromium, public tests on Chromium, Firefox, and WebKit, then PUB-SUM-05 |
| `npm run test:smoke` | Tests tagged `@smoke`. Ad-domain blocking is on. No retries |
| `npm run test:e2e` | Tests tagged `@e2e`. Ad-domain blocking is off. Two retries |
| `npm run test:ui` | Playwright UI mode |
| `npm run test:headed` | A visible browser |
| `npm run report` | The last HTML report |
| `npm run lint` | ESLint |
| `npm run check:ids` | Scenario ids in `tests/` exist in `specs/` |
| `npm run typecheck` | `tsc --noEmit` |

`npm test` is three full passes. For a local run, one browser is enough:

```powershell
npx playwright test --project=chromium
```

The public coverage, extra validation, and accessibility specs have been run on Chromium. Further testing of those specs on Firefox and WebKit is still needed:

```powershell
npx playwright test tests/public/public-coverage.spec.ts tests/public/public-validation.spec.ts tests/public/accessibility.spec.ts --project=firefox --project=webkit
```

Run one file, or one test by title:

```powershell
npx playwright test tests/staff/paper/letter-templates.spec.ts --project=chromium
npx playwright test tests/public/online-application.spec.ts --project=chromium -g "litigation friend"
```

A failed test keeps a screenshot, a video, and a trace under `test-results/`. `npm run report` opens the HTML report in `playwright-report/`.

### Test runs

Counts are the tests Playwright lists for that command, including the setup sign-in. Times are estimates from a local Chromium run with one worker, both apps on this machine. Each row in `data/letter-scenarios.csv` is its own Playwright test. While the DWP evidence check is disabled, the eight `BEN-NO` rows are skipped.

| Run | Command | What it covers | Tests | Estimated time |
| --- | --- | --- | --- | --- |
| Full Chromium suite | `npx playwright test --project=chromium` | Every spec on Chromium | 313 | about 1 hour 12 minutes |
| All browsers | `npm test` | Staff specs on Chromium, public specs on Chromium, Firefox, and WebKit, then PUB-SUM-05 | 522 | about 1 hour 28 minutes |
| Smoke | `npm run test:smoke -- --project=chromium` | Unauthenticated redirect, home page, and staff sign-in | 5 | under 1 minute |
| End to end | `npm run test:e2e -- --project=chromium` | Tests tagged `@e2e`, with two retries | 311 | about 1 hour 12 minutes |
| Smoke and sign-in | `npx playwright test tests/staff/seed.spec.ts tests/staff/sign-in.spec.ts --project=chromium` | Redirect to sign-in, home page, and a successful staff sign-in | 5 | under 1 minute |
| Sign-in and home | `npx playwright test tests/staff/sign-in-regression.spec.ts --project=chromium` | Wrong password, blank sign-in, home sections, checker banners, sign out, and password reset | 8 | under 1 minute |
| Paper application | `npx playwright test tests/staff/paper/paper-application.spec.ts --project=chromium` | Paper journey from **Start now** through validation, fee approval, discretion, benefits, declaration, completion, and **Change** links | 28 | about 2 minutes |
| Paper regression | `npx playwright test tests/staff/paper/paper-regression.spec.ts --project=chromium` | Refund within 3 months, discretion **Yes**, partner details, emergency, savings branches, benefits evidence, legal representative, married income, a benefits full remission, and a decision override | 23 | about 2 minutes |
| Paper coverage | `npx playwright test tests/staff/paper/paper-coverage.spec.ts --project=chromium` | Probate, emergency, children age bands, average income, income-kind validation, married or representative Check details, and **Back to previous page** | 10 | about 2 minutes |
| Letter templates | `npx playwright test tests/staff/paper/letter-templates.spec.ts --project=chromium` | Paper and Online confirmation letters for the CSV scenarios, including refunds, part payment, incorrect evidence, and failed benefit checks | 47 | about 8 minutes |
| Online processing | `npx playwright test tests/staff/online/process-online-application.spec.ts --project=chromium` | **Look up**, empty fee, completion, processed and incomplete references, fee approval, refund details, Check details, discretion, emergency, and HMRC | 22 | about 4 minutes |
| Evidence checks | `npx playwright test tests/staff/evidence-checks.spec.ts --project=chromium` | HMRC skip, evidence-request letter, accuracy, income results, refunds after evidence, and return from the queue | 15 | about 2 minutes |
| Evidence processing | `npx playwright test tests/staff/evidence-processing.spec.ts --project=chromium` | Evidence Check details Change links, rejection and return validation, income validation, and HMRC date-range errors | 10 | about 2 minutes |
| Part payments | `npx playwright test tests/staff/part-payments.spec.ts --project=chromium` | Ready payment, payment not ready, show headings, accuracy Yes and No, Check details Change links, and return from the queue | 10 | about 2 minutes |
| Search and lists | `npx playwright test tests/staff/search-and-lists.spec.ts --project=chromium` | Search, processed and deleted details, delete, waiting lists, pagination, completed part payment, and failed-benefit reprocess | 15 | about 2 minutes |
| List controls | `npx playwright test tests/staff/list-controls.spec.ts --project=chromium` | Waiting-list filters and sorts, processed and deleted jurisdiction filters, name and case-number search, and draft resume | 6 | about 2 minutes |
| Support pages | `npx playwright test tests/staff/support-pages.spec.ts --project=chromium` | Old scheme templates, the accessibility statement, and pending benefit applications | 5 | under 1 minute |
| Admin and reports | `npx playwright test tests/staff/admin-and-reports.spec.ts --project=chromium` | Profile, guides, feedback, letter templates, staff versus admin report access, finance reports, staff list, and banner pages | 9 | about 1 to 2 minutes |
| Admin controls | `npx playwright test tests/staff/admin-controls.spec.ts --project=chromium` | Staff search and filters, restore, office create and edit, DWP and HMRC banners, and additional report validation | 7 | about 6 minutes |
| Admin regression | `npx playwright test tests/staff/admin-regression.spec.ts --project=chromium` | Profile restrictions, password change, feedback, invitation form, deleted-user warning, remove, transfer, business entities, manager limits, and a role change | 14 | about 7 minutes |
| Public application | `npx playwright test tests/public/online-application.spec.ts --project=chromium` | Checklist, refund validation, applicant, litigation friend, savings reject, refund skip, and confirmation or summary validation | 9 | about 1 minute |
| Public regression | `npx playwright test tests/public/public-regression.spec.ts --project=chromium` | Home, cookies, help, question validation, married, savings extra, benefits, Home Office, legal representative, paper, probate, Welsh, static pages, and ET1 | 22 | about 2 minutes |
| Public journeys | `npx playwright test tests/public/public-journeys.spec.ts --project=chromium` | Under-16, legal representative refund, over 66 savings, Home Office skip, summary, Change links, and confirmation | 20 | about 2 minutes |
| Public pages | `npx playwright test tests/public/public-pages.spec.ts --project=chromium` | Home, checklist, cookies, technical help, Welsh, and session | 18 | about 2 minutes |
| Staff app down | `npx playwright test --project=staff-down --no-deps` | PUB-SUM-05, with the staff app stopped. The full suite runs this project last | 1 | about 2 minutes |
| Public validation | `npx playwright test tests/public/public-validation.spec.ts --project=chromium` | Fee dates, form numbers, representative, Home Office, savings extra, children, probate, claim, date of birth, name, address, contact, National Insurance, income, and legal representative details | 25 | about 2 minutes |
| Public coverage | `npx playwright test tests/public/public-coverage.spec.ts --project=chromium` | Two applications in one browser, **Go to previous page**, married, representative, refund, probate, Home Office, children, cookies, and Welsh journeys | 11 | about 2 minutes |
| Public accessibility | `npx playwright test tests/public/accessibility.spec.ts --project=chromium` | axe scans of the home page, checklist, cookies, technical help, terms, privacy, accessibility statement, question pages, Check details, and confirmation | 10 | about 1 minute |
| Staff accessibility | `npx playwright test tests/staff/accessibility.spec.ts --project=chromium` | axe scans of sign-in, home, paper steps, waiting lists, processed applications, reports, and staff pages | 7 | about 6 minutes |
| Staff specs | `npx playwright test tests/staff --project=chromium` | Smoke, sign-in, paper, letters, online processing, evidence, part payment, search, lists, support pages, admin, roles, and accessibility | 209 | about 1 hour 2 minutes |
| Public specs | `npx playwright test tests/public --project=chromium` | Public application, regression, journeys, pages, validation, coverage, and accessibility | 106 | about 10 minutes |

## What the suite covers

### Smoke (`tests/staff/seed.spec.ts`, `tests/staff/sign-in.spec.ts`)

- An anonymous visit to the staff app redirects to sign-in.
- A signed-in user sees the home page and **Start now**.
- Signing in with `STAFF_EMAIL` and `STAFF_PASSWORD` lands on the home page, with **Sign out** and **Start now**.

### Sign-in and home (`tests/staff/sign-in-regression.spec.ts`)

- A wrong password and a blank sign-in stay on the sign-in page and show an error.
- The home page shows **Process a paper application**, **Process an online application**, **Find an application**, and the DWP and HMRC checker banners.
- **Sign out** returns to sign-in. A later visit to `/` still redirects to sign-in.
- **Forgot your password?** accepts the staff email. The live button is **Get new password**, and the confirmation says the reset email will arrive in a few minutes.

### Paper application (`tests/staff/paper/paper-application.spec.ts`)

`band_calculation` is on, so **Process a paper application** → **Start now** opens **Date received and fee status**. Today's date received uses the `q4_23` pages. The tests follow that path and the branches that stay on it:

- Empty fee status, then **Personal details**. Empty personal details, a one-character last name, a date of birth under 16, and a badly formed Home Office reference.
- A single applicant continues to **Application details**. A married applicant continues to partner details.
- Empty application details. Date received and refund are on fee status, so they are not on this page. Probate stays hidden until it is selected.
- A fee of £100 continues to **Savings and investments**. A fee of £10,000.01 asks for a manager before savings.
- A refund paid more than 3 months ago shows delivery-manager discretion. **No** stays on fee status, because that refund cannot be processed unless discretion is applied.
- Savings under £4,250 continue to **Benefits**. The savings question itself is required.
- **No** to benefits continues to **Children**. **Yes** does not open the children page.
- No children, wages, and a last-calendar-month income continue to the declaration. A blank children submit and a blank income submit stay on those pages.
- The statement of truth must say who signed. **Applicant** goes to **Check details**. **Litigation friend** collects representative names first.
- Completing an income application opens **For HMRC income checking**, and **Search** on the home page finds that reference.
- **Check details** shows the values just entered. Each **Change** link returns to the page that collected that answer.
- A refund **Check details** page shows the date the fee was paid, and those **Change** links open fee status.

### Paper regression (`tests/staff/paper/paper-regression.spec.ts`)

- A fee already paid within 3 months continues to **Personal details**.
- Discretion **Yes** asks for a Delivery Manager name and a discretion reason.
- Partner details reject a one-character last name, then continue to **Application details**.
- An emergency case reveals the reason field.
- Savings of £16,000 or more skip to the declaration. Savings between the limits ask for the exact amount.
- Benefits **Yes** with a passing DWP check skips **Children**. Benefits **Yes** with no paper evidence is not eligible when the DWP check can finish; if the live checker redirects home, the test asserts that processing without paper evidence is not working.
- A legal representative inserts representative details. A married applicant collects partner income kinds.
- A benefits full remission shows Eligible, no letter, and the next-step instructions.
- Fee **Yes** shows the date paid field. Discretion **Yes** continues to **Personal details**.
- Partner details continue to **Application details**. A blank partner submit also continues, because those fields are not required.
- Application details shows the fee amount field. Fee search appears only when `freg_enabled` is on.
- Savings between the limits for an applicant over 66 hides the amount field. Wages continues to the income amount.
- Benefits **Yes** shows paper evidence when the DWP checker cannot confirm the claim. Paper evidence **Yes** gives a full remission.
- A decision override grants help with fees and shows **Next steps** with no letter.

### Paper coverage (`tests/staff/paper/paper-coverage.spec.ts`)

- A probate application rejects a blank deceased name and a future date of death, then shows the deceased details and **Change** links on **Check details**.
- An emergency case shows the reason on **Check details** and can complete processing.
- Children in both age bands raise the income threshold, so fee £628 and income £1,700 open HMRC instead of a none outcome.
- **Average income for last three calendar months** is shown on **Check details**.
- **Child Benefit** with no children is rejected. **None of the above** cannot be combined with another income kind, and it can continue alone.
- Married and legal-representative **Check details** pages show the partner or representative and the matching **Change** links.
- **Back to previous page** from personal details returns to **Date received and fee status** with the earlier answers still filled in.

### Online processing (`tests/staff/online/process-online-application.spec.ts`)

- A blank or unknown **Look up** stays on the home page.
- A public `HWF-` reference opens **Application details**. Look up accepts the reference in lower case.
- An empty fee stays on **Application details** and asks for the court or tribunal fee.
- Completing processing opens the digital confirmation, and the confirmation reference is the citizen `HWF-` reference.
- **Check details** shows the citizen answers and the court details just entered. **Change** links for the staff-entered fields open **Application details**.
- A completed reference is not opened for processing again.
- A fee at the approval threshold asks for a manager.
- An incomplete online application cannot be processed.
- An online refund asks for the case number and the date the fee was paid.
- Online income full remission goes to HMRC.
- Refund **Check details** shows the fee-paid date. An emergency case shows the reason.
- Online discretion appears when the date received is more than 3 months after the citizen submitted. **Yes** continues to **Check details**. The online form has Yes/No radios only.
- A blank online fee-approval submit stays on fee approval.
- Married, children, probate, and legal-representative online **Check details** pages show those answers.

### Evidence checks (`tests/staff/evidence-checks.spec.ts`)

- A full income remission opens HMRC. Skipping HMRC opens the evidence-request letter on **Application complete**, then **Waiting for evidence**.
- A blank evidence-accuracy submit stays on the page and asks whether the evidence can be processed.
- Correct evidence and matching income complete processing on `/evidence/:id/confirmation`.
- Incorrect evidence returns the application on **Application complete** with the incorrect-evidence letter.
- The evidence show page lists the required headings and the evidence banner. **Start now** opens accuracy. **Yes** opens income. **No** asks for a rejection reason and then shows not eligible.
- Evidence income can finish as none, part, or full. A refund can stay full or become a part refund after evidence.
- **Return application** from the evidence queue completes processing and removes the reference from the queue.

### Evidence processing (`tests/staff/evidence-processing.spec.ts`)

- Evidence **Check details** **Change** links open accuracy, income, and the rejection-reason page.
- A blank rejection reason, a blank return reason, and a staff error with no details stay on the page.
- **Return application** with **Staff error** or **Not arrived or late** completes processing.
- Blank or invalid evidence income stays on the income page.
- HMRC rejects a range that is not a calendar month, or not three calendar months. A valid range skips with a reason when the HMRC API cannot complete the check.

### Part payments (`tests/staff/part-payments.spec.ts`)

- A ready part payment completes processing.
- A part payment that is not ready needs a reason and returns a letter.
- A blank part-payment accuracy submit stays on the page and asks whether the part payment can be processed.
- The part-payment show page lists the required headings and the must-pay banner. Accuracy **Yes** shows Passed. Accuracy **No** needs a reason, then Check details shows **Ready to process** `no` and **Reasons**.
- Part-payment **Check details** **Change** links open accuracy.
- **Return application** from the part-payment queue completes processing and removes the reference from the queue.

### Search and lists (`tests/staff/search-and-lists.spec.ts`)

- A blank search shows an error. An unknown reference shows no results.
- A processed application can be found and opened. Search results show the processed application columns.
- **Processed applications**, **Deleted applications**, and **Waiting for evidence** open. Processed and deleted lists paginate when more than one page exists.
- A processed application detail shows the name and outcome. A completed part payment shows the paid amount and income from evidence.
- Delete requires a description, then removes the application. The deleted reference can be searched and opened.
- Waiting for evidence and waiting for part-payment references can be searched.
- A failed-benefit application can be reprocessed when paper evidence is accepted, or with **No** so it stays not eligible. If the DWP evidence check is disabled, those tests skip with a reason.

### List controls (`tests/staff/list-controls.spec.ts`)

- **Waiting for evidence** and **Waiting for part-payments** can be filtered by jurisdiction, sorted by **Newest first** or **Oldest first**, then by form name, case number, or court fee, and reset. Evidence pagination is checked when a second page exists.
- **Processed applications** and **Deleted applications** can be filtered by jurisdiction.
- **Find an application** can search by applicant name and case number, and can sort multi-row results.
- An in-progress draft can be opened from **Your last applications**.

### Support pages (`tests/staff/support-pages.spec.ts`)

- **Old scheme templates** opens **Old scheme letters**.
- **Accessibility statement** opens from the footer.
- **Pending benefit applications** renders, and the home-page link is opened when that queue is listed.

### Admin and reports (`tests/staff/admin-and-reports.spec.ts`)

- A staff user can open their profile, guides, and feedback, and does not see **View staff**.
- Letter template pages render, including the four benefit-not-received letters, the eight appeal titles, and the five LCEP titles.
- A staff user cannot open Management Information.
- An admin can open Management Information, the finance aggregated and transactional reports, graphs, public submissions, raw data, PowerBI, applications by court, purge history, staff, and the banner pages.

### Admin controls (`tests/staff/admin-controls.spec.ts`)

- Staff search finds a throwaway user by name and office. **Last logged in** filters by activity and office, and **Clear** restores the list.
- A removed throwaway user appears on **Deleted staff** and **Restore** returns them to `/users`.
- A blank office name shows "Enter the office name". A throwaway office can be created and renamed. A new office has no jurisdiction checkboxes until a business entity is assigned.
- Saving DWP and HMRC as down, then as working, updates the home and sign-in banners. The original settings are restored afterwards.
- Finance, raw data, applications by court, and PowerBI forms show blank or invalid date errors, or the in-progress notice for a valid range.

### Admin regression (`tests/staff/admin-regression.spec.ts`)

- A staff user cannot open another profile or change their own role.
- A staff user can change their name, then restore it. A `@gmail.com` address is rejected.
- A blank new password is rejected. Another user's password page is refused. A throwaway staff user can change their password and sign in with the new one.
- A staff user can submit feedback and does not see **Feedback received**. An admin can read that list.
- A complete invite is skipped when local Notify has no invitation template and the request raises a missing template id.
- Inviting a previously deleted throwaway user shows **That user has previously been deleted**.
- An admin can remove a throwaway staff member, and can transfer a throwaway staff member to another office.
- An admin can add, update, and deactivate a business entity. The SOP code is unique for the run, and leftover Playwright entities are deactivated.
- Saving a changed notification banner shows the new text on the home page, then the original message is restored.
- A manager sees **View office** and **View staff**, cannot edit business entities, and cannot change their own role. An admin role change to Manager is visible after the staff user signs back in, then the role is restored to User.

### Letter templates (`tests/staff/paper/letter-templates.spec.ts`)

Each row in `data/letter-scenarios.csv` is its own test. After every row, including a retry, the suite writes `results/letter-scenarios.csv`. The results file is not committed. A row that throws is marked **Fail**. A channel or representative the runner does not know is **Not run**. While the DWP evidence check is disabled, the eight `BEN-NO` rows are skipped and recorded as **Not run**. The flow columns on the row decide which pages the journey visits.

**Pass** or **Fail** is the template regex match against the staff letter YAML. Placeholders in the template become gaps, and the most specific matching key is kept.

Most journeys are listed twice, once as **Paper** and once as **Online**. The married income £5,000 row is Paper only.

| Overview | Representative | Letter |
| --- | --- | --- |
| Savings £16,000 or more, not a refund | Applicant | `new_letters.reject.reject_over_savings_non_rep_html` |
| Savings £16,000 or more, not a refund | Representative (litigation friend) | `new_letters.reject.reject_over_savings_html` |
| Married, savings £16,000 or more, not a refund | Applicant | `new_letters.reject.reject_over_savings_non_rep_html` |
| Married, savings £16,000 or more, not a refund | Representative | `new_letters.reject.reject_over_savings_html` |
| Married, income £5,000, not a refund | Applicant | `new_letters.reject.reject_over_income_no_rep_html` |
| Savings £16,000 or more, fee already paid | Applicant | `new_letters.refund.not_eligible_non_rep_html` |
| Savings £16,000 or more, fee already paid | Representative | `new_letters.refund.not_eligible_html` |
| Income £5,000, no benefits, savings under the lower limit, not a refund | Applicant | `new_letters.reject.reject_over_income_no_rep_html` |
| Income £5,000, no benefits, savings under the lower limit, not a refund | Representative | `new_letters.reject.reject_over_income_html` |
| Same income, fee already paid | Applicant | `new_letters.refund.not_eligible_non_rep_html` |
| Same income, fee already paid | Representative | `new_letters.refund.not_eligible_html` |
| Income £1,700, no benefits, savings under the lower limit, not a refund | Applicant | `new_letters.part-payment.send_part_payment_non_rep_html` |
| Income £1,700, no benefits, savings under the lower limit, not a refund | Representative | `new_letters.part-payment.send_part_payment_html` |
| Same income, fee already paid | Applicant | `new_letters.refund.part_html` |
| Same income, fee already paid | Representative | `new_letters.refund.part_representation_html` |
| Income £1,000, no benefits, savings under the lower limit, fee already paid | Applicant | `new_letters.refund.full_html` |
| Income £1,000, no benefits, savings under the lower limit, fee already paid | Representative | `new_letters.refund.full_representative_html` |
| Income evidence incorrect, not a refund | Applicant | `new_letters.evidence.evidence_incorrect_non_rep_html` |
| Income evidence incorrect, not a refund | Representative | `new_letters.evidence.evidence_incorrect_html` |

**Paper** uses **Start now** on the staff app. Fee status records today's date received, which selects calculation scheme `q4_23`. The fee is £100, except the part-payment journey, the savings refund journey, and the evidence-incorrect journey, which use the dumped fee of £628. Income of £1,700 with that fee leaves an amount to pay. The confirmation reference is the `PA…` reference. A part outcome, a full refund, and an evidence-incorrect row are sent for an income evidence check before the letter. A part outcome and a full refund complete that check with paper evidence of the same income. Evidence result `No` returns the evidence and reads the incorrect-evidence letter on Application complete. The letter is the `new_letters` template.

**Online** enters the same answers on the public app, from **Start now** through to a `HWF-` reference, then completes it on the staff app with **Process an online application**. Staff enter a fee of £100, except the part-payment journey, the savings refund journey, and the evidence-incorrect journey, which use £628. They also enter today's date received and form `C100`. A refund also gets case number `CASE123` and the date the fee was paid. A part outcome, a full refund, and an evidence-incorrect row are sent for the same paper evidence check before the letter. The public application is stored with calculation scheme `q4_23`, so a part outcome that is not a refund uses the `new_letters.part-payment` template, and a part outcome that is a refund uses the `new_letters.refund` template. The reference stored in the results is the `HWF-` reference.

Income of £100 a month is a full remission and opens HMRC rather than a letter. It is not one of these rows.

### LetterTemplates.md coverage

`LetterTemplates.md` names the Application complete letter that `letter_template()` would return, and the evidence-request letter shown while the application is still `waiting_for_evidence`. `data/letter-scenarios.csv` has a row for 18 of the 19 confirmation keys in that file.

Covered, each as applicant and representative:

| Outcome | Applicant | Representative |
| --- | --- | --- |
| Savings reject, not a refund | `new_letters.reject.reject_over_savings_non_rep_html` | `new_letters.reject.reject_over_savings_html` |
| Income reject, not a refund | `new_letters.reject.reject_over_income_no_rep_html` | `new_letters.reject.reject_over_income_html` |
| Part payment, UCD on | `new_letters.part-payment.send_part_payment_non_rep_html` | `new_letters.part-payment.send_part_payment_html` |
| Refund, not eligible | `new_letters.refund.not_eligible_non_rep_html` | `new_letters.refund.not_eligible_html` |
| Refund, part | `new_letters.refund.part_html` | `new_letters.refund.part_representation_html` |
| Refund, full | `new_letters.refund.full_html` | `new_letters.refund.full_representative_html` |
| Evidence incorrect | `new_letters.evidence.evidence_incorrect_non_rep_html` | `new_letters.evidence.evidence_incorrect_html` |
| Failed benefit check, not a refund | `new_letters.reject.dwp_reject_no_benefits_html` | `new_letters.reject.dwp_reject_no_benefits_representation_html` |
| Failed benefit check, refund | `new_letters.reject.dwp_reject_no_benefits_refund_html` | `new_letters.reject.dwp_reject_no_benefits_refund_representation_html` |

The failed-benefit rows are `BEN-NO`, `BEN-NO-REP`, `BEN-NO-REF`, `BEN-NO-REF-REP`, and the Online counterparts. They need Benefits **Yes** and paper evidence **No**. While the DWP evidence check is disabled, that answer redirects home with “Processing benefit applications without paper evidence is not working at the moment”, so those rows are skipped until the checker can finish a failed benefit decision.

This template from `LetterTemplates.md` has no CSV row:

| Outcome | Applicant | Representative |
| --- | --- | --- |
| Older part-payment letter, UCD off | `letters.part-payment.send_part_payment_html` | same key; that letter has no applicant version |

The evidence-request letter is checked by `tests/staff/evidence-checks.spec.ts`, not by a CSV row. While the application is `waiting_for_evidence`, the page builds `new_letters.new_letters.processed_application`: header, the income sections for `income_kind`, prisoner income, and footer. `letter_template()` returns that list of keys.

`letter_template()` returns `nil` when Application complete shows next steps and no letter: a decision override, or a full or part outcome with no refund. Those cases show next steps only. The CSV has no rows for them.

### Adding a letter scenario

The runner reads `data/letter-scenarios.csv`. `results/letter-scenarios.csv` is the output of the last run. Add the new row to the file in `data/`. Overview is a description. The flow columns choose the path.

The header is:

```csv
Scenario ID,Channel,Overview,Representative,Refund,Fee,Married,Savings,Savings amount,Over 66,Benefits,Benefit evidence,Children,Income kinds,Partner income kinds,Income,Income period,Evidence income,Evidence result,Discretion,Fee paid months ago,Part payment,Part payment reason,Expected letter template
```

| Column | What to put |
| --- | --- |
| Scenario ID | A unique id, such as `SAV-16000` |
| Channel | `Paper` or `Online` |
| Overview | A short description of the journey |
| Representative | `Applicant`, `Representative` (litigation friend), or `Legal representative` |
| Refund | `Yes` or `No` |
| Fee | The court fee, such as `100.00` or `628.00`. A fee of £10,000.01 or more asks for a manager |
| Married | `Yes` opens partner details, and a paper income journey then asks for the partner's income types |
| Savings | `under-4250`, `between`, or `over-16000`. `over-16000` goes to the declaration |
| Savings amount | Required when Savings is `between` and Over 66 is `No` |
| Over 66 | `Yes` or `No`, used when Savings is `between` |
| Benefits | `Yes` or `No` |
| Benefit evidence | `Yes` or `No`, used when the benefits check asks for paper evidence |
| Children | `0`, or the number of children aged 0 to 13 |
| Income kinds | Comma-separated kinds, such as `wage`. Blank means `wage` |
| Partner income kinds | Used when Married is `Yes`. Blank means `wage` |
| Income | Monthly income. A part outcome uses `1700` with fee `628.00` |
| Income period | `last-month` or `average` |
| Evidence income | When set, the income evidence check is completed with this amount before the letter is read |
| Evidence result | `Yes` completes the check. `No` returns the evidence and reads that letter |
| Discretion | `Yes` or `No`, used when the fee was paid more than 3 months before the date received |
| Fee paid months ago | `0` for today. A refund paid more than 3 months ago shows the discretion question |
| Part payment | `Yes` completes a waiting part payment. `No` records that the payment is not ready and reads that letter |
| Part payment reason | Required when Part payment is `No` |
| Expected letter template | The I18n key the letter page renders |

Quote a field that contains a comma. A blank optional column uses the default for the current single-applicant journeys: not married, savings under £4,250, no benefits, no children, wages, and last calendar month.

A Paper applicant row for a married savings journey looks like this:

```csv
SAV-16000-MAR,Paper,"Married, savings £16,000 or more, not refund",Applicant,No,100.00,Yes,over-16000,,No,No,,0,wage,wage,,last-month,,,,0,,,new_letters.reject.reject_over_savings_non_rep_html
```

The same journey as a litigation friend uses `Representative`. The Online pair uses Channel `Online` and ids ending in `-ONL`. Married Online rows answer the partner National Insurance, date of birth, and name questions.

The expected key comes from the staff letter YAML. `LetterTemplates.md` lists those files. In `config/locales/new_letters_en.yml`, `reject_over_savings_non_rep_html` under `new_letters.reject` is the key `new_letters.reject.reject_over_savings_non_rep_html`. A represented application uses the representative letter. An applicant uses the `_non_rep` letter where the YAML has one.

A Channel or Representative the runner does not know is written as **Not run**. A new path that the page objects already cover needs only a CSV row:

1. Copy a row whose letter you expect, then change the flow columns. Paper fee status records today's date received unless Fee paid months ago is set. The applicant is `alexTaylor`. A married row also enters `samPartner`.
2. A part outcome needs Evidence income before the letter is read. A later part-payment check uses the Part payment column. The helpers in `support/staff/completePartPayment.ts` can also stop on the summary before **Complete processing**.
3. Online completion uses today's date and form `C100`. A refund also gets case number `CASE123` and the date the fee was paid.
4. Add the Paper and Online rows, then run:

```powershell
npx playwright test tests/staff/paper/letter-templates.spec.ts --project=chromium
```

Open `results/letter-scenarios.csv`. **Pass** means the template regex match equals the expected template. A row that throws is **Fail**, and the later rows still run.

### Public application (`tests/public/online-application.spec.ts`)

The citizen uses a second browser tab. The staff session stays on the first tab. The journey is the one in `specs/public/online-application.md`:

- **Start now** opens the checklist, and **Continue** opens **Have you already paid the court or tribunal fee?**
- **Continue** on that question with nothing selected stays there and shows an error.
- An applicant who has not paid, has a valid National Insurance number, is single, has savings under £4,250, claims no benefits, has no children, has wages of £5,000 for the last calendar month, and chooses **Online service** receives an `HWF-` reference. The name, address, email, date of birth, and National Insurance number come from Faker. Staff then complete it, and the letter is the non-representative income rejection.
- The same journey as a litigation friend uses the representative income rejection.
- Savings of **£16,000 or more** still reach confirmation, and staff issue the non-representative savings rejection.
- A fee already paid skips **Will you be making your court or tribunal application on paper or using an online service?** for an applicant, and staff issue the non-representative refund letter. A representative refund is only in the letter scenarios: a representative never sees the email page, so they still answer paper-or-online.
- **Finish** on the confirmation page without the checkbox stays there and asks the citizen to confirm they will add the reference to the court application.
- **Submit** on the summary without saying who is signing stays on the summary and does not issue a reference.

### Public regression (`tests/public/public-regression.spec.ts`)

- The home page, cookies page, technical-help page, Welsh home page, cookie reject, and the terms, privacy, and accessibility pages render.
- Each standard question rejects an empty submit. Contact email is optional, so that step submits an invalid address instead.
- An invalid National Insurance number is rejected. No National Insurance number opens the Home Office question. A married applicant is asked for the partner National Insurance number. Savings between the limits open the extra savings question. Benefits **Yes** skips the income questions.
- A legal representative, a paper application, a Home Office applicant, a married applicant, savings between the limits, a benefits applicant, and a probate applicant each receive an `HWF-` reference.
- **Change** on the summary opens the savings question.
- An `ET1` form still uses the default case-number question and issues a reference. The live apply-type page offers **Paper** and **Online service**.

### Public journeys (`tests/public/public-journeys.spec.ts`)

- An under-16 litigation friend skips National Insurance. A legal representative refund still asks paper or online. Savings between the limits for an applicant over 66 skip the amount. A Home Office number continues to marital status and later skips benefits.
- Single skips partner National Insurance. Savings under £4,250 skip the extra savings question. Applying on behalf **No** skips the representative questions. Apply type offers **Paper** and **Online service**.
- The summary lists the single-applicant answers and **Change** links. Married and representative summaries show the extra details.
- Changing National Insurance updates the summary. Changing status to Married asks for the partner National Insurance number. Changing benefits to **Yes** removes the income answers. Each summary **Change** link opens the matching question.
- Online, paper, and refund confirmation pages show the next-step instructions. Finish with the confirmation checkbox opens the survey.

### Public pages (`tests/public/public-pages.spec.ts`)

- The home page, checklist accordions, cookies page, cookie banner, technical-help form, and the terms, privacy, and accessibility pages render.
- Cymraeg opens the Welsh home page. The Welsh checklist and fee question stay in Welsh, and **English** switches back.
- Checklist **Continue** and `/session/start` create a fresh application. Session finish opens the exit survey. An expired session returns home with the timeout message. A new application after confirmation does not keep the previous form number.
- The technical-help form rejects blanks and an invalid email address. Local development has no `NOTIFY_TECHNICAL_FORM`, so a complete request leaves the form and then raises a missing template id.
- Stopping the staff app leaves the citizen without a reference. Local development shows the connection error.

### Public validation (`tests/public/public-validation.spec.ts`)

- Fee **Yes** with no date, a future fee date, and a fee date more than three months ago are rejected. Help with Fees form numbers `COP44A` and `EX160` are rejected.
- Legal representative details reject a missing first name. Over 16 rejects an empty submit. Home Office rejects an empty submit and an invalid format.
- Savings extra rejects a blank amount and an amount below the range. Children reject a missing age range. Child Benefit with no children is rejected.
- Probate **Yes** rejects a missing name, a future date, and an invalid date. Claim **Yes** rejects a missing number and a number over 25 characters.
- Date of birth rejects an under-15 date and an invalid date. A married applicant must enter the partner date of birth. Personal details reject a missing name and special characters. Address rejects a missing street, a missing postcode, and an invalid postcode.
- Contact rejects an invalid email and feedback without an email. National Insurance and partner National Insurance reject a blank, an invalid format, and a disallowed prefix.
- **None of the above** cannot be combined with another income kind. Alone, this post-UCD environment still asks for the income amount. Income rejects a blank, a negative amount, £1,000,000, and a missing period, and the average period continues. Savings extra rejects £16,000. Legal representative details reject a missing last name, an invalid email, and a missing address.
- Further testing of PUB-VAL-43 to PUB-VAL-49 on Firefox and WebKit is still needed.

### Public coverage (`tests/public/public-coverage.spec.ts`)

- Two applications in one browser keep their own form names through **Go to previous page** and Check your answers.
- **Go to previous page** keeps the earlier fee and form-name answers.
- Married, litigation friend, legal representative, refund, probate, Home Office, children in both age bands, savings between the limits, claim, and form-number summaries show those answers. The matching **Change** links open the question that collected them.
- Rejecting analytics cookies dismisses the banner. Saving **Yes** and then **No** on `/cookies` leaves **No** selected.
- A Welsh journey reaches Check your answers and confirmation. A blank Welsh National Insurance number shows the Welsh error.
- Further testing of this file on Firefox and WebKit is still needed.

### Public accessibility (`tests/public/accessibility.spec.ts`)

- axe scans of the home page, checklist, cookies page, technical help page, terms, privacy policy, and accessibility statement fail on serious or critical violations.
- The fee question, a fee error summary, personal details, Check details, and confirmation are also scanned. The confirmation checkbox is excluded because its label is not tied to the checkbox id.
- Further testing of this file on Firefox and WebKit is still needed.

### Staff accessibility (`tests/staff/accessibility.spec.ts`)

- axe scans of sign-in, home, Date received and fee status, a fee-status error, and Check details fail on serious or critical violations.
- Waiting for evidence, Waiting for part-payments, and Processed applications are scanned.
- Admin Management Information, the finance aggregated report, graphs, and the staff list are scanned. Google Charts containers on the graphs page are excluded, as noted on the staff accessibility statement.

## Not covered

- Married, representative, and refund variants of every summary **Change** link. The single-applicant journey opens each **Change** link on the standard summary. Married, litigation friend, legal representative, refund, probate, and claim summaries check the extra values and one **Change** link.
- Completing a waiting part payment as a letter CSV row. The dedicated part-payment specs cover ready and not-ready processing.
- The older part-payment letter used when UCD is off.
- Failed-benefit letters while the DWP evidence check is disabled and paper evidence **No** cannot be processed.
- Application complete with no letter for a full or part outcome with no refund. A decision override is covered in paper regression.
- Reprocessing a failed-benefit application with **No** while the DWP evidence check is disabled. The test skips with a reason.
- Income of £100 as a letter. The paper and online suites check that this outcome opens HMRC instead.

## Agents

`playwright-test-planner`, `playwright-test-generator`, and `playwright-test-healer` live under `.claude/agents/`. Use the planner to explore the app and save a plan to `specs/`, the generator to turn that plan into tests under `tests/`, and the healer to repair a failing test.

## License

[MIT](LICENSE)
