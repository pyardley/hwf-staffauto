# Pages

Page objects extend `BasePage` and expose a `path` plus behaviour methods. They do not contain assertions.

- `staff/` — staff application at http://127.0.0.1:3001. Sign-in and the home page are shared by both ways of processing an application. A waiting part payment is opened from the home page, then `PartPaymentPage`, `PartPaymentAccuracyPage`, `PartPaymentSummaryPage`, and `PartPaymentConfirmationPage` cover the check.
- `staff/paper/` — processing a paper form, started with **Start now**.
- `staff/online/` — completing an application a citizen entered on the public app. Staff look the reference up with **Process an online application**.
- `public/` — public application at http://127.0.0.1:3000, where the citizen enters the application.
