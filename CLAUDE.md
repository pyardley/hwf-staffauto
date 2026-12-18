# Claude Code Guidelines

## Git & Commit Workflow
- Before committing a fix, always investigate and confirm the root cause of the failure first. Do not commit prematurely.

## Testing / Locators
- Prefer accessibility-first locators (getByRole, getByLabel, getByText) over CSS/structural selectors. Don't replace a working locator with a structural one without a stated reason.
- Never wait for `networkidle` or other discouraged/deprecated APIs.
- `await` must be on the actual action call (`.click()`, `.fill()`, `.check()`), not just on the locator resolution. `(await locator).click()` without the outer `await` is a fire-and-forget bug.

## Page Object Model
- Page objects extend `BasePage` (`pages/BasePage.ts`) and expose a `path` plus behaviour methods — no assertions inside page objects.
- Staff application (`http://127.0.0.1:3001`): shared pages such as sign-in and home live in `pages/staff/`. Paper processing lives in `pages/staff/paper/`. Online processing — an application entered on the public app, then completed with Process an online application — lives in `pages/staff/online/`.
- Public application (`http://127.0.0.1:3000`) page objects live in `pages/public/`.
- Tests follow the same split under `tests/staff/`, `tests/staff/paper/`, `tests/staff/online/`, and `tests/public/`. Plans follow it under `specs/`.
- Shared multi-element widgets (nav bars, modals, repeated form groups) live in `components/` and are plain classes (no BasePage extension, no `path`). Compose them into page objects via their constructor.
- Wire page objects into tests through `fixtures/fixtures.ts` (extend `test` with a fixture per page object) rather than constructing them ad hoc in each test.
- Shared step sequences that span multiple page objects live beside the journey they belong to. Paper journeys are in `support/staff/paper/`.

## Agents
- `playwright-test-planner`, `playwright-test-generator`, `playwright-test-healer` are configured under `.claude/agents/`. Use the planner to turn a target URL into a markdown plan under `specs/`, the generator to turn a plan into spec files under `tests/`, and the healer to repair failing tests.
