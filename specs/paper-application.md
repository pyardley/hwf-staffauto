# Paper application after Start now

Explored on 17 December 2026 against `http://127.0.0.1:3001/`, signed in as a staff user (not an admin).

**Start now** on the home page posts to `POST /applications/create`, creates a draft, and redirects. On this environment the `band_calculation` feature switch is off, so the first page is **Personal details**, not **Date received and fee status**.

Observed landing URL:

`http://127.0.0.1:3001/applications/15201/personal_informations`

That draft was left on Personal details and was not submitted.

## Journey on this environment

With `band_calculation` off, a non-refund application under the fee-approval threshold follows this path. Each step is a **Next** submit. A failed validation re-renders the same page with an error summary.

1. Home — **Process a paper application** — **Start now**
2. Personal details — `/applications/:id/personal_informations`
3. Application details — `/applications/:id/details` (date received, fee, jurisdiction, form, case, optional probate and refund live on this page)
4. Savings and investments — `/applications/:id/savings_investments` (skipped only when Delivery Manager discretion is explicitly **No**)
5. Benefits — `/applications/:id/benefits` (skipped when savings have already failed)
6. Income — `/applications/:id/dependents` (the heading is **Income**; skipped when the applicant is on benefits)
7. Check details — `/applications/:id/summary`
8. Result — `/applications/:id/paper/confirmation` — **Application complete** and a reference number

Branches from that spine:

- Fee at or above `fee_approval_threshold` (£10,000.01) inserts a manager approval page before savings.
- Savings of £3,000 or more can fail the savings check and jump to **Check details**, skipping benefits and income.
- **Yes** to benefits runs a DWP check, then either **Declaration and statement of truth** or the paper-evidence override page.
- Statement of truth signed by a litigation friend or legal representative inserts **Representative details** before **Check details**.
- **Married or living with someone** does not open a partner page while this scheme is in use. Partner details appear only when the calculation scheme is the newer UCD scheme.

If `band_calculation` is turned on, **Start now** opens **Date received and fee status** first (`/applications/:id/fee_status`), and a date on or after the legislation active date follows the UCD pages (partner, income types, separate income amounts) instead of the path above.

## Assumptions

- The tester is signed in as a staff user whose office has at least one jurisdiction. An office with no jurisdictions shows "Please ask your manager to assign jurisdictions to your office" and no **Start now** button.
- Each scenario starts from a fresh draft created by **Start now**. Do not reuse application `15201`.
- DWP and HMRC checkers are online, matching the home page banners ("The link to DWP for benefit checks is working" / "The link to HMRC for income checks is working").
- `band_calculation` stays off unless a scenario says otherwise.
- Pages take about 25 seconds to respond on this WSL dev server. A navigation that also redirects needs two of those waits.

## 1. Start now opens Personal details

**Steps**

1. Open `/` while signed in.
2. In **Process a paper application**, press **Start now**.

**Expected**

- The browser leaves `/`.
- The URL matches `/applications/{id}/personal_informations`.
- The heading is **Personal details**.
- The form shows Title, First and middle names, Last name, Date of birth (Day, Month, Year), National Insurance number, Home Office reference number, and marital status **Single** / **Married or living with someone**.
- There is no postcode field.
- The aside **Before you start** is visible, including the checks that the applicant is not on legal aid, not a vexatious litigant, and not a company or charity.
- **Next** is present.

**Failure**

- The URL is `/applications/{id}/fee_status` or the heading is **Date received and fee status**. That means `band_calculation` is on and the rest of this plan's happy path does not apply.
- **Start now** is missing.

## 2. Personal details rejects an empty form

**Steps**

1. Press **Start now**.
2. Press **Next** without entering anything.

**Expected**

- The page stays on Personal details.
- An error summary is shown.
- Messages include "Enter the applicant's last name", "Enter the applicant's first name", "Enter a valid date of birth", and a prompt to select marital status.

## 3. Last name must be at least two characters

**Steps**

1. Press **Start now**.
2. Enter a one-letter last name, a valid first name, a date of birth for someone over 16, and **Single**.
3. Press **Next**.

**Expected**

- The page stays on Personal details.
- The error is "Last name is too short (minimum is 2 characters)".

## 4. Applicant cannot be under 16

**Steps**

1. Press **Start now**.
2. Enter a first name, a last name of at least two characters, a date of birth in the future (or otherwise under 16), and **Single**.
3. Press **Next**.

**Expected**

- The page stays on Personal details.
- The date of birth error says the applicant cannot be under 16.

## 5. Home Office reference format

**Steps**

1. Press **Start now**.
2. Fill the required personal details with **Single** and a Home Office reference that is not `L1234567`, `L1234567/1`, `1111-2222-3333-4444`, or `1111-2222-3333-4444/1`.
3. Press **Next**.

**Expected**

- The page stays on Personal details.
- The Home Office reference error asks for the number in the correct format.
- Leaving the Home Office reference blank is allowed and does not produce this error.

## 6. Single applicant continues to Application details

**Steps**

1. Press **Start now**.
2. Enter Title `Ms`, First and middle names `Alex`, Last name `Taylor`, date of birth `31` `3` `1980`, National Insurance number `AB123456C`, leave Home Office reference blank, choose **Single**.
3. Press **Next**.

**Expected**

- The URL is `/applications/{id}/details`.
- The heading is **Application details**.
- Because `band_calculation` is off, the page asks for the date received, the fee in pounds, a jurisdiction, the form number, and the case number.
- **Case detail** offers **This is a probate case** and **This is a refund case**, both collapsed until ticked.
- There is no partner page in between.

## 7. Married applicant also goes to Application details

**Steps**

1. Repeat scenario 6, choosing **Married or living with someone** instead of **Single**.

**Expected**

- The next page is still **Application details**, not partner details.
- A partner page on this environment is a failure of the scheme check, not the happy path.

## 8. Application details rejects an empty form

**Steps**

1. Reach **Application details** as in scenario 6.
2. Press **Next** without entering anything.

**Expected**

- The page stays on Application details.
- Errors cover the date received ("Enter the date in this format DD/MM/YYYY"), the fee ("Enter a court or tribunal fee"), jurisdiction ("You must select a jurisdiction"), and form number ("Enter a valid form number").
- A blank case number is allowed. Case number is required only when **This is a refund case** is ticked.

## 9. Probate and refund sections stay hidden until selected

**Steps**

1. Reach **Application details**.
2. Confirm the deceased name, date of death, and date fee paid are not visible.
3. Tick **This is a probate case**.
4. Tick **This is a refund case**.

**Expected**

- Ticking probate reveals deceased name and date of death.
- Ticking refund reveals date fee paid and **Delivery Manager discretion applied?**
- Unticking either hides its fields again.

## 10. Fee under the approval threshold continues to Savings and investments

**Steps**

1. Reach **Application details**.
2. Enter today's date as the date received, fee `100.00`, the office's jurisdiction, form number `N1`, case number `CASE123`.
3. Leave probate and refund unticked.
4. Press **Next**.

**Expected**

- The URL is `/applications/{id}/savings_investments`.
- The heading is **Savings and investments**.
- The question label is the locale string "In question 7, how much do they have in savings and investments?w" (the trailing "w" is in the copy) with **Less than £3,000** and **£3,000 or more**.
- There is no manager-approval page. The threshold is £10,000.01.

## 11. Fee at the approval threshold asks for a manager

**Steps**

1. Reach **Application details** and enter the same values as scenario 10, with fee `10000.01`.
2. Press **Next**.

**Expected**

- The next page asks for fee manager approval (manager name) before savings.
- A fee of `10000.00` does not open that page.

## 12. Refund with discretion No skips savings

**Steps**

1. Reach **Application details** and complete the required fields with a fee under £10,000.01.
2. Tick **This is a refund case**.
3. Enter a date fee paid within the last three months.
4. Choose **No** for **Delivery Manager discretion applied?**
5. Press **Next**.

**Expected**

- The URL is `/applications/{id}/summary`.
- The heading is **Check details**.
- Savings and investments, benefits, and income were not shown.

## 13. Savings under £3,000 continues to Benefits

**Steps**

1. Reach **Savings and investments** via scenario 10.
2. Choose **Less than £3,000**.
3. Press **Next**.

**Expected**

- The URL is `/applications/:id/benefits`.
- The heading is **Benefits the applicant is receiving**.
- The question is "Is the applicant receiving one of these benefits?" with **Yes** and **No**.
- The guidance lists income-based JSA, income-related ESA, and Income Support.

## 14. Savings question is required

**Steps**

1. Reach **Savings and investments**.
2. Press **Next** without choosing an amount.

**Expected**

- The page stays on Savings and investments and shows an error for the savings question.

## 15. No benefits continues to Income

**Steps**

1. Reach **Benefits** via scenario 13.
2. Choose **No**.
3. Press **Next**.

**Expected**

- The URL is `/applications/{id}/dependents`.
- The heading is **Income** (not "Children").
- The question is "In questions 10 and 11, does the applicant financially support any children?" with **No** and **Yes**.
- Choosing **Yes** reveals **Number of children**.
- **Total monthly income** is on the same page.

## 16. Yes to benefits does not open the income page

**Steps**

1. Reach **Benefits** with a National Insurance number stored on the applicant.
2. Choose **Yes**.
3. Press **Next**.

**Expected**

- The app runs the DWP benefit check.
- The next page is **Declaration and statement of truth**, or the paper-evidence override page when the check result may be overridden.
- It is not the Income page.
- With the DWP checker offline, **Yes** goes to the paper-evidence override page instead of calling DWP.

## 17. Income with no children continues to Check details

**Steps**

1. Reach the Income page via scenario 15.
2. Choose **No** for children.
3. Enter a total monthly income, for example `800`.
4. Press **Next**.

**Expected**

- The URL is `/applications/{id}/summary`.
- The heading is **Check details**.
- The summary includes the personal details, application details, savings answer, benefits answer, and income just entered.
- There is no separate income-types page and no declaration page on this non-benefit path.

## 18. Income page rejects a blank submit

**Steps**

1. Reach the Income page.
2. Press **Next** without answering the children question or the income amount.

**Expected**

- The page stays on Income and shows errors for the children question and the total monthly income.

## 19. Statement of truth signed by the applicant

This page is reached from the benefits-yes branch (scenario 16), not from the no-benefits income path.

**Steps**

1. Open **Declaration and statement of truth**.
2. Choose the applicant as the person who signed.
3. Press **Next**.

**Expected**

- The URL is `/applications/{id}/summary`.
- Choosing a litigation friend or a legal representative instead opens **Representative details** (`/applications/{id}/representative`) and only then **Check details**.
- Pressing **Next** with nobody selected stays on the declaration page.

## 20. Check details completes the application

**Steps**

1. Reach **Check details** via scenario 17.
2. Submit the page (the complete action, not a **Change** link).

**Expected**

- The URL is `/applications/{id}/paper/confirmation`.
- The panel says **Application complete**.
- A reference number is shown.
- The result states the remission outcome (full, part, or none) and any amount to pay.
- The home page **Find an application** search can find that reference afterwards.

## 21. Change links return to the earlier page

**Steps**

1. On **Check details**, use the change link for the applicant's last name.
2. Change the last name and press **Next** until **Check details** is shown again.

**Expected**

- The change link opens Personal details for the same application id.
- The summary shows the new last name.
- The application is not given a reference until scenario 20 is completed.

## Out of scope for this plan

Online lookup (**Look up**), **Find an application**, evidence checks, part-payments, and the UCD page sequence that starts at **Date received and fee status**. Cover those in their own plans. Re-run scenario 1 before writing that plan if `band_calculation` is switched on.
