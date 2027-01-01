# Process an online application

Planned on 18 December 2026 from the staff application at `http://127.0.0.1:3001/` and from a citizen application created on `http://127.0.0.1:3000/`. Page objects for the screens after **Look up** belong in `pages/staff/online/`. The home page stays in `pages/staff/`. Tests belong in `tests/staff/online/`.

The citizen journey that produces the reference is `specs/public/online-application.md`.

## What staff do

The citizen has already answered savings, benefits, income, and identity. Staff do not re-enter those. **Look up** posts to `POST /home/online_search` and opens **Application details** (`/online_applications/:id/edit`) when the reference belongs to an online application that has not been processed.

**Application details** asks for the fee, the jurisdiction, the date received, and the form name. A refund also asks for the case number and the date the fee was paid. **Next** then goes to **Check details** (`/online_applications/:id`) when the fee is under the approval threshold and the benefits evidence page is not required. **Complete processing** builds the staff application and opens **Application complete** at `/applications/:id/digital/confirmation`.

The confirmation page uses the same letter templates as a paper application. The URL type is `digital`. The letter body is the `.confirmation-letter` already compared by the paper letter scenarios.

**Look up** rewrites the reference before searching. `HWFMPAXQE`, `hwf-mpa-xqe`, and `HWF-MPA-XQE` are the same reference. The hint on the home page is `HWF-MPA-XQE`.

## Journey for a submitted applicant

Use the reference from PUBJ-03 (applicant, savings under £4,250, no benefits, income £5,000, not a refund, **Online service**).

1. Staff home — **Process an online application** — paste the reference — **Look up**
2. Application details — fee `100.00`, the office jurisdiction, date received today, form name `C100` when the citizen had no form number — **Next**
3. Check details — the citizen's name, savings, and income are shown — **Complete processing**
4. Application complete — reference in `strong.reference-number`, letter in `.confirmation-letter`

Date received today avoids the delivery-manager discretion question. A fee of `100.00` stays under the approval threshold, matching the paper letter scenarios.

Branches from that spine:

- A blank reference, or a reference staff cannot find, stays on the home page with an error on the **Process an online application** reference field.
- An online application with benefits **No** and no income figure stays on the home page: "This application is incomplete and can’t be processed. Please ask the applicant to apply again."
- A fee at or above the approval threshold opens manager approval before **Check details**. Saving the manager's name returns to **Check details**.
- Savings **£16,000 or more**, or benefits **No**, skips the staff benefits page and goes from **Application details** to **Check details**.
- Benefits **Yes** can open `/online_applications/:id/benefits` for a DWP check before **Check details**. Leave that until the savings and income letters are in place.
- Income at or below the £1,170 threshold is a full remission. **Complete processing** then opens HMRC evidence checking, as the paper income of £100 already does, rather than a confirmation letter.
- **Look up** of a reference that has already been completed stays on the home page and links to the processed application. It does not open **Application details** again.
- A refund from PUBJ-06 needs a case number and the date the fee was paid on **Application details**. Use the same date the citizen entered, which must be within 3 months of the date received.
- Online discretion is asked when the date received is more than 3 months after the citizen submitted. A newly submitted application does not show that question unless the submitted date is moved back. Choosing **No** returns to the home page. The online form has Yes/No radios only.

## Assumptions

- The tester is signed in as a staff user whose office has at least one jurisdiction.
- The public scenarios have produced a fresh reference for this run. Do not reuse a reference that has already been completed.
- DWP and HMRC checkers are online, matching the home page banners.
- `band_calculation` on the staff app is on.
- Pages take about 25 seconds to respond on this WSL dev server.
- Letter pass or fail uses the template regex match against the staff letter YAML.
- A failed letter row must not stop the later rows. That runner behaviour is already in place for paper.

## ONLINE-01. A blank Look up stays on the home page

**Steps**

1. Open `/` while signed in.
2. In **Process an online application**, leave Reference empty.
3. Press **Look up**.

**Expected**

- The URL stays on the home page.
- The reference field shows an error.

## ONLINE-02. An unknown reference stays on the home page

**Steps**

1. Open `/` while signed in.
2. In **Process an online application**, enter `HWF-ZZZ-ZZZ`.
3. Press **Look up**.

**Expected**

- The URL stays on the home page.
- The error includes "Reference number is not recognised".

## ONLINE-03. A public reference opens Application details

**Steps**

1. Create a reference with PUBJ-03.
2. On the staff home page, paste that reference into **Process an online application**.
3. Press **Look up**.

**Expected**

- The page is **Application details** at `/online_applications/:id/edit`.
- The citizen's name from the public application is shown.
- Fee, jurisdiction, and date received are editable.

## ONLINE-04. Application details rejects an empty fee

**Steps**

1. Open **Application details** as in ONLINE-03.
2. Clear the fee if one is shown.
3. Press **Next**.

**Expected**

- The page stays on **Application details**.
- An error summary is visible.

## ONLINE-05. Complete processing opens the digital confirmation

**Steps**

1. Open **Application details** as in ONLINE-03.
2. Enter fee `100.00`, choose the office jurisdiction, set date received to today, and enter form name `C100` if it is empty.
3. Press **Next**.
4. On **Check details**, press **Complete processing**.

**Expected**

- **Next** opens **Check details**, heading **Check details**.
- **Complete processing** opens `/applications/:id/digital/confirmation`.
- The panel says **Application complete**.
- `strong.reference-number` is a staff reference such as `PA26-000001`. That is not the citizen's `HWF-` reference.
- `.confirmation-letter` is present.
- For this income of £5,000, no benefits, and savings under £4,250, the template regex match returns `new_letters.reject.reject_over_income_no_rep_html`.

## ONLINE-06. A completed reference is not opened for processing again

**Steps**

1. Complete ONLINE-05.
2. Return to `/`.
3. **Look up** the same `HWF-` reference.

**Expected**

- **Application details** does not open.
- The home page reports that the application has been processed and offers a link to it.

## ONLINE-07. A fee at the approval threshold asks for a manager

**Steps**

1. Open **Application details** for a fresh PUBJ-03 reference.
2. Enter fee `10000.01`, the office jurisdiction, today's date received, and form name `C100`.
3. Press **Next**.
4. Enter a manager's first and last name and save.

**Expected**

- **Next** opens the fee approval page, not **Check details**.
- Saving the manager opens **Check details**.
- Do not press **Complete processing** unless the letter for a £10,000.01 fee is the subject of the scenario. The letter rows below use `100.00`.

## ONLINE-09. Refund Check details shows the fee paid date and Change link

**Steps**

1. Submit a public refund application and look it up.
2. Enter the fee, jurisdiction, date received, case number `CASE123`, and today's date the fee was paid.
3. Press **Next**, then open **Change** beside **Date fee paid**.

**Expected**

- **Check details** shows refund **Yes** and today's **Date fee paid**.
- **Change** opens **Application details**.

## ONLINE-10. An online emergency case shows the reason on Check details

**Steps**

1. Look up a standard public application.
2. Mark the case as an emergency, enter a reason, and press **Next**.
3. Open **Change** beside **Reason for emergency**.

**Expected**

- **Check details** shows the emergency reason.
- **Change** opens **Application details**.

## ONLINE-11. Online discretion Yes reaches Check details

**Steps**

1. Submit a public application, then move its submitted date four months back in the staff database.
2. Look it up and enter today's date received. Confirm the discretion radios appear.
3. Press **Next** without choosing discretion, then choose **Yes** and press **Next**.

**Expected**

- A blank discretion answer stays on **Application details** with "This application was received more than 3 months ago, are you sure you want to continue?".
- Choosing **Yes** opens **Check details**. Online discretion has Yes/No radios only.

## ONLINE-12. A blank online fee-approval submit stays on the page

**Steps**

1. Look up a public application and enter fee `10000.01`.
2. Press **Next** on the fee-approval page without a manager name.

**Expected**

- The page stays on fee approval.
- Errors ask for the manager's first name and last name.

## ONLINE-13. Married online Check details shows the partner

**Steps**

1. Submit a public married application and look it up.
2. Complete **Application details**.

**Expected**

- **Check details** shows status **Married or living with someone**, the partner name, and the partner income type.

## ONLINE-14. Online Check details shows children

**Steps**

1. Submit a public application with two children.
2. Complete **Application details**.

**Expected**

- **Check details** shows children **Yes** and the age-band counts.

## ONLINE-15. Online probate Check details shows the deceased

**Steps**

1. Submit a public probate application.
2. Complete **Application details**.

**Expected**

- **Check details** shows the deceased name and date of death.

## ONLINE-16. Legal representative online Check details shows the representative

**Steps**

1. Submit a public legal-representative application.
2. Complete **Application details**.

**Expected**

- **Check details** shows **Legal representative**, the representative name, and the organisation.

## ONLINE-08. Check details shows the entered answers and Change links

**Steps**

1. Open **Application details** as in ONLINE-03.
2. Enter fee `100.00`, choose the office jurisdiction, set date received to today, and enter form name `C100`.
3. Press **Next**.
4. On **Check details**, open each staff **Change** link and return to **Check details**.

**Expected**

- **Check details** shows the citizen's name, date of birth, National Insurance number, status, savings, benefits, children, and income, plus the fee, jurisdiction, date received, and form number just entered.
- **Change** beside **Date received**, **Fee**, **Jurisdiction**, and **Form number** opens **Application details**.

## Letter rows

Add these rows to `data/letter-scenarios.csv`. Channel is `Online`. The overview, representative, and expected template match the paper rows. The runner must take the public journey for `Online` and the existing **Start now** journey for `Paper`. Until that branch exists, do not add the rows: the current runner would start a paper application for them.

Each row is one public submission plus ONLINE-05. The fee on **Application details** is `100.00` and the date received is today. Representative rows use PUBJ-04 (the seeded Faker litigation friend) and expect the representative template. Applicant rows use PUBJ-03 and expect the non-representative template.

| Scenario ID | Channel | Overview | Representative | Public answers that differ from PUBJ-03 | Expected letter template |
| --- | --- | --- | --- | --- | --- |
| SAV-16000-ONL | Online | Savings £16,000 or more, not refund | Applicant | Savings **£16,000 or more** | `new_letters.reject.reject_over_savings_non_rep_html` |
| SAV-16000-REP-ONL | Online | Savings £16,000 or more, not refund | Representative | PUBJ-04, and savings **£16,000 or more** | `new_letters.reject.reject_over_savings_html` |
| INC-5000-ONL | Online | Income, none outcome (e.g. £5,000), not refund | Applicant | None | `new_letters.reject.reject_over_income_no_rep_html` |
| INC-5000-REP-ONL | Online | Income, none outcome (e.g. £5,000), not refund | Representative | PUBJ-04 | `new_letters.reject.reject_over_income_html` |
| INC-5000-REF-ONL | Online | Income, none outcome, refund | Applicant | PUBJ-06, and on **Application details** the case number `CASE123` and the date the fee was paid | `new_letters.refund.not_eligible_non_rep_html` |
| INC-5000-REF-REP-ONL | Online | Income, none outcome, refund | Representative | PUBJ-04, fee already paid, case number `CASE123`, date the fee was paid | `new_letters.refund.not_eligible_html` |

Record the citizen `HWF-` reference somewhere the result row can show it, as well as the staff application reference from the confirmation page. The existing **Application reference** column is the staff reference.

Income of £100 a month is a full remission and opens HMRC. It is not one of these rows. The paper suite already records that outcome.

## Order of work

1. Public page objects and one helper that runs PUBJ-03 and returns the `HWF-` reference.
2. Staff online page objects: **Look up** on the home page, **Application details**, **Check details**, and the digital confirmation.
3. ONLINE-03 and ONLINE-05, as one test, to prove the hand-off.
4. ONLINE-01, ONLINE-02, ONLINE-04, ONLINE-06, and ONLINE-07.
5. Teach the letter runner to branch on Channel, then add the six Online rows.

## Out of scope for this plan

- Benefits **Yes** and the DWP evidence page.
- Income of £100 and the HMRC page, beyond noting that it is not a confirmation letter.
- A Home Office number. Married, children, probate, and legal-representative **Check details** are ONLINE-13 to ONLINE-16.
- Re-testing the paper **Start now** journey.
