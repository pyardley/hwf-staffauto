# Pages

Page objects extend `BasePage` and expose a `path` plus behaviour methods. They do not contain assertions.

- `staff/` — staff application at http://127.0.0.1:3001. Sign-in and the home page are shared by both ways of processing an application. A waiting part payment is opened from the home page, then `PartPaymentPage`, `PartPaymentAccuracyPage`, `PartPaymentSummaryPage`, and `PartPaymentConfirmationPage` cover the check. `EvidenceCheckPage` covers the HMRC skip, the accuracy Yes and No answers, and the income evidence.
- `staff/paper/` — processing a paper form, started with **Start now**. **Married or living with someone** opens `PartnerDetailsPage`. A married income journey then uses `PartnerIncomeKindPage`. Savings, children, benefits evidence, fee approval, probate, emergency, and the three declaration answers are on the matching page objects.
- `staff/online/` — completing an application a citizen entered on the public app. Staff look the reference up with **Process an online application**. Fee approval and benefits paper evidence have their own pages.
- `public/` — public application at http://127.0.0.1:3000, where the citizen enters the application. `QuestionPage` covers married and partner details, savings between the limits, benefits, children, income kinds, probate, a case number, and a legal representative.
