# Paper application after Start now

The staff app is at `http://127.0.0.1:3001/`. The tester is signed in as a staff user (not an admin).

**Start now** on the home page posts to `POST /applications/create`, creates a draft, and redirects. `band_calculation` is on, so the first page is **Date received and fee status** (`/applications/:id/fee_status`). A date received on or after 27 October 2023 stores calculation scheme `q4_23` and the later pages follow that scheme.

## Journey on this environment

A non-refund application under the fee-approval threshold follows this path. Each step is a **Next** submit. A failed validation re-renders the same page with an error summary.

1. Home — **Process a paper application** — **Start now**
2. Date received and fee status — `/applications/:id/fee_status` (date received, and whether the fee has already been paid)
3. Personal details — `/applications/:id/personal_informations` (no Title on this scheme)
4. Partner details — `/applications/:id/partner_informations` only when the applicant is married and partner details are allowed
5. Application details — `/applications/:id/details` (fee, jurisdiction, form, case, optional probate). Date received and refund stay on fee status.
6. Savings and investments — `/applications/:id/savings_investments`
7. Benefits — `/applications/:id/benefits` (skipped when savings have already failed)
8. Children — `/applications/:id/dependents` (skipped when the applicant is on benefits)
9. Type of income the applicant is receiving — `/applications/:id/income_kind_applicants`
10. Income — `/applications/:id/incomes`
11. Declaration and statement of truth — `/applications/:id/declaration`
12. Check details — `/applications/:id/summary`
13. Result — for a full income remission, `/evidence_checks/:id/hmrc/new` — **For HMRC income checking**, with the reference in the heading

Branches from that spine:

- Fee at or above `fee_approval_threshold` (£10,000.01) inserts a manager approval page before savings.
- Savings of **£16,000 or more** fail the savings check and jump to the declaration, skipping benefits, children, and income.
- **Yes** to benefits runs a DWP check, then either **Declaration and statement of truth** or the paper-evidence override page.
- Statement of truth signed by a litigation friend or legal representative inserts **Representative details** before **Check details**.
- A refund answered **Yes** on fee status asks for the date the fee was paid. A fee paid more than 3 months before the date received also asks for Delivery Manager discretion. Discretion **No** cannot continue. Discretion **Yes** needs a manager name and reason.

## Assumptions

- The tester is signed in as a staff user whose office has at least one jurisdiction. An office with no jurisdictions shows "Please ask your manager to assign jurisdictions to your office" and no **Start now** button.
- Each scenario starts from a fresh draft created by **Start now**.
- DWP and HMRC checkers are online, matching the home page banners ("The link to DWP for benefit checks is working" / "The link to HMRC for income checks is working").
- `band_calculation` is on.
- Pages take about 25 seconds to respond on this WSL dev server. A navigation that also redirects needs two of those waits.

## PAPER-01. Start now opens Date received and fee status

**Steps**

1. Open `/` while signed in.
2. In **Process a paper application**, press **Start now**.

**Expected**

- The browser leaves `/`.
- The URL matches `/applications/{id}/fee_status`.
- The heading is **Date received and fee status**.
- The form asks for the date application received and **In question 4, has the fee already been paid?** with **Yes** and **No**.
- **Next** is present.

**Failure**

- The URL is `/applications/{id}/personal_informations`. That means `band_calculation` is off and the rest of this plan's happy path does not apply.
- **Start now** is missing.

## PAPER-02. Fee status rejects an empty form

**Steps**

1. Press **Start now**.
2. Press **Next** without entering anything.

**Expected**

- The page stays on Date received and fee status.
- An error summary is shown.
- Messages include "Enter the date in this format DD/MM/YYYY" and "Enter if the fee has already been paid".

## PAPER-03. Fee status continues to Personal details

**Steps**

1. Press **Start now**.
2. Enter today's date received and **No** for the fee already paid.
3. Press **Next**.

**Expected**

- The URL matches `/applications/{id}/personal_informations`.
- The heading is **Personal details**.
- Title is not shown.
- The form shows First and middle names, Last name, Date of birth (Day, Month, Year), National Insurance number, Home Office reference number, and marital status **Single** / **Married or living with someone**.
- There is no postcode field.
- The aside **Before you start** is visible, including the checks that the applicant is not on legal aid, not a vexatious litigant, and not a company or charity.

## PAPER-04. Personal details rejects an empty form

**Steps**

1. Reach **Personal details** as in PAPER-03.
2. Press **Next** without entering anything.

**Expected**

- The page stays on Personal details.
- An error summary is shown.
- Messages include "Enter the applicant's last name", "Enter the applicant's first name", "Enter a valid date of birth", and a prompt to select marital status.

## PAPER-05. Last name must be at least two characters

**Steps**

1. Reach **Personal details**.
2. Enter a one-letter last name, a valid first name, a date of birth for someone over 16, and **Single**.
3. Press **Next**.

**Expected**

- The page stays on Personal details.
- The error is "Last name is too short (minimum is 2 characters)".

## PAPER-06. Applicant cannot be under 16

**Steps**

1. Reach **Personal details**.
2. Enter a first name, a last name of at least two characters, a date of birth in the future, and **Single**.
3. Press **Next**.

**Expected**

- The page stays on Personal details.
- The date of birth error says the applicant's date of birth cannot be in the future.

## PAPER-07. Home Office reference format

**Steps**

1. Reach **Personal details**.
2. Fill the required personal details with **Single** and a Home Office reference that is not `L1234567`, `L1234567/1`, `1111-2222-3333-4444`, or `1111-2222-3333-4444/1`.
3. Press **Next**.

**Expected**

- The page stays on Personal details.
- The Home Office reference error asks for the number in the correct format.
- Leaving the Home Office reference blank is allowed and continues to Application details.

## PAPER-08. Single applicant continues to Application details

**Steps**

1. Reach **Personal details**.
2. Enter the seeded Faker applicant: first name, last name, a date of birth between 25 and 55, and a valid National Insurance number. Leave Home Office reference blank and choose **Single**.
3. Press **Next**.

**Expected**

- The URL is `/applications/{id}/details`.
- The heading is **Application details**.
- The page asks for the fee in pounds, a jurisdiction, the form number, and the case number.
- Date received is not on this page.
- **Case detail** offers **This is a probate case**, collapsed until ticked. **This is a refund case** is not on this page.
- There is no partner page in between.

## PAPER-09. Married applicant continues to partner details

**Steps**

1. Repeat PAPER-08, choosing **Married or living with someone** instead of **Single**.

**Expected**

- The next page is partner details (`/applications/{id}/partner_informations`).
- The heading is **Personal details**, and the form shows **Partner's details**.
- Application details is not the next page.

## PAPER-10. Application details rejects an empty form

**Steps**

1. Reach **Application details** as in PAPER-08.
2. Press **Next** without entering anything.

**Expected**

- The page stays on Application details.
- Errors cover the fee ("Enter a court or tribunal fee"), jurisdiction ("You must select a jurisdiction"), and form number ("Enter a valid form number").
- There is no date-received error, because that date was entered on fee status.
- A blank case number is allowed.

## PAPER-11. Probate section stays hidden until selected

**Steps**

1. Reach **Application details**.
2. Confirm the deceased name and date of death are not visible.
3. Tick **This is a probate case**.

**Expected**

- Ticking probate reveals deceased name and date of death.
- Unticking hides those fields again.

## PAPER-12. Fee under the approval threshold continues to Savings and investments

**Steps**

1. Reach **Application details**.
2. Enter fee `100.00`, the office's jurisdiction, form number `N1`, and case number `CASE123`.
3. Leave probate unticked.
4. Press **Next**.

**Expected**

- The URL is `/applications/{id}/savings_investments`.
- The heading is **Savings and investments**.
- The question is "In question 8, how much do they have in savings and investments?" with **Less than £4,250**, **Between £4,250 and £15,999**, and **£16,000 or more**.
- There is no manager-approval page. The threshold is £10,000.01.

## PAPER-13. Fee at the approval threshold asks for a manager

**Steps**

1. Reach **Application details** and enter the same values as PAPER-12, with fee `10000.01`.
2. Press **Next**.

**Expected**

- The next page asks for fee manager approval (manager name) before savings.
- A fee of `10000.00` does not open that page.

## PAPER-14. Refund paid more than 3 months ago needs discretion

**Steps**

1. Press **Start now**.
2. Enter today's date received, **Yes** for the fee already paid, and a date fee paid more than 3 months ago.
3. Choose **No** for **Delivery Manager discretion applied?**
4. Press **Next**.

**Expected**

- The page stays on Date received and fee status.
- The error is "This application cannot be processed unless Delivery Manager discretion is applied".
- Discretion **Yes**, with a manager name and reason, is what lets that refund continue.

## PAPER-15. Savings under £4,250 continues to Benefits

**Steps**

1. Reach **Savings and investments** via PAPER-12.
2. Choose **Less than £4,250**.
3. Press **Next**.

**Expected**

- The URL is `/applications/:id/benefits`.
- The heading is **Benefits the applicant is receiving**.
- The question is "Is the applicant receiving one of these benefits?" with **Yes** and **No**.
- The guidance lists income-based JSA, income-related ESA, and Income Support.

## PAPER-16. Savings question is required

**Steps**

1. Reach **Savings and investments**.
2. Press **Next** without choosing an amount.

**Expected**

- The page stays on Savings and investments and shows an error for the savings question.

## PAPER-17. No benefits continues to Children

**Steps**

1. Reach **Benefits** via PAPER-15.
2. Choose **No**.
3. Press **Next**.

**Expected**

- The URL is `/applications/{id}/dependents`.
- The heading is **Children**.
- The question is "In question 11, does the applicant financially support any children?" with **No** and **Yes**.
- Choosing **Yes** reveals **Children aged 0 to 13 years** and **Children aged 14+ years**.

## PAPER-18. Yes to benefits does not open the children page

**Steps**

1. Reach **Benefits** with a National Insurance number stored on the applicant.
2. Choose **Yes**.
3. Press **Next**.

**Expected**

- The app runs the DWP benefit check.
- The next page is **Declaration and statement of truth**, or the paper-evidence override page when the check result may be overridden.
- It is not the Children page.
- With the DWP checker offline, **Yes** goes to the paper-evidence override page instead of calling DWP.

## PAPER-19. Income with no children continues to the declaration

**Steps**

1. Reach **Children** via PAPER-17.
2. Choose **No** and press **Next**.
3. Choose **Wages before tax and National Insurance are taken off** and press **Next**.
4. Enter income `800`, choose **Last calendar month**, and press **Next**.

**Expected**

- The URL is `/applications/{id}/declaration`.
- The heading is **Declaration and statement of truth**.

## PAPER-20. Declaration signed by the applicant continues to Check details

**Steps**

1. Reach the declaration via PAPER-19.
2. Choose **Applicant**.
3. Press **Next**.

**Expected**

- The URL is `/applications/{id}/summary`.
- The heading is **Check details**.
- The summary shows the values just entered: date received, refund **No**, full name, date of birth, applicant over 16 **Yes**, National Insurance number, status **Single**, fee `£100.00`, the chosen jurisdiction, form `N1`, case `CASE123`, savings **Less than £4,250** `Yes`, benefits **No**, children **No**, total income `£800`, income period **Last calendar month**, wages as the income type, and declaration signed by **Applicant**.

## PAPER-21. Children page rejects a blank submit

**Steps**

1. Reach **Children**.
2. Press **Next** without answering the children question.

**Expected**

- The page stays on Children and shows "You must answer the dependent children question".

## PAPER-22. Income page rejects a blank submit

**Steps**

1. Reach **Income** after choosing wages.
2. Press **Next** without entering an amount or a period.

**Expected**

- The page stays on Income.
- Errors include "Enter the total monthly income" and "Select last calendar month or average for the last three months".

## PAPER-23. Statement of truth signed by the applicant

**Steps**

1. Open **Declaration and statement of truth**.
2. Choose the applicant as the person who signed.
3. Press **Next**.

**Expected**

- The URL is `/applications/{id}/summary`.
- Choosing a litigation friend or a legal representative instead opens **Representative details** (`/applications/{id}/representative`) and only then **Check details**.
- Pressing **Next** with nobody selected stays on the declaration page.

## PAPER-24. Check details completes the application

**Steps**

1. Reach **Check details** via PAPER-20.
2. Submit the page (the complete action, not a **Change** link).

**Expected**

- Completing a full income remission opens HMRC evidence checking at `/evidence_checks/{id}/hmrc/new`.
- The heading is `{reference} - For HMRC income checking`.
- The home page **Find an application** search can find that reference afterwards.

## PAPER-25. Change links return to the earlier page

**Steps**

1. On **Check details**, open each **Change** link in turn and return to **Check details**.
2. Use the **Change** link for **Full name**.
3. Change the last name and press **Next** until **Check details** is shown again.

**Expected**

- Each **Change** link opens the page that collected that answer: fee status, personal details, application details, savings, benefits, children, income, income type, or the declaration.
- The **Full name** change link opens Personal details for the same application id.
- The summary shows the new last name.
- The application is not given a reference until PAPER-24 is completed.

## PAPER-26. Refund Check details shows the fee paid date and Change links

**Steps**

1. Start a paper application, enter today's date received, answer **Yes** that the fee has already been paid, and enter today as the date the fee was paid.
2. Complete the rest of the standard journey through to **Check details**.
3. Open the **Change** links for **Date received**, **Refund request**, and **Date fee paid**.

**Expected**

- **Check details** shows refund **Yes** and today's date as **Date fee paid**.
- Each of those **Change** links opens **Date received and fee status**.

## PAPER-27. A probate application shows deceased details and Change links

**Steps**

1. Reach **Application details**, tick **This is a probate case**, enter the deceased details, and complete the journey to **Check details**.
2. Open the deceased **Change** links.

**Expected**

- **Check details** shows the deceased name and date.
- Those **Change** links open **Application details**.

## PAPER-34. Probate details reject a blank name and a future date of death

**Steps**

1. Reach **Application details**, tick **This is a probate case**, and press **Next** with no deceased name.
2. Enter a deceased name and a future date of death, then press **Next**.

**Expected**

- A blank deceased name shows "The deceased's name should be entered".
- A future date of death shows "This date can't be in the future".

## PAPER-28. An emergency case completes and shows the reason on Check details

**Steps**

1. Mark the application as an emergency and enter a reason.
2. Complete the journey with income £5,000 to **Check details**, open the emergency **Change** link, then complete processing.

**Expected**

- **Check details** shows the emergency reason.
- The **Change** link opens **Application details**.
- Processing completes on the paper confirmation page.

## PAPER-29. Children in both age bands change the income outcome

**Steps**

1. Enter one child aged 0 to 13 and one child aged 14+, fee £628, and income £1,700.
2. Open **Check details**, then complete processing.

**Expected**

- **Check details** shows children **Yes** and both age bands.
- Completing processing opens HMRC, because the children raise the income threshold above the none outcome that the same fee and income give with no children.

## PAPER-30. Average income for the last three calendar months is shown on Check details

**Steps**

1. On **Income**, enter an amount and choose **Average income for last three calendar months**.
2. Continue to **Check details** and open the **Income period** **Change** link.

**Expected**

- **Income period** is **Average income for last three calendar months**.
- **Change** opens **Income**.

## PAPER-31. None of the above and Child Benefit are validated on the income-kind page

**Steps**

1. With no children, select **Child Benefit** and press **Next**.
2. Select **None of the above** together with wages and press **Next**.
3. Select **None of the above** alone, enter income £0, and continue to **Check details**.

**Expected**

- Child Benefit with no children is rejected.
- **None of the above** combined with another kind is rejected.
- **None of the above** alone continues, and **Check details** shows that income type.

## PAPER-32. Married Check details shows partner answers and Change links

**Steps**

1. Complete a married journey through partner details and partner income kinds to **Check details**.
2. Open the partner name and partner income **Change** links.

**Expected**

- **Check details** shows status **Married or living with someone**, the partner name and date of birth, and the partner income type.
- Those **Change** links open partner details and partner income kinds.

## PAPER-33. Representative Check details shows the representative and Change links

**Steps**

1. Sign the declaration as a legal representative and enter the representative details.
2. On **Check details**, open the organisation **Change** link.

**Expected**

- **Check details** shows **Legal representative** and the organisation.
- **Change** opens the representative page.

## PAPER-35. Back to previous page keeps the fee status answers

**Steps**

1. Start a paper application, enter today's date received, and choose fee **No**.
2. Press **Next**, then **Back to previous page**.

**Expected**

- **Date received and fee status** is shown again.
- The date received and fee **No** remain filled in.

## Out of scope for this plan

Online lookup (**Look up**), **Find an application**, evidence checks, part-payments, and the extra savings-amount page. Cover those in their own plans.
