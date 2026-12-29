Helpers for the citizen application. Page interactions stay in `pages/public/`.

`reachQuestion.ts` walks a fresh application to a named question. `sessionTimeout.ts` expires the Redis metadata for the current application. `staffApp.ts` stops and starts the staff app for the submission-down check. App roots come from `STAFF_APP_ROOT` and `PUBLIC_APP_ROOT`, or the sibling directories of this repo. The staff port comes from `BASE_URL`, or 3001 when that is unset.
