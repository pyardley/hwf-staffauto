# hwf-staffauto

End-to-end tests for the HMCTS Help with Fees staff application at [http://127.0.0.1:3001/](http://127.0.0.1:3001/) and the public application at [http://127.0.0.1:3000/](http://127.0.0.1:3000/), built with [Playwright](https://playwright.dev) and TypeScript.

Page objects extend `BasePage`. Staff sign-in and home are in `pages/staff/`. Paper processing is in `pages/staff/paper/`. Completing an online application on the staff app is in `pages/staff/online/`. The citizen journey is in `pages/public/`. Tests and plans use the same split under `tests/` and `specs/`. Shared widgets live in `components/`. Tests get page objects through `fixtures/fixtures.ts` rather than constructing them inline.

Plans for the journeys live under `specs/`.

## What you need

- Node.js 20 or later, and npm.
- The staff app (`hwf-staffapp`) and the public app (`hwf-publicapp`) checked out beside this repo, so the staff app is `../hwf-staffapp`.
- A staff user whose office has at least one jurisdiction. **Start now** is missing when the office has none.
- `band_calculation` left off on the staff app. With it on, **Start now** opens **Date received and fee status** and the paper tests do not apply.
- The public app's `SUBMISSION_URL` pointing at the staff app (`http://localhost:3001` in development) and the same submission token on both apps. A failed post returns the citizen to the summary with "We couldn't process your application at this time."
- `LetterTemplates.md`, by default `C:\Users\PaulYardley\Projects\HwF_Public\LetterTemplates.md`. It lists the staff locale YAML files. The letter tests read those files from `STAFF_APP_ROOT` (default `../hwf-staffapp`).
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

`.env` is not committed. `setStaffRole` in `support/staff/setStaffRole.ts` signs out, signs in as the admin, filters **View staff** to active users, sets `STAFF_EMAIL` to User or Manager, then signs back in as that staff user.

## Start the applications

In Ubuntu under WSL, with the Ruby that each app already uses:

```bash
cd /mnt/c/Users/PaulYardley/Projects/HMCTS_PET/HwF/hwf-staffapp
export RAILS_RELOADING=false
bundle exec rails server -b 127.0.0.1 -p 3001
```

```bash
cd /mnt/c/Users/PaulYardley/Projects/HMCTS_PET/HwF/hwf-publicapp
export RAILS_RELOADING=false
bundle exec rails server -b 127.0.0.1 -p 3000
```

Smoke tests need only the staff app. Paper tests need only the staff app. Anything tagged as a public or online letter scenario needs both.

## Run the tests

The setup project signs in once and saves the session to `playwright/.auth/staff.json`. That file is not committed. If it already holds a session cookie younger than 45 minutes, setup does not sign in again. Devise times the session out an hour after the last request. A later test that lands on the sign-in page signs in and refreshes the file.

| Script | What it runs |
| --- | --- |
| `npm test` | Every test, on Chromium, Firefox, and WebKit |
| `npm run test:smoke` | Tests tagged `@smoke`. Ad-domain blocking is on. No retries |
| `npm run test:e2e` | Tests tagged `@e2e`. Ad-domain blocking is off. Two retries |
| `npm run test:ui` | Playwright UI mode |
| `npm run test:headed` | A visible browser |
| `npm run report` | The last HTML report |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |

`npm test` is three full passes. For a local run, one browser is enough:

```powershell
npx playwright test --project=chromium
```

Run one file, or one test by title:

```powershell
npx playwright test tests/staff/paper/letter-templates.spec.ts --project=chromium
npx playwright test tests/public/online-application.spec.ts --project=chromium -g "litigation friend"
```

A failed test keeps a screenshot, a video, and a trace under `test-results/`. `npm run report` opens the HTML report in `playwright-report/`.

## What the suite covers

### Smoke (`tests/staff/seed.spec.ts`, `tests/staff/sign-in.spec.ts`)

- An anonymous visit to the staff app redirects to sign-in.
- A signed-in user sees the home page and **Start now**.
- Signing in with `STAFF_EMAIL` and `STAFF_PASSWORD` lands on the home page, with **Sign out** and **Start now**.

### Paper application (`tests/staff/paper/paper-application.spec.ts`)

`band_calculation` is off, so **Process a paper application** → **Start now** opens **Personal details**. The tests follow that path and the branches that stay on it:

- Empty personal details, a one-character last name, a date of birth under 16, and a badly formed Home Office reference.
- A single applicant and a married applicant both continue to **Application details**. Partner pages are not part of this scheme.
- Empty application details. Probate and refund stay hidden until they are selected.
- A fee of £100 continues to **Savings and investments**. A fee of £10,000.01 asks for a manager before savings.
- A refund with delivery-manager discretion **No** skips savings.
- Savings under £3,000 continue to **Benefits**. The savings question itself is required.
- **No** to benefits continues to **Income**. **Yes** does not open the income page.
- Income with no children continues to **Check details**. A blank income submit stays on the page.
- The statement of truth must say who signed. **Applicant** goes to **Check details**. **Litigation friend** collects representative names first.
- Completing an income application opens **For HMRC income checking**, and **Search** on the home page finds that reference.
- **Change** links on **Check details** return to the earlier page.

### Letter templates (`tests/staff/paper/letter-templates.spec.ts`)

One test reads `data/letter-scenarios.csv` and writes `results/letter-scenarios.csv`. The results file is not committed. A row that throws is marked **Fail** and the later rows still run. The test fails at the end if any row is **Fail**. An overview, representative, or channel the runner does not know is **Not run**.

**Pass** or **Fail** is the phrase match against the staff letter YAML. The regex column is recorded as well and does not decide the status.

The same six journeys are listed twice, once as **Paper** and once as **Online**:

| Overview | Representative | Letter |
| --- | --- | --- |
| Savings £16,000 or more, not a refund | Applicant | `new_letters.reject.reject_over_savings_non_rep_html` |
| Savings £16,000 or more, not a refund | Representative (litigation friend) | `new_letters.reject.reject_over_savings_html` |
| Income £5,000, no benefits, savings under the lower limit, not a refund | Applicant | `new_letters.reject.reject_over_income_no_rep_html` |
| Income £5,000, no benefits, savings under the lower limit, not a refund | Representative | `new_letters.reject.reject_over_income_html` |
| Same income, fee already paid | Applicant | `new_letters.refund.not_eligible_non_rep_html` |
| Same income, fee already paid | Representative | `new_letters.refund.not_eligible_html` |

**Paper** uses **Start now** on the staff app. The fee is £100, the date received is today, and the confirmation reference is the `PA…` reference.

**Online** enters the same answers on the public app, from **Start now** through to a `HWF-` reference, then completes it on the staff app with **Process an online application**. Staff enter a fee of £100, today's date received, and form `C100`. A refund also gets case number `CASE123` and the date the fee was paid. The reference stored in the results is the `HWF-` reference shown on the digital confirmation page.

Income of £100 a month is a full remission and opens HMRC rather than a letter. It is not one of these rows.

### Adding a letter scenario

The runner reads `data/letter-scenarios.csv`. `results/letter-scenarios.csv` is the output of the last run. Add the new row to the file in `data/`.

The header is:

```csv
Scenario ID,Channel,Overview,Representative,Expected letter template
```

| Column | What to put |
| --- | --- |
| Scenario ID | A unique id, such as `SAV-16000` |
| Channel | `Paper` or `Online` |
| Overview | One of the three strings the runner already knows, copied exactly |
| Representative | `Applicant` or `Representative` |
| Expected letter template | The I18n key the confirmation page renders |

Quote a field that contains a comma. The Overview strings are:

- `Savings £16,000 or more, not refund`
- `Income, none outcome (e.g. £5,000), not refund`
- `Income, none outcome, refund`

The table above is a summary. The CSV Overview has to match one of these strings, including `not refund`.

A Paper applicant row for the savings journey looks like this:

```csv
SAV-16000,Paper,"Savings £16,000 or more, not refund",Applicant,new_letters.reject.reject_over_savings_non_rep_html
```

The same journey as a litigation friend uses `Representative` and `new_letters.reject.reject_over_savings_html`. The Online pair uses the same Overview and templates, with Channel `Online` and ids ending in `-ONL`.

The expected key comes from the staff letter YAML. `LetterTemplates.md` lists those files. In `config/locales/new_letters_en.yml`, `reject_over_savings_non_rep_html` under `new_letters.reject` is the key `new_letters.reject.reject_over_savings_non_rep_html`. A represented application uses the representative letter. An applicant uses the `_non_rep` letter where the YAML has one.

An Overview, Channel, or Representative the runner does not know is written as **Not run**. A new journey therefore needs code as well as a CSV row:

1. Add a constant and a branch in `completeScenario` in `support/staff/paper/letterScenarios.ts`, and the same Overview check in `completeOnlineScenario` when the row can be Online.
2. Drive the paper pages for that journey. Savings of £16,000 or more uses `patOlder`, because that savings option is offered only when the applicant is over 66. The other journeys use `alexTaylor`, a fee of `100.00`, and today's date received.
3. If the public answers differ, extend `answerPublicApplication` in `support/public/onlineApplication.ts`. Online completion still uses a fee of `100.00`, today's date, and form `C100`. A refund also needs case number `CASE123` and the date the fee was paid.
4. Add the Paper and Online rows, then run:

```powershell
npx playwright test tests/staff/paper/letter-templates.spec.ts --project=chromium
```

Open `results/letter-scenarios.csv`. **Pass** means the phrase match equals the expected template. A row that throws is **Fail**, and the later rows still run.

### Public application (`tests/public/online-application.spec.ts`)

The citizen uses a second browser tab. The staff session stays on the first tab. The journey, with the band test off, is the one in `specs/public/online-application.md`:

- **Start now** opens the checklist, and **Continue** opens **Have you already paid the court or tribunal fee?**
- **Continue** on that question with nothing selected stays there and shows an error.
- An applicant who has not paid, has a valid National Insurance number, is single, has savings under £4,250, claims no benefits, has no children, has wages of £5,000 for the last calendar month, and chooses **Online service** receives an `HWF-` reference. The name, address, email, date of birth, and National Insurance number come from Faker. Staff then complete it, and the letter is the non-representative income rejection.
- The same journey as a litigation friend uses the representative income rejection.
- Savings of **£16,000 or more** still reach confirmation, and staff issue the non-representative savings rejection.
- A fee already paid skips **Will you be making your court or tribunal application on paper or using an online service?** for an applicant, and staff issue the non-representative refund letter. A representative refund is only in the letter scenarios: a representative never sees the email page, so they still answer paper-or-online.
- **Finish** on the confirmation page without the checkbox stays there and asks the citizen to confirm they will add the reference to the court application.
- **Submit** on the summary without saying who is signing stays on the summary and does not issue a reference.

## Not covered

- Welsh, the cookie banner beyond dismissing it, the technical-help form, and the employment tribunal branch.
- The UCD calculation scheme (`band_calculation` or the public band test turned on), including partner details, children, and separate income amounts.
- A married applicant, a Home Office number, probate details, or the extra savings-amount page, except where a paper test only checks that the control exists or that the format is rejected.
- Benefits **Yes** through the DWP evidence page, and an online application that staff cannot process because it is incomplete.
- A blank, unknown, or already-processed reference on **Process an online application**, and an online fee at the approval threshold.
- Income of £100 as a letter. The paper suite checks that this outcome opens HMRC instead.

## Agents

`playwright-test-planner`, `playwright-test-generator`, and `playwright-test-healer` live under `.claude/agents/`. Use the planner to explore the app and save a plan to `specs/`, the generator to turn that plan into tests under `tests/`, and the healer to repair a failing test.

## License

[MIT](LICENSE)
