# Support

Shared helpers used across test files. Functions here should be thin orchestration
wrappers — the actual page interactions live in page objects and components.

`testData.ts`, `csv.ts`, and `letterTemplates.ts` are shared. Paper journeys and the
letter-scenario runner live in `staff/paper/`. Online and public helpers go in
`staff/online/` and `public/` when those journeys are automated.
