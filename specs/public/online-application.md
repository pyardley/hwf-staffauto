# Public application

Planned on 18 December 2026 from the public application at `http://127.0.0.1:3000/` and its question order in `config/settings.yml`. Page objects for this plan belong in `pages/public/`. Tests belong in `tests/public/`.

The citizen finishes here with a Help with Fees reference. Staff then complete that application on `http://127.0.0.1:3001/` with **Process an online application**. That half is in `specs/staff/online/process-online-application.md`.

The public app already has a Cucumber suite under `hwf-publicapp/features`. This plan does not repeat every field check. It covers the journeys this Playwright suite needs in order to submit an application and hand the reference to staff.

## Journey

**Start now** on the home page opens the checklist (**Important: read before you start**). **Continue** starts a session and opens **Refund** (`/applications/:app_id/questions/fee`). Each later question is a **Continue** submit. A failed validation re-renders the same question with an error summary.

An applicant who has not paid the fee, is applying for themselves, has a National Insurance number, is single, and will use an online court service follows this path:

1. Home — **Start now**
2. Checklist — **Continue**
3. Refund — **Have you already paid the court or tribunal fee?** — **No**
4. Form number — **I don’t have a form**
5. Are you applying on behalf of someone else? — **No**
6. Do you have a National Insurance number? — **Yes**, then the seeded Faker number
7. Your marital status — **Single**
8. Savings and investments — **Less than £4,250**
9. Benefits — **No**
10. Children — **No**
11. Income type — wages
12. How much income did you receive? — `5000`, **This is for the last calendar month**
13. Probate — **No**
14. Case, claim or notice to pay number — **No**
15. Date of birth — the seeded Faker date, which keeps the applicant under 66
16. Your details — title, first name, last name
17. Address — house, town, postcode
18. Email address
19. Will you be making your court or tribunal application on paper or using an online service? — **Online service**
20. Check your answers — accept the declaration as the applicant — **Submit application and continue**
21. Confirmation — heading **Your Help with Fees reference number is …**

Submission to the staff app happens on that last submit, before the confirmation page is shown. The reference is already stored for staff lookup when the heading appears. **Finish** on the confirmation page is the citizen confirming they will add the reference to their court application. Staff can look the reference up without that click.

Branches from that spine:

- **Yes** to applying on behalf opens **Are you a legal representative or litigation friend?**, then representative details, then **over 16**, then National Insurance. **No** skips the representative questions and the over-16 question.
- **Litigation friend** and **Legal representative** both collect a first and last name. Those names are what make the staff application represented.
- **No** National Insurance number opens the Home Office reference question. A Home Office number skips the benefits question.
- **Married or living with someone** inserts the partner National Insurance question, and later asks for the partner's date of birth and name.
- **Between £4,250 and £15,999** opens an extra savings page for the amount. **Less than £4,250** and **£16,000 or more** skip that page. **£16,000 or more** still continues through benefits and income; the savings failure is decided when staff complete the application.
- **Yes** to benefits skips the income questions and goes to probate.
- A refund (**Yes** to the fee already being paid) asks for the date the fee was paid. On **Your email address**, **Continue** goes to the summary and skips the paper-or-online question. The confirmation page is the refund version.
- A representative refund still reaches the paper-or-online question, because that skip only happens from the email question, and a representative jumps from the address question to the paper-or-online question.

## Assumptions

- `http://127.0.0.1:3000/` is running, and `http://127.0.0.1:3001/` is running.
- The public app's `SUBMISSION_URL` reaches the staff app, and both apps share the same submission token. The development setting is `SUBMISSION_URL=http://localhost:3001`. A failed post returns to the summary with "We couldn't process your application at this time."
- The public questions already follow the UCD order above, including savings under £4,250, children, income type, and last calendar month.
- Address lookup may be unavailable. Enter the address by hand.
- Each scenario starts from **Start now**, which creates a new `/applications/:app_id`. Do not reuse an earlier application.
- These tests use a browser with no staff sign-in cookie. `BASE_URL` stays the staff app. The public origin is a separate `PUBLIC_BASE_URL`.

## PUBJ-01. Start now opens the checklist, and Continue opens Refund

**Steps**

1. Open `/`.
2. Press **Start now**.
3. On **Important: read before you start**, press **Continue**.

**Expected**

- The checklist heading is visible before **Continue**.
- After **Continue** the page is **Refund**, question `fee`, and asks **Have you already paid the court or tribunal fee?**

## PUBJ-02. Refund rejects an empty submit

**Steps**

1. Open Refund, as in PUBJ-01.
2. Press **Continue** without choosing Yes or No.

**Expected**

- The page stays on Refund.
- An error summary is visible.

## PUBJ-03. An applicant using an online service receives a reference

**Steps**

1. Follow the journey above: fee not paid, no form number, not applying on behalf, the seeded Faker National Insurance number, single, savings **Less than £4,250**, benefits **No**, no children, wages, income `5000` for the last calendar month, probate **No**, no case number, the seeded Faker date of birth, name, address, and email, **Online service**.
2. On the summary, accept the declaration as the applicant and press **Submit application and continue**.

**Expected**

- The summary shows the savings, the income `£5,000`, and **Online service** before submit.
- The confirmation heading contains **Your Help with Fees reference number is** and a reference in the form `HWF-XXX-XXX`.
- The page says the reference must be added to the online court or tribunal application.
- The reference is the value the staff plan looks up. Keep it for that plan.

## PUBJ-04. A litigation friend receives a reference

**Steps**

1. Follow PUBJ-03, with these answers instead of "not applying on behalf":
   - **Are you applying on behalf of someone else?** — **Yes**
   - **Are you a legal representative or litigation friend?** — **Litigation friend**
   - Representative first name and last name from the seeded Faker litigation friend, with a Faker address
   - Over 16 — **Yes**
2. Continue from National Insurance as in PUBJ-03. The address step is followed by the paper-or-online question, not by the applicant email question. Choose **Online service**.
3. Accept the declaration as the representative and submit.

**Expected**

- The summary names the representative.
- The confirmation heading contains a `HWF-` reference.

## PUBJ-05. Savings of £16,000 or more still reaches confirmation

**Steps**

1. Follow PUBJ-03, and on savings choose **£16,000 or more**.

**Expected**

- There is no extra savings amount page.
- Benefits is the next question.
- Submit still ends on a confirmation heading with a `HWF-` reference.
- Staff decide the savings outcome later. This scenario only proves the citizen can submit.

## PUBJ-06. A refund skips the paper-or-online question

**Steps**

1. Follow PUBJ-03, and on Refund choose **Yes**.
2. Enter a date the fee was paid that is today, or otherwise inside the last 3 months.
3. Continue as the applicant through email.

**Expected**

- **Continue** on the email question opens the summary. The paper-or-online question is not shown.
- The confirmation page is the refund confirmation and contains a `HWF-` reference.

## PUBJ-07. Finish without the confirmation checkbox

**Steps**

1. Reach the confirmation page as in PUBJ-03.
2. Press **Finish** without ticking the confirmation checkbox.

**Expected**

- The page stays on the confirmation.
- The error tells the citizen they must confirm they will add the reference to the court or tribunal application.

## PUBJ-08. Summary without the declaration

**Steps**

1. Reach the summary as in PUBJ-03.
2. Press **Submit application and continue** without choosing who is signing.

**Expected**

- The page stays on the summary.
- The error asks who is completing the application.
- No reference is issued, so staff lookup of a guessed reference does not find this attempt.

## Out of scope for this plan

- Welsh, cookies, the technical-help form, and the employment tribunal branch.
- A married applicant, a partner, children, a Home Office number, probate details, and the savings amount page. The Cucumber features already cover those questions. Add a Playwright scenario only when a staff letter depends on it.
- A married applicant, partner income, or the extra savings-amount page for **Between £4,250 and £15,999**.
- Field-by-field validation of every question. PUBJ-02 is the pattern; copy it onto a question only when a staff journey is blocked by that validation.
