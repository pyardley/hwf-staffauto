# hwf-staffauto

End-to-end tests for the HMCTS Help with Fees staff application at [http://127.0.0.1:3001/](http://127.0.0.1:3001/) and the public application at [http://127.0.0.1:3000/](http://127.0.0.1:3000/), built with [Playwright](https://playwright.dev) and TypeScript.

Page objects extend `BasePage`. Staff sign-in and home are in `pages/staff/`. Paper processing is in `pages/staff/paper/`. Completing an online application on the staff app is in `pages/staff/online/`. The citizen journey is in `pages/public/`. Tests and plans use the same split under `tests/` and `specs/`. Shared widgets live in `components/`. Tests get page objects through `fixtures/fixtures.ts` rather than constructing them inline.

## Getting started

```bash
npm install
npx playwright install
copy .env.example .env
npm run test:smoke
```

`BASE_URL` in `.env` points at the local staff app. Start that app before running tests.

## Available scripts

| Script | Description |
| --- | --- |
| `npm test` | Run the full suite across Chromium, Firefox, and WebKit |
| `npm run test:smoke` | Run tests tagged `@smoke` (`TEST_SUITE=smoke`: ad-domain blocking on, 0 retries) |
| `npm run test:e2e` | Run tests tagged `@e2e` (`TEST_SUITE=e2e`: ad-domain blocking off, 2 retries) |
| `npm run test:ui` | Run tests in Playwright's UI mode |
| `npm run test:headed` | Run tests in a visible browser |
| `npm run report` | Open the last HTML report |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run the TypeScript compiler in check-only mode |

## Agents

`playwright-test-planner`, `playwright-test-generator`, and `playwright-test-healer` live under `.claude/agents/`. Use the planner to explore the app and save a plan to `specs/`, the generator to turn that plan into tests under `tests/`, and the healer to repair a failing test.

## License

[MIT](LICENSE)
