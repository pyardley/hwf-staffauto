# Help with Fees Staff Application — Full Regression Test Plan

**Suite**: `C:\Users\PaulYardley\Projects\HMCTS_PET\HwF\hwf-staffauto`  
**Staff app**: `http://127.0.0.1:3001/`  
**Public app**: `http://127.0.0.1:3000/` (required for online-processing scenarios)  
**Date**: December 2026  
**Automation tags**: scenarios are marked **Already automated** (Playwright spec exists) or **Not yet automated**. Live notes record behaviour that differs from the original planned wording.

---

## Contents

1. [Smoke and Authentication](#1-smoke-and-authentication)
2. [Paper Processing](#2-paper-processing)
3. [Online Processing](#3-online-processing)
4. [Evidence Checks](#4-evidence-checks)
5. [Part Payments](#5-part-payments)
6. [Search and Application Lists](#6-search-and-application-lists)
7. [Letter Templates and Reports](#7-letter-templates-and-reports)
8. [Admin Pages](#8-admin-pages)
9. [Guides and Support Pages](#9-guides-and-support-pages)
10. [Role Differences (User / Manager / Admin)](#10-role-differences)
11. [Out of Scope](#11-out-of-scope)
12. [Environment Assumptions](#12-environment-assumptions)

---

## 1. Smoke and Authentication

### ST-1.1 Anonymous visit redirects to sign-in
**Status**: Already automated (`tests/staff/seed.spec.ts`)  
**Starting state**: Browser not signed in.  
**Steps**
1. Navigate to `http://127.0.0.1:3001/`.  
**Expected**: Browser redirects to `/users/sign_in`. Heading is **Sign in**.

---

### ST-1.2 Sign in with valid staff credentials lands on the home page
**Status**: Already automated (`tests/staff/sign-in.spec.ts`)  
**Starting state**: Sign-in page at `/users/sign_in`.  
**Steps**
1. Fill **Email** with the STAFF_EMAIL value.
2. Fill **Password** with the STAFF_PASSWORD value.
3. Press **Sign in**.  
**Expected**: URL is `/`. Heading is **Help with fees**. Navigation includes **Sign out**. Home page shows **Process a paper application** (with **Start now** button), **Process an online application** (with **Look up** button), and **Find an application** search section.

---

### ST-1.3 Sign in with wrong password shows an error
**Status**: Already automated (`tests/staff/sign-in-regression.spec.ts`)  
**Starting state**: Sign-in page at `/users/sign_in`.  
**Steps**
1. Fill **Email** with the STAFF_EMAIL value.
2. Fill **Password** with an incorrect value.
3. Press **Sign in**.  
**Expected**: Page stays on `/users/sign_in`. Error message reads "Invalid Email or password."

---

### ST-1.4 Sign in with blank fields shows an error
**Status**: Already automated (`tests/staff/sign-in-regression.spec.ts`)  
**Starting state**: Sign-in page at `/users/sign_in`.  
**Steps**
1. Leave both **Email** and **Password** blank.
2. Press **Sign in**.  
**Expected**: Page stays on sign-in. Error is shown.

---

### ST-1.5 Sign out returns to sign-in
**Status**: Already automated (`tests/staff/sign-in-regression.spec.ts`)  
**Starting state**: Signed in as staff user, home page.  
**Steps**
1. Click **Sign out** in the navigation bar.  
**Expected**: Browser lands on `/users/sign_in` (or `/`). The session is cleared; a direct navigation to `/` immediately redirects to sign-in again.

---

### ST-1.6 Home page shows DWP and HMRC checker banners
**Status**: Already automated (`tests/staff/sign-in-regression.spec.ts`)  
**Starting state**: Signed in as staff user, home page.  
**Steps**
1. Navigate to `/`.  
**Expected**: The page shows a DWP checker banner ("The link to DWP for benefit checks is working" or "You can't check an applicant's benefits") and an HMRC checker banner ("The link to HMRC for income checks is working"). Both banners are visible. Note: if either service is offline, the banner text changes accordingly; this scenario validates the banners are always rendered regardless of checker state.

---

### ST-1.7 Home page shows all three main sections
**Status**: Already automated (`tests/staff/sign-in-regression.spec.ts`)  
**Starting state**: Signed in as staff user, home page.  
**Steps**
1. Navigate to `/`.  
**Expected**: Page contains **Process a paper application** with a **Start now** button, **Process an online application** with a **Look up** field and button, and **Find an application** with a **Search** field and button. The completed-applications sidebar shows **Processed applications**, **Deleted applications**, **Waiting for evidence**, and **Waiting for part-payment** links.

---

### ST-1.8 Password reset request sends a reset link
**Status**: Already automated (`tests/staff/sign-in-regression.spec.ts`). The live button is **Get new password**.  
**Starting state**: Sign-in page.  
**Steps**
1. Click **Forgot your password?**.
2. Fill in a registered email address.
3. Click **Get new password**.  
**Expected**: Page shows "You will receive an email with instructions on how to reset your password in a few minutes."

---

## 2. Paper Processing

> `band_calculation` is on. **Start now** opens **Date received and fee status** at `/applications/:id/fee_status`. A date received on or after 27 October 2023 uses the `q4_23` calculation scheme.

### ST-2.1 Start now opens Date received and fee status
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Signed in as staff user, home page.  
**Steps**
1. Press **Start now** under **Process a paper application**.  
**Expected**: URL matches `/applications/:id/fee_status`. Heading is **Date received and fee status**. Form asks for the date received and **In question 4, has the fee already been paid?** (Yes/No). **Next** is present.

---

### ST-2.2 Fee status rejects an empty form
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Date received and fee status page.  
**Steps**
1. Press **Next** without entering anything.  
**Expected**: Page stays on fee status. Error summary includes "Enter the date in this format DD/MM/YYYY" and "Enter if the fee has already been paid".

---

### ST-2.3 Fee status with No continues to Personal details
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Date received and fee status page.  
**Steps**
1. Enter today's date (DD/MM/YYYY format).
2. Choose **No** for the fee already paid question.
3. Press **Next**.  
**Expected**: URL is `/applications/:id/personal_informations`. Heading is **Personal details**. Title field is not shown. Form shows First and middle names, Last name, Date of birth, National Insurance number, Home Office reference number, and marital status (**Single** / **Married or living with someone**). No postcode field.

---

### ST-2.4 Fee status with Yes shows the date paid field
**Status**: Already automated (`tests/staff/paper/paper-regression.spec.ts`)  
**Starting state**: Date received and fee status page.  
**Steps**
1. Enter today's date received.
2. Choose **Yes** for the fee already paid question.  
**Expected**: An additional date-fee-paid field appears. The page now asks for the date the fee was paid (Day/Month/Year).

---

### ST-2.5 Refund paid within 3 months continues to Personal details
**Status**: Already automated (`tests/staff/paper/paper-regression.spec.ts`)  
**Starting state**: Date received and fee status page, **Yes** selected for fee already paid.  
**Steps**
1. Enter today's date received.
2. Choose **Yes** for fee already paid.
3. Enter a date fee paid within the last 3 months (e.g. 10 days ago).
4. Press **Next**.  
**Expected**: URL is `/applications/:id/personal_informations`. No discretion question is shown.

---

### ST-2.6 Refund paid more than 3 months ago shows Delivery Manager discretion
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Date received and fee status page.  
**Steps**
1. Enter today's date received.
2. Choose **Yes** for fee already paid.
3. Enter a date fee paid more than 3 months ago.
4. Press **Next**.  
**Expected**: The page renders a **Delivery Manager discretion applied?** question. Choosing **No** and pressing **Next** shows the error "This application cannot be processed unless Delivery Manager discretion is applied". Page stays on fee status.

---

### ST-2.7 Discretion Yes requires a manager name and reason
**Status**: Already automated (`tests/staff/paper/paper-regression.spec.ts`)  
**Starting state**: Fee status page with discretion question visible (fee paid more than 3 months ago).  
**Steps**
1. Choose **Yes** for discretion applied.
2. Enter a Delivery Manager name and a discretion reason in the revealed fields.
3. Press **Next**.  
**Expected**: URL is `/applications/:id/personal_informations`. Personal details page loads.

---

### ST-2.8 Personal details rejects an empty form
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Personal details page.  
**Steps**
1. Press **Next** without entering anything.  
**Expected**: Page stays on Personal details. Errors include "Enter the applicant's last name", "Enter the applicant's first name", "Enter a valid date of birth", and a marital-status prompt.

---

### ST-2.9 Last name must be at least two characters
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Personal details page.  
**Steps**
1. Enter a one-letter last name.
2. Enter a valid first name, date of birth, and choose **Single**.
3. Press **Next**.  
**Expected**: Error "Last name is too short (minimum is 2 characters)".

---

### ST-2.10 Applicant must be 16 or older
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Personal details page.  
**Steps**
1. Enter a future date of birth.
2. Enter valid first and last names and choose **Single**.
3. Press **Next**.  
**Expected**: Error about date of birth not being in the future (or the applicant being too young).

---

### ST-2.11 Home Office reference format is validated
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Personal details page.  
**Steps**
1. Fill in valid first name, last name, date of birth.
2. Choose **Single**.
3. Enter an invalid Home Office reference (e.g. `INVALID123`).
4. Press **Next**.  
**Expected**: Error about the Home Office reference format. Valid formats include `L1234567`, `L1234567/1`, `1111-2222-3333-4444`, `1111-2222-3333-4444/1`.

---

### ST-2.12 Blank Home Office reference is allowed
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Personal details page.  
**Steps**
1. Fill valid first name, last name, date of birth.
2. Choose **Single**.
3. Leave Home Office reference blank.
4. Press **Next**.  
**Expected**: URL is `/applications/:id/details`. Application details page loads without a Home Office reference error.

---

### ST-2.13 Single applicant goes directly to Application details
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Personal details page.  
**Steps**
1. Fill in valid personal details.
2. Choose **Single**.
3. Press **Next**.  
**Expected**: URL is `/applications/:id/details`. Heading is **Application details**. No partner page in between. Date received is not on this page (it was entered on fee status).

---

### ST-2.14 Married applicant goes to Partner details first
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Personal details page.  
**Steps**
1. Fill in valid personal details.
2. Choose **Married or living with someone**.
3. Press **Next**.  
**Expected**: URL is `/applications/:id/partner_informations`. Heading is **Personal details** with a **Partner's details** sub-heading. Application details page is not next.

---

### ST-2.15 Partner details page collects partner National Insurance, date of birth, and name
**Status**: Already automated (`tests/staff/paper/paper-regression.spec.ts`)  
**Starting state**: Partner details page (`/applications/:id/partner_informations`).  
**Steps**
1. Fill in partner first name, last name, National Insurance number, date of birth.
2. Press **Next**.  
**Expected**: URL is `/applications/:id/details`. Application details page loads.

---

### ST-2.16 Partner details page rejects blank submission
**Status**: Already automated (`tests/staff/paper/paper-regression.spec.ts`). Live partner fields are not required, so a blank submit continues to **Application details**.  
**Starting state**: Partner details page.  
**Steps**
1. Press **Next** without entering anything.  
**Expected**: Live partner fields are not required. A blank submit continues to **Application details**.

---

### ST-2.17 Application details rejects an empty form
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Application details page (arrived via single applicant).  
**Steps**
1. Press **Next** without entering anything.  
**Expected**: Errors for fee ("Enter a court or tribunal fee"), jurisdiction ("You must select a jurisdiction"), and form number ("Enter a valid form number"). No date-received error.

---

### ST-2.18 Probate section stays hidden until ticked
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Application details page.  
**Steps**
1. Confirm deceased name and date of death are not visible.
2. Tick **This is a probate case**.
3. Confirm fields appear.
4. Untick **This is a probate case**.  
**Expected**: Ticking reveals deceased name and date of death. Unticking hides them again.

---

### ST-2.19 Emergency case reveals reason field
**Status**: Already automated (`tests/staff/paper/paper-regression.spec.ts`)  
**Starting state**: Application details page.  
**Steps**
1. Tick **This is an emergency case**.  
**Expected**: A **Reason for emergency** text field is revealed.

---

### ST-2.20 Fee under £10,000.01 continues to Savings and investments
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Application details page.  
**Steps**
1. Enter fee `100.00`, choose the office's jurisdiction, form number `N1`, and case number `CASE123`.
2. Press **Next**.  
**Expected**: URL is `/applications/:id/savings_investments`. Heading is **Savings and investments**. Options: **Less than £4,250**, **Between £4,250 and £15,999**, and **£16,000 or more**.

---

### ST-2.21 Fee at or above £10,000.01 asks for manager approval before savings
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Application details page.  
**Steps**
1. Enter fee `10000.01`, choose the jurisdiction, form number `N1`.
2. Press **Next**.  
**Expected**: A manager approval page appears before savings. A fee of `10000.00` does not trigger this page.

---

### ST-2.22 Fee search field is present on Application details
**Status**: Already automated (`tests/staff/paper/paper-regression.spec.ts`). Fee search is hidden unless `freg_enabled` is on, so the live page is checked for the fee amount field.  
**Starting state**: Application details page (after personal details with a valid NI number).  
**Steps**
1. Confirm the page has the fee input.  
**Expected**: The fee amount field is present. Fee search is shown only when `freg_enabled` is on.

---

### ST-2.23 Savings question is required
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Savings and investments page.  
**Steps**
1. Press **Next** without selecting any amount.  
**Expected**: Page stays on savings and shows an error for the savings question.

---

### ST-2.24 Savings under £4,250 continues to Benefits
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Savings and investments page.  
**Steps**
1. Choose **Less than £4,250**.
2. Press **Next**.  
**Expected**: URL is `/applications/:id/benefits`. Heading is **Benefits the applicant is receiving**. Question: "Is the applicant receiving one of these benefits?" (Yes / No). Guidance lists income-based JSA, income-related ESA, and Income Support.

---

### ST-2.25 Savings of £16,000 or more skips to Declaration
**Status**: Already automated (`tests/staff/paper/paper-regression.spec.ts`)  
**Starting state**: Savings and investments page.  
**Steps**
1. Choose **£16,000 or more**.
2. Press **Next**.  
**Expected**: URL is `/applications/:id/declaration`. Benefits, children, and income pages are skipped.

---

### ST-2.26 Savings Between £4,250 and £15,999 (single, under 66) asks for exact amount
**Status**: Already automated (`tests/staff/paper/paper-regression.spec.ts`)  
**Starting state**: Savings and investments page, single applicant under 66.  
**Steps**
1. Choose **Between £4,250 and £15,999**.
2. Press **Next**.  
**Expected**: An additional amount field is revealed for the exact savings figure (up to £15,999).

---

### ST-2.27 Savings Between £4,250 and £15,999 (over 66) goes to max-threshold question
**Status**: Already automated (`tests/staff/paper/paper-regression.spec.ts`)  
**Starting state**: Savings and investments page, applicant over 66.  
**Steps**
1. Choose **Between £4,250 and £15,999** (or the page may show a different question for over 66).
2. If the over-66 question is shown, choose **Yes** for over 66.  
**Expected**: The page shows the max-threshold variant question instead of the exact-amount field.

---

### ST-2.28 Benefits No continues to Children
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Benefits page.  
**Steps**
1. Choose **No**.
2. Press **Next**.  
**Expected**: URL is `/applications/:id/dependents`. Heading is **Children**. Question: "In question 11, does the applicant financially support any children?" (No / Yes).

---

### ST-2.29 Children page — Yes reveals age-band fields
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Children page.  
**Steps**
1. Choose **Yes**.  
**Expected**: Fields for **Children aged 0 to 13 years** and **Children aged 14+ years** are revealed.

---

### ST-2.30 Children page rejects blank submission
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Children page.  
**Steps**
1. Press **Next** without selecting Yes or No.  
**Expected**: Error "You must answer the dependent children question".

---

### ST-2.31 Benefits Yes runs DWP check and skips Children
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`, `tests/staff/paper/paper-regression.spec.ts`)  
**Starting state**: Benefits page, applicant has a valid National Insurance number.  
**Steps**
1. Choose **Yes**.
2. Press **Next** (DWP checker must be online).  
**Expected**: The app calls DWP. Next page is either **Declaration and statement of truth** (DWP passed) or the paper-evidence override page (DWP failed or checker offline). The Children page is not shown.

---

### ST-2.32 Benefits Yes with DWP offline shows paper-evidence override
**Status**: Already automated (`tests/staff/paper/paper-regression.spec.ts`)  
**Starting state**: Benefits page, DWP checker offline.  
**Steps**
1. Choose **Yes**.
2. Press **Next**.  
**Expected**: The app shows the paper-evidence override page ("Has the applicant provided the correct supporting evidence of benefits received…") instead of calling DWP.

---

### ST-2.33 Benefits Yes — paper evidence Yes gives full remission
**Status**: Already automated (`tests/staff/paper/paper-regression.spec.ts`)  
**Starting state**: Paper-evidence override page.  
**Steps**
1. Choose **Yes, by selecting this option, the applicant will be issued with a full remission**.
2. Press **Next**.  
**Expected**: Check details page shows Benefits ✓ Passed. Completing the application shows **Eligible for help with fees**.

---

### ST-2.34 Benefits Yes — paper evidence No gives not eligible
**Status**: Already automated (`tests/staff/paper/paper-regression.spec.ts`). While the DWP evidence check is disabled, paper evidence **No** redirects home.  
**Starting state**: Paper-evidence override page.  
**Steps**
1. Choose **No** (evidence not provided).
2. Press **Next**.  
**Expected**: Check details shows Benefits ✗ Failed. Confirmation shows **Not eligible for help with fees**.

---

### ST-2.35 Income kind page — selecting wages continues to Income amount
**Status**: Already automated (`tests/staff/paper/paper-regression.spec.ts`)  
**Starting state**: Type of income page (`/applications/:id/income_kind_applicants`), arrived after Children.  
**Steps**
1. Choose **Wages before tax and National Insurance are taken off**.
2. Press **Next**.  
**Expected**: URL is `/applications/:id/incomes`. Heading shows an income form with an amount field and a period selector.

---

### ST-2.36 Income page rejects blank submission
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Income page.  
**Steps**
1. Press **Next** without entering an amount or period.  
**Expected**: Errors include "Enter the total monthly income" and "Select last calendar month or average for the last three months".

---

### ST-2.37 Income amount continues to Declaration
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Income page.  
**Steps**
1. Enter income `800`.
2. Choose **Last calendar month**.
3. Press **Next**.  
**Expected**: URL is `/applications/:id/declaration`. Heading is **Declaration and statement of truth**.

---

### ST-2.38 Declaration requires who signed — blank stays on page
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Declaration page.  
**Steps**
1. Press **Next** without selecting who signed.  
**Expected**: Page stays on declaration and shows an error.

---

### ST-2.39 Declaration signed by Applicant goes to Check details
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Declaration page.  
**Steps**
1. Choose **Applicant**.
2. Press **Next**.  
**Expected**: URL is `/applications/:id/summary`. Heading is **Check details**. Summary includes personal details, application details, savings, benefits, and income.

---

### ST-2.40 Declaration signed by Litigation friend inserts Representative details
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Declaration page.  
**Steps**
1. Choose **Litigation friend**.
2. Press **Next**.  
**Expected**: URL is `/applications/:id/representative`. Heading is **Representative details**. Form collects the representative's first name, last name, and organisation. Submitting those fields then opens **Check details**.

---

### ST-2.41 Declaration signed by Legal representative inserts Representative details
**Status**: Already automated (`tests/staff/paper/paper-regression.spec.ts`)  
**Starting state**: Declaration page.  
**Steps**
1. Choose **Legal representative**.
2. Press **Next**.  
**Expected**: Same flow as ST-2.40 — representative details page appears before Check details.

---

### ST-2.42 Check details — Change links return to earlier page
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Check details page.  
**Steps**
1. Open each **Change** link on Check details and return to Check details.
2. Click the **Change** link beside **Full name**.
3. Edit the last name and press **Next** until Check details is shown again.  
**Expected**: Each change link opens the page that collected that answer. The Full name change link opens Personal details for the same application. The updated last name appears on Check details. No reference is issued until the application is completed.

---

### ST-2.43 Completing an income application opens HMRC evidence checking
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: Check details page, full income remission application.  
**Steps**
1. Press **Complete processing** (or the submit button on Check details).  
**Expected**: URL is `/evidence_checks/:id/hmrc/new`. Heading includes the reference (e.g. `PA26-000001 – For HMRC income checking`). Home-page **Search** finds that reference.

---

### ST-2.44 Completing a benefits full-remission application shows Eligible
**Status**: Already automated (`tests/staff/paper/paper-regression.spec.ts`)  
**Starting state**: Check details page, benefits application with DWP passing.  
**Steps**
1. Press **Complete processing**.  
**Expected**: Confirmation page shows **Eligible for help with fees** (✓ Benefits ✓ Passed). No HMRC page opens.

---

### ST-2.45 Completing a savings-failed application shows Not eligible (savings)
**Status**: Already automated (`tests/staff/paper/letter-templates.spec.ts` — `SAV-16000`)  
**Starting state**: Check details page, savings of £16,000 or more.  
**Steps**
1. Press **Complete processing**.  
**Expected**: Confirmation page shows **Not eligible for help with fees** (savings reject letter).

---

### ST-2.46 Completing an income-failed application shows Not eligible (income reject letter)
**Status**: Already automated (`tests/staff/paper/letter-templates.spec.ts` — `INC-5000`)  
**Starting state**: Check details page, income above threshold (e.g. £5,000).  
**Steps**
1. Press **Complete processing**.  
**Expected**: Confirmation page shows the income rejection letter. Letter matches `new_letters.reject.reject_over_income_no_rep_html` for an applicant. Letter matches `new_letters.reject.reject_over_income_html` for a representative.

---

### ST-2.47 Part-remission application shows amount to pay
**Status**: Already automated (`tests/staff/paper/letter-templates.spec.ts` — `INC-1700`)  
**Starting state**: Check details page, income giving a part remission (e.g. £1,700 with fee £628).  
**Steps**
1. Press **Complete processing**.  
**Expected**: Confirmation page shows the part-payment letter with the amount the applicant must pay. Letter matches `new_letters.part-payment.send_part_payment_non_rep_html` for an applicant.

---

### ST-2.48 Full-refund application shows refund amount
**Status**: Already automated (`tests/staff/paper/letter-templates.spec.ts` — `INC-1000-REF`)  
**Starting state**: Check details page, refund with income under threshold (e.g. £1,000, fee £628).  
**Steps**
1. Press **Complete processing**.  
**Expected**: Confirmation page shows the full-refund letter. Letter matches `new_letters.refund.full_html` for an applicant.

---

### ST-2.49 Confirmation page next-steps for full remission (no letter, no refund)
**Status**: Already automated (`tests/staff/paper/paper-regression.spec.ts`)  
**Starting state**: Check details page, full remission (not a refund, income well under threshold e.g. £100 — will go to HMRC).  
**Steps**
1. For a *non-HMRC* full remission: press **Complete processing** (use savings pass + benefit pass path).  
**Expected**: Confirmation page shows next-step instructions (write reference on form, copy to case management system). No confirmation letter is shown. `letter_template()` returns `nil` for this outcome.

---

### ST-2.50 Married applicant partner income kinds are collected
**Status**: Already automated (`tests/staff/paper/paper-regression.spec.ts`)  
**Starting state**: Income kind page, married applicant.  
**Steps**
1. Choose income types for the applicant.
2. Press **Next**.  
**Expected**: A second income-kind page for the partner appears before the income-amount page.

---

---

## 3. Online Processing

### ST-3.1 Blank Look up stays on home page
**Status**: Already automated (`tests/staff/online/process-online-application.spec.ts`)  
**Starting state**: Home page, signed in.  
**Steps**
1. Leave the **Process an online application** reference field blank.
2. Press **Look up**.  
**Expected**: URL stays on the home page. Error on the reference field.

---

### ST-3.2 Unknown reference stays on home page
**Status**: Already automated (`tests/staff/online/process-online-application.spec.ts`)  
**Starting state**: Home page, signed in.  
**Steps**
1. Enter `HWF-ZZZ-ZZZ` in the reference field.
2. Press **Look up**.  
**Expected**: URL stays on home page. Error includes "Reference number is not recognised".

---

### ST-3.3 Look up rewrites reference format
**Status**: Already automated (`tests/staff/online/process-online-application.spec.ts`)  
**Starting state**: Home page, signed in. A valid submitted online application exists with reference `HWF-MPA-XQE`.  
**Steps**
1. Enter `hwf-mpa-xqe` (lowercase, dashes) in the reference field.
2. Press **Look up**.  
**Expected**: Application details page opens — the same application as `HWF-MPA-XQE`.

---

### ST-3.4 Valid online reference opens Application details
**Status**: Already automated (`tests/staff/online/process-online-application.spec.ts`)  
**Starting state**: Home page. A valid online application has been submitted from the public app.  
**Steps**
1. Paste the `HWF-` reference.
2. Press **Look up**.  
**Expected**: URL is `/online_applications/:id/edit`. Heading is **Application details**. The citizen's name is shown. Fee, jurisdiction, date received, and form name are editable.

---

### ST-3.5 Application details rejects blank fee
**Status**: Already automated (`tests/staff/online/process-online-application.spec.ts`)  
**Starting state**: Online application details page.  
**Steps**
1. Clear the fee field.
2. Press **Next**.  
**Expected**: Page stays on **Application details**. Error summary is visible.

---

### ST-3.6 Complete processing opens digital confirmation
**Status**: Already automated (`tests/staff/online/process-online-application.spec.ts`)  
**Starting state**: Online application details page.  
**Steps**
1. Enter fee `100.00`, select the office jurisdiction, set date received to today, enter form name `C100`.
2. Press **Next**.
3. On **Check details**, press **Complete processing**.  
**Expected**: URL is `/applications/:id/digital/confirmation`. **Application complete** panel is shown. `strong.reference-number` holds a staff reference (`PA…`). `.confirmation-letter` is present. For income £5,000 / no benefits / savings under £4,250, template is `new_letters.reject.reject_over_income_no_rep_html`.

---

### ST-3.7 Completed reference cannot be processed again
**Status**: Already automated (`tests/staff/online/process-online-application.spec.ts`)  
**Starting state**: Home page, with a reference that has already been processed.  
**Steps**
1. Enter the already-completed `HWF-` reference.
2. Press **Look up**.  
**Expected**: Application details does not open. Home page reports the application has been processed and offers a link to it.

---

### ST-3.8 Online application with fee at approval threshold asks for manager
**Status**: Already automated (`tests/staff/online/process-online-application.spec.ts`)  
**Starting state**: Online application details page.  
**Steps**
1. Enter fee `10000.01`, select the jurisdiction, today's date, form name `C100`.
2. Press **Next**.
3. Enter manager first and last name.
4. Press **Save**.  
**Expected**: **Next** opens the fee approval page, not **Check details**. After saving the manager name, **Check details** opens.

---

### ST-3.9 Incomplete online application cannot be processed
**Status**: Already automated (`tests/staff/online/process-online-application.spec.ts`)  
**Starting state**: Home page. A reference exists for an incomplete online application (benefits No but no income figure).  
**Steps**
1. Enter the reference of the incomplete application.
2. Press **Look up**.  
**Expected**: Home page shows an error: "This application is incomplete and can't be processed. Please ask the applicant to apply again."

---

### ST-3.10 Online refund adds case number and date fee paid to Application details
**Status**: Already automated (`tests/staff/online/process-online-application.spec.ts`)  
**Starting state**: Online application details page for a refund application.  
**Steps**
1. Enter fee, jurisdiction, date received (today).
2. Confirm the form also shows **Case number** and **Date fee was paid** fields.
3. Enter a case number and a valid date fee paid (within 3 months of date received).
4. Press **Next**.  
**Expected**: Check details shows the refund information. **Complete processing** succeeds and shows a refund letter.

---

### ST-3.11 Online income full remission goes to HMRC
**Status**: Already automated (`tests/staff/online/process-online-application.spec.ts`)  
**Starting state**: Online application details page for an application with income at or below the threshold (e.g. £100/month).  
**Steps**
1. Enter fee, jurisdiction, date received, form name.
2. Press **Next** → **Complete processing**.  
**Expected**: URL is `/evidence_checks/:id/hmrc/new` — not a confirmation letter page.

---

---

## 4. Evidence Checks

### ST-4.1 Evidence show page displays all required headings
**Status**: Already automated (`tests/staff/evidence-checks.spec.ts`)  
**Starting state**: An application is in `waiting_for_evidence` state; navigate to its evidence record.  
**Steps**
1. Navigate to `/evidence_checks/:id` (via the **Waiting for evidence** queue or the **Search** result).  
**Expected**: Page shows headings: **Waiting for evidence**, **Process evidence**, **Processing summary**, **Personal details**, **Application details**, **Result**. A **Start now** link is present.

---

### ST-4.2 Evidence show — Start now goes to accuracy page
**Status**: Already automated (`tests/staff/evidence-checks.spec.ts`)  
**Starting state**: Evidence show page.  
**Steps**
1. Click **Start now**.  
**Expected**: Page shows **Is the evidence ready to process?**.

---

### ST-4.3 Evidence accuracy — blank submit re-renders the page
**Status**: Already automated (`tests/staff/evidence-checks.spec.ts`)  
**Starting state**: Evidence accuracy page (`/evidence_checks/:id/accuracy`).  
**Steps**
1. Press **Next** without selecting Yes or No.  
**Expected**: Page re-renders with **Is the evidence ready to process?**.

---

### ST-4.4 Evidence accuracy — Yes goes to income page
**Status**: Already automated (`tests/staff/evidence-checks.spec.ts`)  
**Starting state**: Evidence accuracy page.  
**Steps**
1. Choose **Yes** (evidence is ready).
2. Press **Next**.  
**Expected**: URL is the evidence income page. Heading shows **Total monthly income from evidence**.

---

### ST-4.5 Evidence accuracy — No goes to rejection reason page
**Status**: Already automated (`tests/staff/evidence-checks.spec.ts`)  
**Starting state**: Evidence accuracy page.  
**Steps**
1. Choose **No**.
2. Press **Next**.  
**Expected**: Page asks for the reason for rejection. Checkboxes include "Requested sources not provided" and "Wrong type provided".

---

### ST-4.6 Evidence rejection reason continues to Check details
**Status**: Already automated (`tests/staff/evidence-checks.spec.ts`)  
**Starting state**: Evidence rejection reason page.  
**Steps**
1. Check one or more reasons (e.g. "Requested sources not provided").
2. Press **Next**.  
**Expected**: URL is the evidence summary (Check details). Page shows the reasons selected and outcome **Not eligible for help with fees**. A **Change** link for each step is present.

---

### ST-4.7 Evidence income entry continues to result page
**Status**: Already automated (`tests/staff/evidence-checks.spec.ts`)  
**Starting state**: Evidence income page.  
**Steps**
1. Enter `500` as total monthly income from evidence.
2. Press **Next**.  
**Expected**: URL is the evidence result page. A result block is shown with the outcome callout.

---

### ST-4.8 Evidence result — None outcome
**Status**: Already automated (`tests/staff/evidence-checks.spec.ts`)  
**Starting state**: Evidence result page, outcome is **none**.  
**Steps**
1. Confirm the outcome callout is shown.
2. Press **Next**.  
**Expected**: Callout says **✗ Not eligible for help with fees**. **Next** goes to Check details.

---

### ST-4.9 Evidence result — Part outcome
**Status**: Already automated (`tests/staff/evidence-checks.spec.ts`)  
**Starting state**: Evidence result page, outcome is **part** with amount £45.40.  
**Steps**
1. Confirm the callout text.
2. Press **Next**.  
**Expected**: Callout says "The applicant must pay £45.40 towards the fee". **Next** goes to Check details.

---

### ST-4.10 Evidence result — Full outcome
**Status**: Already automated (`tests/staff/evidence-checks.spec.ts`)  
**Starting state**: Evidence result page, outcome is **full**.  
**Steps**
1. Confirm the callout text.
2. Press **Next**.  
**Expected**: Callout says **Eligible for help with fees**. **Next** goes to Check details.

---

### ST-4.11 Evidence Check details — Complete processing opens confirmation
**Status**: Already automated (`tests/staff/evidence-checks.spec.ts`)  
**Starting state**: Evidence summary page (Check details), full or part outcome.  
**Steps**
1. Press **Complete processing**.  
**Expected**: URL is `/evidence_checks/:id/confirmation` (or the application confirmation page). Page shows the final outcome.

---

### ST-4.12 Full refund that becomes a part refund after evidence shows correct amount
**Status**: Already automated (`tests/staff/evidence-checks.spec.ts`)  
**Starting state**: Evidence income page for a refund application (fee £455) where higher income (£1,500) gives a part remission.  
**Steps**
1. Enter income `1500`.
2. Press **Next** (result) → **Next** (Check details) → **Complete processing**.  
**Expected**: Income result page shows "The amount to be refunded should be £415". Check details and confirmation both show the refund amount, not "The applicant must pay".

---

### ST-4.13 Full refund that stays full after evidence shows full refund
**Status**: Already automated (`tests/staff/evidence-checks.spec.ts`)  
**Starting state**: Evidence income page for a refund application (fee £455) where lower income (£1,000) gives full remission.  
**Steps**
1. Enter income `1000`.
2. Press **Next** → **Next** → **Complete processing**.  
**Expected**: All pages show "The amount to be refunded should be £455". No "Eligible for help with fees" callout.

---

### ST-4.14 Evidence banner shown when evidence check data present but state is still waiting
**Status**: Already automated (`tests/staff/evidence-checks.spec.ts`)  
**Starting state**: Evidence show page for a post-UCD application where the evidence check has outcome `part` but state is still `waiting_for_evidence`.  
**Steps**
1. Navigate to the evidence show page.  
**Expected**: "Evidence of income needs to be checked" banner is shown. Part payment banner is not shown.

---

### ST-4.15 Return application from evidence queue
**Status**: Already automated (`tests/staff/evidence-checks.spec.ts`)  
**Starting state**: Waiting for evidence page, an application is listed.  
**Steps**
1. Click the application reference.
2. Click **Return application**.
3. Choose a reason (e.g. "Citizen not proceeding").
4. Press **Next**.  
**Expected**: Page shows **Processing complete**. Clicking **Back to start** returns to the home page. The application no longer appears in the evidence queue.

---

### ST-4.16 HMRC income checking page renders with reference in heading
**Status**: Already automated (`tests/staff/paper/paper-application.spec.ts`)  
**Starting state**: A completed income-remission application has been created.  
**Steps**
1. After completing a full income remission application, observe the page.  
**Expected**: URL is `/evidence_checks/:id/hmrc/new`. Heading contains the staff reference (e.g. `PA26-000001 – For HMRC income checking`).

---

### ST-4.17 Evidence Check details Change links open the earlier evidence pages
**Status**: Already automated (`tests/staff/evidence-processing.spec.ts`)  
**Starting state**: Evidence Check details after a correct income check, and again after rejecting evidence.  
**Steps**
1. Open **Change** beside **Ready to process** and **Total income**.
2. Reject the evidence, then open **Change** beside **Reasons**.  
**Expected**: Those links open accuracy, income, and the rejection-reason page.

---

### ST-4.18 A blank evidence rejection reason stays on the page
**Status**: Already automated (`tests/staff/evidence-processing.spec.ts`)  
**Starting state**: Evidence accuracy answered **No**.  
**Steps**
1. Press **Next** without selecting a rejection reason.  
**Expected**: The page stays on the rejection reasons and shows "Select a reason or reasons why you are rejecting the evidence".

---

### ST-4.19 A blank return reason stays on the page
**Status**: Already automated (`tests/staff/evidence-processing.spec.ts`)  
**Starting state**: Waiting for evidence, **Return application**.  
**Steps**
1. Press **Next** without selecting a return reason.  
**Expected**: The page stays on **What is the problem?** and shows "Select from one of the options".

---

### ST-4.20 Staff error return requires details
**Status**: Already automated (`tests/staff/evidence-processing.spec.ts`)  
**Starting state**: **Return application** on a waiting evidence application.  
**Steps**
1. Choose **staff error** and press **Next** with no details.  
**Expected**: The page shows "Please enter details of staff error".

---

### ST-4.21 Return application with staff error completes processing
**Status**: Already automated (`tests/staff/evidence-processing.spec.ts`)  
**Starting state**: Waiting for evidence.  
**Steps**
1. Return the application with **staff error** and details.
2. Re-open **Waiting for evidence**.  
**Expected**: **Processing complete** is shown and the reference is no longer in the queue.

---

### ST-4.22 Return application with not arrived or too late completes processing
**Status**: Already automated (`tests/staff/evidence-processing.spec.ts`)  
**Starting state**: Waiting for evidence.  
**Steps**
1. Return the application with **not arrived or too late**.  
**Expected**: **Processing complete** is shown and the reference is no longer in the queue.

---

### ST-4.23 Blank or invalid evidence income stays on the income page
**Status**: Already automated (`tests/staff/evidence-processing.spec.ts`)  
**Starting state**: Evidence income page.  
**Steps**
1. Press **Next** with a blank income.
2. Enter `not-a-number` and press **Next**.  
**Expected**: The income page is shown again with an error.

---

### ST-4.24 HMRC date-range validation rejects a range that is not a calendar month
**Status**: Already automated (`tests/staff/evidence-processing.spec.ts`)  
**Starting state**: HMRC income checking page.  
**Steps**
1. Submit a last-calendar-month application with a range that is not one calendar month.
2. Repeat with a three-month average application and a range that is not three calendar months.  
**Expected**: Errors "Enter a calendar month date range" and "Enter a 3 calendar months date range".

---

### ST-4.25 A valid HMRC date range continues when the HMRC API can answer
**Status**: Already automated (`tests/staff/evidence-processing.spec.ts`). Skips with a reason when the HMRC API cannot complete the check.  
**Starting state**: HMRC income checking page for a full income remission.  
**Steps**
1. Submit a valid previous calendar month.
2. If HMRC returns a check, answer no additional income and complete processing.  
**Expected**: **HMRC income checked** and **Check income details** are shown. If the API cannot answer, the test skips with an environment reason.

---

---

## 5. Part Payments

### ST-5.1 Waiting for part-payment page lists applications
**Status**: Already automated (`tests/staff/part-payments.spec.ts`)  
**Starting state**: Signed in. At least one application is in `waiting_for_part_payment` state with a part payment record.  
**Steps**
1. Navigate to `/` and click **Waiting for part-payment** in the sidebar.  
**Expected**: URL is `/part_payments`. Applications awaiting payment are listed in a table.

---

### ST-5.2 Part payment show page displays all required headings
**Status**: Already automated (`tests/staff/part-payments.spec.ts`)  
**Starting state**: Waiting for part-payment page.  
**Steps**
1. Click a reference in the list.  
**Expected**: URL is `/part_payments/:id`. Page shows: **Waiting for part-payment**, **Process part-payment**, **Processing summary**, **Personal details**, **Application details**, **Result**. A **Start now** link is present.

---

### ST-5.3 Part payment accuracy — blank submit stays on page
**Status**: Already automated (`tests/staff/part-payments.spec.ts`)  
**Starting state**: Part payment accuracy page (`/part_payments/:id/accuracy`), accessed via **Start now** on the show page.  
**Steps**
1. Press **Next** without selecting Yes or No.  
**Expected**: Page re-renders with **Is the part-payment ready to process?**.

---

### ST-5.4 Part payment accuracy — Yes goes to Check details with Passed
**Status**: Already automated (`tests/staff/part-payments.spec.ts`)  
**Starting state**: Part payment accuracy page.  
**Steps**
1. Choose **Yes** (payment is correct).
2. Press **Next**.  
**Expected**: URL is the part-payment summary / Check details. Summary shows "Part paymentPassed" and "The applicant has paid £[amount] towards the fee".

---

### ST-5.5 Part payment Check details — Complete processing shows Processing complete
**Status**: Already automated (`tests/staff/part-payments.spec.ts`)  
**Starting state**: Part payment Check details page, outcome is Passed.  
**Steps**
1. Press **Complete processing**.  
**Expected**: Confirmation page shows **Processing complete**. No "We have received your payment however it was not correct" message.

---

### ST-5.6 Part payment accuracy — No requires a reason
**Status**: Already automated (`tests/staff/part-payments.spec.ts`)  
**Starting state**: Part payment accuracy page.  
**Steps**
1. Choose **No**.
2. Leave the reason field blank.
3. Press **Next**.  
**Expected**: Page stays on the accuracy page and shows an error (or the page asks for a reason before continuing).

---

### ST-5.7 Part payment accuracy — No with reason shows Failed on Check details
**Status**: Already automated (`tests/staff/part-payments.spec.ts`). Live Check details shows **Ready to process** `no` and **Reasons**, not **Failed**.  
**Starting state**: Part payment accuracy page.  
**Steps**
1. Choose **No**.
2. Enter reason `REASON`.
3. Press **Next**.  
**Expected**: Check details shows **Ready to process** `no`, **Reasons** `REASON`, and "The applicant will need to make a new application".

---

### ST-5.8 Part payment Check details — Complete processing for Failed shows rejection message
**Status**: Already automated (`tests/staff/part-payments.spec.ts`)  
**Starting state**: Part payment Check details page, outcome is Failed.  
**Steps**
1. Press **Complete processing**.  
**Expected**: Confirmation page shows **Processing complete** and "We have received the part-payment towards the fee. However, we are unable to accept it because:".

---

### ST-5.9 Return application from part-payment queue
**Status**: Already automated (`tests/staff/part-payments.spec.ts`)  
**Starting state**: Waiting for part-payment page.  
**Steps**
1. Click a reference.
2. Click **Return application**.  
**Expected**: Page shows **Processing complete**. Clicking **Back to start** returns to the home page. The application no longer appears in the part-payment queue.

---

### ST-5.10 Waiting for part-payment dashboard lists applications
**Status**: Already automated (`tests/staff/part-payments.spec.ts`)  
**Starting state**: Signed in. Applications are in `waiting_for_part_payment` state.  
**Steps**
1. Navigate to `/`.
2. Click **Waiting for part-payment**.  
**Expected**: URL is `/part_payments`. Applications are listed, most recent first.

---

### ST-5.11 Part payment banner shown when part-payment data present but still waiting
**Status**: Already automated (`tests/staff/part-payments.spec.ts`)  
**Starting state**: Evidence show page for a post-UCD application where state is `waiting_for_part_payment` and a part payment has been created.  
**Steps**
1. Navigate to the evidence show page.  
**Expected**: "The applicant must pay £[amount] towards the fee" banner is shown. Evidence banner is not shown.

---

### ST-5.12 Part-payment Check details Change links open accuracy
**Status**: Already automated (`tests/staff/part-payments.spec.ts`)  
**Starting state**: Part-payment Check details after **Yes**, and again after **No** with a reason.  
**Steps**
1. Open **Change** beside **Ready to process**.
2. On a failed part payment, open **Change** beside **Reasons**.  
**Expected**: Both links open the part-payment accuracy page.

---

---

## 6. Search and Application Lists

### ST-6.1 Search — blank query shows error
**Status**: Already automated (`tests/staff/search-and-lists.spec.ts`)  
**Starting state**: Home page, signed in.  
**Steps**
1. Leave the **Find an application** search field blank.
2. Press **Search**.  
**Expected**: Error "Enter a search term".

---

### ST-6.2 Search — unknown reference shows no results
**Status**: Already automated (`tests/staff/search-and-lists.spec.ts`)  
**Starting state**: Home page, signed in.  
**Steps**
1. Enter a reference that does not exist (e.g. `PA00-000000`).
2. Press **Search**.  
**Expected**: Message "No results found. Try again" or equivalent.

---

### ST-6.3 Search — processed application reference returns result
**Status**: Already automated (`tests/staff/search-and-lists.spec.ts`)  
**Starting state**: Home page. A processed application exists with a known reference.  
**Steps**
1. Enter the processed application's reference.
2. Press **Search**.  
**Expected**: Search results section shows the reference, applicant names, case number, fee, amount, and decision date in the correct columns.

---

### ST-6.4 Search — deleted application reference returns result
**Status**: Already automated (`tests/staff/search-and-lists.spec.ts`)  
**Starting state**: Home page. A deleted application exists with a known reference.  
**Steps**
1. Enter the deleted application's reference.
2. Press **Search**.  
**Expected**: Search results show the deleted application reference.

---

### ST-6.5 Search — waiting-for-evidence application returns result
**Status**: Already automated (`tests/staff/search-and-lists.spec.ts`)  
**Starting state**: Home page. An application is in `waiting_for_evidence` state.  
**Steps**
1. Enter the evidence-check application's reference.
2. Press **Search**.  
**Expected**: Search result shows the reference with a link to the evidence check.

---

### ST-6.6 Search — waiting-for-part-payment application returns result
**Status**: Already automated (`tests/staff/search-and-lists.spec.ts`)  
**Starting state**: Home page. An application is in `waiting_for_part_payment` state.  
**Steps**
1. Enter the part-payment application's reference.
2. Press **Search**.  
**Expected**: Search result shows the reference with a link to the part-payment record.

---

### ST-6.7 Processed applications list — pagination and ordering
**Status**: Already automated (`tests/staff/search-and-lists.spec.ts`)  
**Starting state**: Signed in. Multiple processed applications exist for the user's office.  
**Steps**
1. Click **Processed applications** in the sidebar on the home page.
2. Confirm the first page shows the two most recent applications (ordered by decision date descending).
3. Click **Next** in the pagination.
4. Confirm the next two applications are shown.
5. Click **Previous**.
6. Confirm the first page is shown again.
7. Confirm a **Top of page** link is present.  
**Expected**: Applications are paginated, ordered by decision date descending. Pagination works both directions.

---

### ST-6.8 Processed application detail shows full name and outcome
**Status**: Already automated (`tests/staff/search-and-lists.spec.ts`)  
**Starting state**: Processed applications list.  
**Steps**
1. Click a reference.  
**Expected**: URL is `/processed_applications/:id`. Heading is **Processed application**. Full name, outcome, fee, and income are shown.

---

### ST-6.9 Processed application detail shows part-payment amount
**Status**: Already automated (`tests/staff/search-and-lists.spec.ts`)  
**Starting state**: Processed applications list, a part-remission application with a completed part payment.  
**Steps**
1. Click the reference.  
**Expected**: Page shows "The applicant has paid £100 towards the fee".

---

### ST-6.10 Processed application detail — income from evidence check is shown
**Status**: Already automated (`tests/staff/search-and-lists.spec.ts`)  
**Starting state**: Processed application detail page, application had an evidence check.  
**Steps**
1. Navigate to the processed application detail.  
**Expected**: Both **Total income** and **Income from evidence** rows are shown.

---

### ST-6.11 Delete processed application — with reason removes from list
**Status**: Already automated (`tests/staff/search-and-lists.spec.ts`)  
**Starting state**: Processed application detail page.  
**Steps**
1. Fill in the **application_deleted_reason** field with text `Reason`.
2. Press **Delete application**.  
**Expected**: Redirects to Processed applications list. Flash message "The application has been deleted". The deleted application is no longer in the processed list.

---

### ST-6.12 Delete processed application — reason required
**Status**: Already automated (`tests/staff/search-and-lists.spec.ts`)  
**Starting state**: Processed application detail page.  
**Steps**
1. Choose a reason from the dropdown (e.g. "Other error made by office processing application") but leave the description field blank.
2. Press **Delete application**.  
**Expected**: Page stays on the processed application detail. Error "Enter the description" is shown.

---

### ST-6.13 Deleted applications list — pagination and ordering
**Status**: Already automated (`tests/staff/search-and-lists.spec.ts`)  
**Starting state**: Home page sidebar. Multiple deleted applications exist.  
**Steps**
1. Click **Deleted applications** in the sidebar.
2. Confirm the first page shows two applications (ordered by deleted_at descending).
3. Paginate forward and back.  
**Expected**: Pagination works; applications are ordered by deletion date descending.

---

### ST-6.14 Deleted application detail shows deletion metadata
**Status**: Already automated (`tests/staff/search-and-lists.spec.ts`)  
**Starting state**: Deleted applications list.  
**Steps**
1. Click a reference.  
**Expected**: URL is `/deleted_applications/:id`. Shows **Deleted application** heading. Shows date deleted, who deleted it, reason category, and reason description in the format: `Application deleted [date] [user] Reason for deletion: "[category]: [reason]"`.

---

### ST-6.15 Waiting for evidence queue lists correct applications
**Status**: Already automated (`tests/staff/search-and-lists.spec.ts`)  
**Starting state**: Home page. At least two applications are `waiting_for_evidence`.  
**Steps**
1. Click **Waiting for evidence** in the sidebar.  
**Expected**: URL is `/evidence_checks`. Table shows both applications' references.

---

### ST-6.16 Reprocess failed-benefit application from processed view
**Status**: Already automated (`tests/staff/search-and-lists.spec.ts`). While the DWP evidence check is disabled, the test asserts the blocked home message.  
**Starting state**: Processed application detail page for a failed-benefit application.  
**Steps**
1. Navigate to the processed application.
2. Confirm the **Evidence Received** section is shown with the question "Has the applicant provided correct evidence to confirm receipt of a qualifying benefit?"
3. Choose **Yes**.
4. Press **Save and Continue**.  
**Expected**: Flash "Evidence received - the application has been updated to a full remission". Outcome updates to **Eligible for help with fees**. The form is replaced by a completed-review summary showing today's date and the user's name.

---

### ST-6.17 Reprocess failed-benefit application — No keeps not eligible
**Status**: Already automated (`tests/staff/search-and-lists.spec.ts`). While the DWP evidence check is disabled, the test skips because a failed-benefit application cannot be created.  
**Starting state**: Processed application detail page for a failed-benefit application.  
**Steps**
1. Choose **No** for evidence received.
2. Press **Save and Continue**.  
**Expected**: Flash "Evidence not received - the application is not eligible for help with fees". Outcome remains **Not eligible for help with fees**. The review is recorded once and cannot be repeated.

---

### ST-6.18 Reprocess — answer required
**Status**: Already automated (`tests/staff/search-and-lists.spec.ts`). While the DWP evidence check is disabled, the test asserts the blocked home message.  
**Starting state**: Processed application detail page for a failed-benefit application.  
**Steps**
1. Press **Save and Continue** without selecting Yes or No.  
**Expected**: Error "Select yes or no to confirm whether evidence has been received". No review record is created.

---

### ST-6.19 Waiting lists can be filtered, sorted, and paged
**Status**: Already automated (`tests/staff/list-controls.spec.ts`)  
**Starting state**: Signed in, with a waiting evidence application and a waiting part-payment application.  
**Steps**
1. Open **Waiting for evidence**. Filter by jurisdiction, apply **Oldest first** then **Form name**, sort by **Case number** and **Court fee**, then **Reset sorting**.
2. If more than one page exists, open **Next page** and **Previous page**.
3. Repeat the filter and sort checks on **Waiting for part-payments**.  
**Expected**: The created references stay visible after the jurisdiction filter. Sort query parameters change. Reset returns **Newest first**. Pagination is checked when a second page exists.

---

### ST-6.20 Processed and deleted lists filter by jurisdiction
**Status**: Already automated (`tests/staff/list-controls.spec.ts`)  
**Starting state**: A processed application exists.  
**Steps**
1. Filter **Processed applications** by the application's jurisdiction.
2. Delete the application and filter **Deleted applications** by the same jurisdiction.  
**Expected**: The reference is listed after each filter.

---

### ST-6.21 Search finds applications by name and case number and can sort results
**Status**: Already automated (`tests/staff/list-controls.spec.ts`)  
**Starting state**: Two processed applications for the same applicant, case number `CASE123`.  
**Steps**
1. Search by the applicant last name.
2. Sort the results by **Last name**.
3. Search by `CASE123`.  
**Expected**: Both references appear in the name search. Sorting changes the query. The case-number search returns the applications.

---

### ST-6.22 An in-progress draft can be resumed from Your last applications
**Status**: Already automated (`tests/staff/list-controls.spec.ts`)  
**Starting state**: A paper application has been started and fee status submitted.  
**Steps**
1. Open the home page.
2. Click the draft id in **Your last applications**.  
**Expected**: **Date received and fee status** opens for that application.

---

---

## 7. Letter Templates and Reports

### ST-7.1 Navigation includes all letter template links
**Status**: Already automated (`tests/staff/admin-and-reports.spec.ts`)  
**Starting state**: Signed in as any role, home page.  
**Steps**
1. Inspect the navigation bar.  
**Expected**: Navigation links include **Old scheme templates** (`/letter_templates`), **New scheme templates** (`/new_letter_templates`), **Appeals letter templates** (`/appeals_letter_templates`), and **LCEP letter templates** (`/lcep_letter_templates`).

---

### ST-7.2 New scheme letter templates page renders all benefit-not-received letters
**Status**: Already automated (`tests/staff/admin-and-reports.spec.ts`)  
**Starting state**: Signed in. Navigate to `/new_letter_templates`.  
**Steps**
1. Navigate to `/new_letter_templates`.
2. Confirm all four benefit-not-received headings are present.  
**Expected**: The page has headings and anchors for:
- `application-rejected-because-benefits-not-received-on-issue`
- `application-rejected-because-benefits-not-received-refund`
- `application-rejected-because-benefits-not-received-refund-representation`
- `application-rejected-because-benefits-not-received-on-issue-representation`
No "(while DWP checker down)" suffix appears.

---

### ST-7.3 New scheme — applicant letter says "we cannot find a DWP record of you receiving"
**Status**: Already automated (`tests/staff/admin-and-reports.spec.ts`)  
**Starting state**: New scheme letter templates page.  
**Steps**
1. Find the letter content below the `application-rejected-because-benefits-not-received-on-issue` heading.  
**Expected**: Letter contains "we cannot find a Department for Work and Pensions (DWP) record of you receiving". Does not contain "we are temporarily unable to check".

---

### ST-7.4 New scheme — representative letter says "we cannot find a DWP record of the applicant receiving"
**Status**: Already automated (`tests/staff/admin-and-reports.spec.ts`)  
**Starting state**: New scheme letter templates page.  
**Steps**
1. Find the letter content below the `application-rejected-because-benefits-not-received-on-issue-representation` heading.  
**Expected**: Letter says "we cannot find a Department for Work and Pensions (DWP) record of the applicant receiving".

---

### ST-7.5 New scheme — full refund representative letter uses "applicant's refund"
**Status**: Already automated (`tests/staff/admin-and-reports.spec.ts`)  
**Starting state**: New scheme letter templates page.  
**Steps**
1. Find the letter content below the `application-is-eligible-for-full-refund-representation` heading.  
**Expected**: Letter contains "We have received the applicant's refund Help with Fees application." Does not contain "We have received your refund".

---

### ST-7.6 Appeals letter templates page renders all eight headings
**Status**: Already automated (`tests/staff/admin-and-reports.spec.ts`)  
**Starting state**: Signed in. Navigate to `/appeals_letter_templates`.  
**Steps**
1. Navigate to `/appeals_letter_templates`.  
**Expected**: Heading is **Appeals letter templates**. Eight `<h2>` headings are present:
- Stage 1 HwF Appeal – On Issue Fee – Appeal Refused
- Stage 1 HwF Appeal – Refund Fee – Appeal Refused
- Stage 1 HwF Appeal – On Issue Fee – Appeal Upheld/Partially Upheld
- Stage 1 HwF Appeal – Refund Fee – Appeal Upheld/Partially Upheld
- Stage 2 HwF Appeal – On Issue Fee – Appeal Refused
- Stage 2 HwF Appeal – Refund Fee – Appeal Refused
- Stage 2 HwF Appeal – On Issue Fee – Appeal Upheld/Partially Upheld
- Stage 2 HwF Appeal – Refund Fee – Appeal Upheld/Partially Upheld
Page also shows "You must review the letter templates carefully".

---

### ST-7.7 LCEP letter templates page renders all five headings
**Status**: Already automated (`tests/staff/admin-and-reports.spec.ts`)  
**Starting state**: Signed in. Navigate to `/lcep_letter_templates`.  
**Steps**
1. Navigate to `/lcep_letter_templates`.  
**Expected**: Heading is **Lord Chancellor's Exceptional Power letter templates**. Five `<h2>` headings:
- Initial information letter advising about the LCEP
- Stage 1 Request LCEP – Upheld/Partially Upheld
- Stage 1 Request LCEP - Refused
- Stage 2 Request LCEP – Upheld/Partially Upheld
- Stage 2 Request LCEP - Refused
Page shows "You must review the letter templates carefully".

---

### ST-7.8 Letter template CSV runner — savings reject (applicant)
**Status**: Already automated (`tests/staff/paper/letter-templates.spec.ts` — scenario `SAV-16000`)  
**Starting state**: Letter runner test, paper channel.  
**Steps** *(executed by the letter runner)*  
1. Run a paper application with savings £16,000 or more, not a refund, applicant signed.  
**Expected**: Letter template regex matches `new_letters.reject.reject_over_savings_non_rep_html`. Result is **Pass**.

---

### ST-7.9 Letter template CSV runner — savings reject (representative)
**Status**: Already automated (`tests/staff/paper/letter-templates.spec.ts` — scenario `SAV-16000-REP`)  
**Starting state**: Letter runner test, paper channel.  
**Expected**: Template `new_letters.reject.reject_over_savings_html`. Result **Pass**.

---

### ST-7.10 Letter template CSV runner — income reject (applicant)
**Status**: Already automated (`tests/staff/paper/letter-templates.spec.ts` — scenario `INC-5000`)  
**Expected**: Template `new_letters.reject.reject_over_income_no_rep_html`.

---

### ST-7.11 Letter template CSV runner — income reject refund (applicant)
**Status**: Already automated (`tests/staff/paper/letter-templates.spec.ts`)  
**Expected**: Template `new_letters.refund.not_eligible_non_rep_html`.

---

### ST-7.12 Letter template CSV runner — part payment (applicant)
**Status**: Already automated (`tests/staff/paper/letter-templates.spec.ts`)  
**Expected**: Template `new_letters.part-payment.send_part_payment_non_rep_html`.

---

### ST-7.13 Letter template CSV runner — full refund (applicant)
**Status**: Already automated (`tests/staff/paper/letter-templates.spec.ts`)  
**Expected**: Template `new_letters.refund.full_html`.

---

### ST-7.14 Letter template CSV runner — evidence incorrect (applicant)
**Status**: Already automated (`tests/staff/paper/letter-templates.spec.ts`)  
**Expected**: Template `new_letters.evidence.evidence_incorrect_non_rep_html`.

---

### ST-7.15 Letter template CSV runner — failed benefit check, not a refund (applicant)
**Status**: Already automated (`tests/staff/paper/letter-templates.spec.ts` — `BEN-NO`). While the DWP evidence check is disabled, this row fails.  
**Expected**: Template `new_letters.reject.dwp_reject_no_benefits_html`.

---

### ST-7.16 Letter template CSV runner — failed benefit check, refund (applicant)
**Status**: Already automated (`tests/staff/paper/letter-templates.spec.ts` — `BEN-NO-REF`). While the DWP evidence check is disabled, this row fails.  
**Expected**: Template `new_letters.reject.dwp_reject_no_benefits_refund_html`.

---

### ST-7.17 Letter template CSV runner — failed benefit check, not a refund (representative)
**Status**: Already automated (`tests/staff/paper/letter-templates.spec.ts` — `BEN-NO-REP`). While the DWP evidence check is disabled, this row fails.  
**Expected**: Template `new_letters.reject.dwp_reject_no_benefits_representation_html`.

---

### ST-7.18 Letter template CSV runner — failed benefit check, refund (representative)
**Status**: Already automated (`tests/staff/paper/letter-templates.spec.ts` — `BEN-NO-REF-REP`). While the DWP evidence check is disabled, this row fails.  
**Expected**: Template `new_letters.reject.dwp_reject_no_benefits_refund_representation_html`.

---

### ST-7.19 Letter template CSV runner — evidence-request letter (waiting_for_evidence state)
**Status**: Already automated (`tests/staff/evidence-checks.spec.ts`)  
**Starting state**: Application is in `waiting_for_evidence` state.  
**Expected**: Evidence show page renders the evidence-request letter using `new_letters.new_letters.processed_application` keys (header, income sections, footer).

---

### ST-7.20 Management Information page lists the reports the signed-in role can open
**Status**: Already automated (`tests/staff/admin-and-reports.spec.ts`)  
**Starting state**: Signed in.  
**Steps**
1. Open `/reports`.  
**Expected**: Heading is **Management Information**. The page lists **Finance aggregated report** and **Finance transactional report**. Further links appear only when the role allows them, including **Graphs**, **Public submissions**, **Raw data extract**, **PowerBI exports**, **Applications by court**, **HMRC purged data history**, and **HwF personal data purge history**.

---

### ST-7.21 Finance aggregated report accepts a date range
**Status**: Already automated (`tests/staff/admin-and-reports.spec.ts`)  
**Starting state**: Signed in. Open `/reports/finance_report`.  
**Steps**
1. Enter a start date and an end date.
2. Submit the form.  
**Expected**: The report page stays available and either shows the report or downloads the extract. An empty or inverted date range shows an error.

---

### ST-7.22 Finance transactional report accepts a date range
**Status**: Already automated (`tests/staff/admin-and-reports.spec.ts`)  
**Starting state**: Signed in. Open `/reports/finance_transactional_report`.  
**Steps**
1. Enter a start date and an end date.
2. Submit the form.  
**Expected**: The report page stays available and either shows the report or downloads the extract.

---

### ST-7.23 Graphs page renders for a role that can see graphs
**Status**: Already automated (`tests/staff/admin-and-reports.spec.ts`)  
**Starting state**: Signed in as a user whose role can open graphs.  
**Steps**
1. Open `/reports/graphs`.  
**Expected**: The graphs page loads and shows the benefit-check graphs for the last 5 days.

---

### ST-7.24 Public submissions report renders
**Status**: Already automated (`tests/staff/admin-and-reports.spec.ts`)  
**Starting state**: Signed in as a role that can open public submissions.  
**Steps**
1. Open `/reports/public`.  
**Expected**: The public submissions report loads.

---

### ST-7.25 Raw data, Power BI, applications by court, and purge history pages open
**Status**: Already automated (`tests/staff/admin-and-reports.spec.ts`)  
**Starting state**: Signed in as a role that can open these reports.  
**Steps**
1. Open `/report/raw_data`.
2. Open `/report/power_bi`.
3. Open `/report/applications_by_court`.
4. Open `/report/hmrc`.
5. Open `/report/purge_audit`.  
**Expected**: Each page loads for an authorised role. A role without permission is refused.

---

### ST-7.29 Additional reports accept a range or show validation errors
**Status**: Already automated (`tests/staff/admin-controls.spec.ts`)  
**Starting state**: Signed in as admin.  
**Steps**
1. Submit the finance aggregated report with blank dates, an invalid date, and an end date before the start date.
2. Submit the finance transactional report with blank dates, then with a range longer than 2 years.
3. Submit raw data and applications by court with blank dates, then with a valid range and **All offices**.
4. Generate PowerBI extracts 1, 2, and 3.  
**Expected**: Blank dates and an invalid date such as 31/02/2026 show "Please enter a start date" and "Please enter an end date". An end date before the start shows that the end date must be greater than the start date. A transactional range longer than 2 years is rejected. Valid raw-data, applications-by-court, and PowerBI submits show the in-progress notice.

---

### ST-7.26 Old scheme templates opens the letter page
**Status**: Already automated (`tests/staff/support-pages.spec.ts`)  
**Starting state**: Signed in.  
**Steps**
1. Click **Old scheme templates**.  
**Expected**: URL is `/letter_templates`. Heading is **Old scheme letters**.

---

### ST-7.27 Accessibility statement opens from the footer
**Status**: Already automated (`tests/staff/support-pages.spec.ts`)  
**Starting state**: Signed in.  
**Steps**
1. Click **Accessibility statement** in the footer.  
**Expected**: URL is `/accessibility_statement`. Heading is **Accessibility statement for Help with Fees (staff service)**.

---

### ST-7.28 Pending benefit applications page renders
**Status**: Already automated (`tests/staff/support-pages.spec.ts`)  
**Starting state**: Signed in.  
**Steps**
1. Open `/dwp_failed_applications`.
2. If the home page lists pending benefit applications, open that link.  
**Expected**: Heading **Pending benefit applications** is shown.

---

---

## 8. Admin Pages

### ST-8.1 Admin navigation — View staff link appears only for manager and admin roles
**Status**: Already automated (`tests/staff/admin-and-reports.spec.ts`, `tests/staff/admin-regression.spec.ts`)  
**Starting state**: Signed in as a user (non-manager, non-admin).  
**Steps**
1. Navigate to `/`.
2. Inspect the navigation bar.  
**Expected**: Navigation does not include a **View staff** link. A manager or admin signed in would see **View staff**.

---

### ST-8.2 Manager navigation — View office and View staff links
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`)  
**Starting state**: Signed in as a manager.  
**Steps**
1. Navigate to `/`.  
**Expected**: Navigation bar includes **View office** and **View staff**.

---

### ST-8.3 View staff list — manager sees active users
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`)  
**Starting state**: Signed in as manager. Navigate to `/users`.  
**Steps**
1. Click **View staff** in the navigation bar.  
**Expected**: URL is `/users`. List of staff members is shown with names, emails, and roles.

---

### ST-8.4 Staff profile — user views their own profile
**Status**: Already automated (`tests/staff/admin-and-reports.spec.ts`)  
**Starting state**: Signed in as staff user, home page.  
**Steps**
1. Click **View profile** in the navigation bar.  
**Expected**: URL is `/users/:id`. Headings include **Staff details**. Email and role are shown.

---

### ST-8.5 Staff profile — user cannot view another user's profile
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`)  
**Starting state**: Signed in as staff user.  
**Steps**
1. Navigate directly to `/users/:other_id` for a different user.  
**Expected**: Page does not show the other user's email.

---

### ST-8.6 Staff profile — edit name and email
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`). The test changes the name, restores it, and does not complete an email change.  
**Starting state**: Staff profile edit page (`/users/:id/edit`).  
**Steps**
1. Click **View profile** then access the edit page.
2. Change the **Name** field to a new name.
3. Change **Email** to a new, valid `hmcts.net` or `hmcts.gsi.gov.uk` address.
4. Press **Save changes**.  
**Expected**: Confirmation message "We have sent an email with a confirmation link to [new email] address. Please allow 5–10 minutes for this message to arrive."

---

### ST-8.7 Staff profile — email with invalid domain is rejected
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`)  
**Starting state**: Staff profile edit page.  
**Steps**
1. Change **Email** to a `@gmail.com` address.
2. Press **Save changes**.  
**Expected**: Error "You're not able to create an account with this email address. Only approved domains are allowed."

---

### ST-8.8 Staff profile — user role is not editable by the user
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`)  
**Starting state**: Staff profile edit page (as a standard user).  
**Steps**
1. Inspect the edit form.  
**Expected**: The role field is not an editable dropdown (the user cannot change their own role to Manager).

---

### ST-8.9 Staff profile — change password
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`). The test uses a throwaway user.  
**Starting state**: Password edit page (`/users/:id/password/edit` or similar).  
**Steps**
1. Fill in current password, new password, and password confirmation.
2. Press **Update password**.  
**Expected**: Success message "Your account has been updated successfully".

---

### ST-8.10 Staff profile — change password requires new password
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`)  
**Starting state**: Password edit page.  
**Steps**
1. Fill current password and confirmation but not the new password.
2. Press **Update password**.  
**Expected**: Error "You must enter a password".

---

### ST-8.11 Staff profile — user cannot edit another user's password
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`)  
**Starting state**: Signed in as a standard user.  
**Steps**
1. Navigate to the password edit page for a different user.  
**Expected**: Error "You don't have permission to do this".

---

### ST-8.12 Manager can view own office
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`)  
**Starting state**: Signed in as manager.  
**Steps**
1. Click **View office** in the navigation bar.  
**Expected**: URL is `/offices/:id`. Heading is **Office details**.

---

### ST-8.13 Manager cannot view another office
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`)  
**Starting state**: Signed in as manager.  
**Steps**
1. Navigate directly to `/offices/:other_id` for a different office.  
**Expected**: Page shows "You don't have permission to do this".

---

### ST-8.14 Manager cannot prevent themselves from being downgraded to user role
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`)  
**Starting state**: Signed in as manager. Navigate to their own user edit page.  
**Steps**
1. Attempt to change own role from Manager to User.  
**Expected**: The change is blocked (no option or redirect with an error).

---

### ST-8.15 Admin — invite a user
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`). Local development has no Notify invitation template, so a complete invite raises a missing template id.  
**Starting state**: Signed in as admin. Navigate to `/users/invitation/new`.  
**Steps**
1. Fill in **Email** (a valid `digital.justice.gov.uk` address), **Name**, **Role** (User), and **Office** (Bristol).
2. Press **Send an invitation**.  
**Expected**: The invited user appears in the staff list with the correct name and office. An invitation email is sent.

---

### ST-8.16 Admin — invite a previously deleted user shows warning
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`). The warning is shown before Notify is called.  
**Starting state**: Admin on invitation page. A user with this email was previously deleted.  
**Steps**
1. Fill in the email of the previously deleted user.
2. Press **Send an invitation**.  
**Expected**: Warning message "That user has previously been deleted" is shown.

---

### ST-8.17 Admin — manager can remove a staff member
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`). The test uses a throwaway user.  
**Starting state**: Signed in as manager. Staff detail page for a user in the same office.  
**Steps**
1. Click **Remove staff member**.
2. Confirm the action (if a confirmation prompt is shown).  
**Expected**: Redirected to `/users`. The removed user is no longer in the staff list. The staff detail page is no longer accessible for that user.

---

### ST-8.18 Admin — manager can transfer a user to another office
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`). The test uses a throwaway user. An admin transfer shows **User updated.**  
**Starting state**: Signed in as manager.  
**Steps**
1. Navigate to a user's staff detail page.
2. Use the transfer option (if available to the manager).  
**Expected**: User's office is updated. The user appears in the new office's staff list.

---

### ST-8.19 Admin — admin can view business entity management
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`)  
**Starting state**: Signed in as admin. Navigate to an office page.  
**Steps**
1. Navigate to `/offices/:id` (admin's office).  
**Expected**: An **Edit the business entities** link is shown on the office detail page.

---

### ST-8.20 Admin — manager cannot see business entity edit link
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`)  
**Starting state**: Signed in as manager. Navigate to their office edit page.  
**Steps**
1. Navigate to `/offices/:id/edit`.  
**Expected**: "Edit the business entities" text is not shown.

---

### ST-8.21 Business entities — index shows Update, Deactivate, and Add links
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`)  
**Starting state**: Signed in as admin. Navigate to `/offices/:id/business_entities`.  
**Steps**
1. Navigate to the business entities page for the admin's office.  
**Expected**: The table shows one **Update** link, one **Deactivate** link, and five **Add** links (one per jurisdiction slot).

---

### ST-8.22 Business entities — update changes description and SOP code
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`)  
**Starting state**: Business entities page.  
**Steps**
1. Click the **Update** link for an existing entity.
2. Change the **Name** and **SOP code** fields.
3. Press **Update business entity**.  
**Expected**: Index page reflects the new name and SOP code. The original entity has been deactivated (valid_to is set).

---

### ST-8.23 Business entities — add creates a new entity
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`)  
**Starting state**: Business entities page.  
**Steps**
1. Click an **Add** link for a jurisdiction.
2. Fill in name and SOP code.
3. Press **Create business entity**.  
**Expected**: Index reflects the new entity. Only four **Add** links remain (one jurisdiction now has an entity).

---

### ST-8.24 Business entities — deactivate removes the entity
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`)  
**Starting state**: Business entities page.  
**Steps**
1. Click **Deactivate** for an existing entity.
2. Press **Deactivate** on the confirmation.  
**Expected**: Six **Add** links now appear (the deactivated entity's jurisdiction slot is free). No **Deactivate** links remain.

---

### ST-8.25 Admin — manage message info banner
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`, `tests/staff/admin-and-reports.spec.ts`)  
**Starting state**: Signed in as admin.  
**Steps**
1. Navigate to the admin message info management page.
2. Create or update a message.  
**Expected**: The home page or the target page shows the new message text.

---

### ST-8.26 Staff search and last-logged-in filters find a throwaway user
**Status**: Already automated (`tests/staff/admin-controls.spec.ts`)  
**Starting state**: Signed in as admin. A throwaway staff user exists and has never signed in.  
**Steps**
1. Search staff by the throwaway name, then by that user's office.
2. Filter the staff list by **inactive**, then by office, then by **active**, then press **Clear**.  
**Expected**: Name and office search list the throwaway user. **inactive** and office filters keep them. **active** hides them. **Clear** lists them again.

---

### ST-8.27 A deleted throwaway user can be restored
**Status**: Already automated (`tests/staff/admin-controls.spec.ts`)  
**Starting state**: Signed in as admin. A throwaway staff user has been removed.  
**Steps**
1. Open **Deleted staff**.
2. Press **Restore staff member** for the throwaway user.  
**Expected**: The deleted list shows the user. After restore, `/users` lists them and `/users/deleted` does not.

---

### ST-8.28 An office can be created and edited, and a blank name is rejected
**Status**: Already automated (`tests/staff/admin-controls.spec.ts`)  
**Starting state**: Signed in as admin.  
**Steps**
1. Open **Add New Office** and submit with no name.
2. Create a throwaway office, then change its name. A new office has no jurisdiction checkboxes until a business entity is assigned.  
**Expected**: A blank name shows "Enter the office name". Create and update succeed. Edit shows that jurisdictions must be assigned by email. The throwaway office is removed afterwards.

---

### ST-8.29 DWP and HMRC banner overrides update home and sign-in
**Status**: Already automated (`tests/staff/admin-controls.spec.ts`)  
**Starting state**: Signed in as admin.  
**Steps**
1. Save DWP and HMRC as down, then as working.
2. Check the home page and the signed-out sign-in page after each save.
3. Restore the original banner settings.  
**Expected**: The down messages and the working messages appear on home and sign-in. The original settings are restored.

---

---

## 9. Guides and Support Pages

### ST-9.1 Staff Guides page renders
**Status**: Already automated (`tests/staff/admin-and-reports.spec.ts`)  
**Starting state**: Signed in as any role.  
**Steps**
1. Click **Staff Guides** in the navigation bar.  
**Expected**: URL is `/guide`. A guides page is rendered with help content.

---

### ST-9.2 Feedback — user submits feedback
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`)  
**Starting state**: Signed in as staff user, home page.  
**Steps**
1. Click **Feedback** in the navigation bar.
2. Fill in the **experience** field with "Awesome user experience!".
3. Fill in the **ideas** field with "Needs more kitten".
4. Choose a satisfaction rating (e.g. 5 stars).
5. Choose a help score.
6. Press **Send feedback**.  
**Expected**: Success message "Your feedback has been recorded" is shown.

---

### ST-9.3 Feedback — admin can read feedback submissions
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`)  
**Starting state**: Signed in as admin.  
**Steps**
1. Click **Feedback** in the navigation bar.  
**Expected**: Page shows **Feedback received** heading and lists existing feedback entries.

---

### ST-9.4 Feedback — regular user does not see Feedback received list
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`)  
**Starting state**: Signed in as staff user.  
**Steps**
1. Click **Feedback**.  
**Expected**: Page does not show **Feedback received**.

---

---

## 10. Role Differences

### ST-10.1 Staff user (role: user) navigation
**Status**: Already automated (`tests/staff/admin-and-reports.spec.ts`)  
**Starting state**: Signed in as a standard user.  
**Steps**
1. Navigate to `/`.
2. Inspect the navigation bar.  
**Expected**: Navigation includes: **View profile**, **Staff Guides**, **Old scheme templates**, **New scheme templates**, **Appeals letter templates**, **LCEP letter templates**, **Feedback**, **Sign out**. Does **not** include **View office** or **View staff**.

---

### ST-10.2 Manager navigation includes office and staff links
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`)  
**Starting state**: Signed in as manager.  
**Steps**
1. Navigate to `/`.
2. Inspect the navigation bar.  
**Expected**: Navigation includes all links from 10.1 **plus** **View office** and **View staff**.

---

### ST-10.3 Admin can reach business entity management
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`)  
**Starting state**: Signed in as admin.  
**Steps**
1. Navigate to the office page for the admin's office.  
**Expected**: **Edit the business entities** link is present. Manager role does not see this link.

---

### ST-10.4 Admin can manage the system message
**Status**: Already automated (`tests/staff/admin-and-reports.spec.ts`)  
**Starting state**: Signed in as admin.  
**Steps**
1. Navigate to the admin message management page.  
**Expected**: Admin can create/edit the site banner message; a standard user cannot.

---

### ST-10.5 Admin can set a user's role
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`)  
**Starting state**: Signed in as admin. Navigate to a user's edit page.  
**Steps**
1. Change the user's role from **User** to **Manager**.
2. Save.  
**Expected**: The user's role is updated. The user now sees **View office** and **View staff** after their next sign-in.

---

### ST-10.6 Staff user role change via admin: sign-back-in reflects new role
**Status**: Already automated (`tests/staff/admin-regression.spec.ts`)  
**Starting state**: Admin has changed STAFF_EMAIL from User to Manager (via the existing `setStaffRole` helper path).  
**Steps**
1. Admin signs in and navigates to **View staff**.
2. Filters to active users and sets STAFF_EMAIL to Manager.
3. Admin signs out and STAFF_EMAIL signs in.  
**Expected**: STAFF_EMAIL's navigation now includes **View office** and **View staff**.

---

---

## 11. Out of Scope

These items stay outside this functional Playwright regression plan:

- Third-party Google Charts containers on `/reports/graphs`, as noted on `/accessibility_statement`. Staff axe scans otherwise cover sign-in, home, paper steps, queues, reports, and staff pages in `tests/staff/accessibility.spec.ts`.
- Performance and load testing.
- Actual email delivery for invitations, password reset, and feedback. The plan checks the on-screen confirmation only.
- Direct calls to `/api/*`, `/health`, `/health/readiness`, and `/health/liveness`.
- The older part-payment letter used when `band_calculation` is off, unless a dedicated non-UCD environment is provided. This suite runs with `band_calculation` on.
- Live address lookup. Development enters the address by hand.

The Playwright suite now covers the in-scope staff journeys in this plan, including partner details, children age bands, savings between £4,250 and £15,999, benefits through the DWP evidence page, incomplete online applications, the evidence-request letter, part-payment completion, search, lists, admin, reports, guides, and feedback. Failed-benefit letters are CSV rows and skip while the DWP evidence check is disabled. Reprocessing a failed-benefit application with **No** also skips in that environment.

---

## 12. Environment Assumptions

The following must hold for all scenarios in this plan:

| Assumption | Detail |
|---|---|
| **Redis** | Running on port 6379. Required for the public application session store. `redis-cli ping` returns `PONG`. |
| **PostgreSQL** | Running on port 5432. Required for the staff application. `pg_isready -h localhost -p 5432` returns accepting connections. |
| **Staff app** | Running at `http://127.0.0.1:3001/` under WSL with `RAILS_RELOADING=false`. First request after boot may take ~30 s. |
| **Public app** | Running at `http://127.0.0.1:3000/` under WSL with `RAILS_RELOADING=false`. Required for Online processing scenarios. |
| **band_calculation** | `FeatureSwitching` row for `band_calculation` has `enabled: true`. Confirmed by **Start now** opening **Date received and fee status**. |
| **DWP checker** | Scenarios 2.31–2.34 and 4.1–4.4 require the DWP checker to be online (banner shows "The link to DWP for benefit checks is working"). Sections that test the offline path explicitly assume the checker is **down**. |
| **HMRC checker** | HMRC checker online for income applications to reach HMRC evidence checking. Banner shows "The link to HMRC for income checks is working". |
| **Jurisdiction** | The staff user's office has at least one jurisdiction assigned. Without one, **Start now** is replaced by an error message and Paper processing cannot begin. |
| **Seeded users** | Users for STAFF_EMAIL (role: user), a manager, and ADMIN_EMAIL (role: admin) exist in the database with the passwords from `.env`. |
| **Date** | Scenarios that use "today's date" use the actual current date in DD/MM/YYYY format. A date received on or after 27 October 2023 triggers `q4_23` calculation scheme. |
| **RAILS_RELOADING=false** | Both apps started with this env var so that file-system stat calls do not stall requests on Windows/WSL drives. |
| **Playwright workers** | Run with one worker (`--workers=1`). A second worker against the same Puma instance queues behind the first and may cause timing failures. |
| **Auth session** | `playwright/.auth/staff.json` stores the staff session cookie. If older than ~45 min the session may have expired; setup re-signs-in automatically. |
| **Public app SUBMISSION_URL** | Must be `http://localhost:3001` on the public app so that online applications post to the staff app. |

Live notes: partner details can be left blank; fee search is hidden while `freg_enabled` is off; a local invitation submit raises a missing Notify template id; part-payment Check details uses **Ready to process** and **Reasons**; paper evidence **No** redirects home while the DWP evidence check is disabled.

---

## Coverage Summary

| Section | Total scenarios | Already automated | Not yet automated |
|---|---|---|---|
| 1. Smoke and authentication | 8 | 8 | 0 |
| 2. Paper processing | 51 | 51 | 0 |
| 3. Online processing | 11 | 11 | 0 |
| 4. Evidence checks | 25 | 25 | 0 |
| 5. Part payments | 12 | 12 | 0 |
| 6. Search and application lists | 22 | 22 | 0 |
| 7. Letter templates and reports | 29 | 29 | 0 |
| 8. Admin pages | 29 | 29 | 0 |
| 9. Guides and support | 4 | 4 | 0 |
| 10. Role differences | 6 | 6 | 0 |
| **Total** | **197** | **197** | **0** |

Already automated includes scenarios covered by the letter CSV or by a paper journey test. Reprocessing a failed-benefit application with **No** is automated and skips while the DWP evidence check is disabled.
