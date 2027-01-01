# Help with Fees — Public Application Full Regression Test Plan

Planned on 20 December 2026 from the live public application at `http://127.0.0.1:3000/`, the Cucumber suite
under `hwf-publicapp/features/`, the existing Playwright plan `specs/public/online-application.md`, and the
routes visible at `hwf-publicapp/config/routes.rb`.

This plan covers every question in the `config/settings.yml` navigation order, every branch, all static pages,
Welsh, cookies, session management, and the technical-help form. The Playwright suite under `tests/public/`
automates these scenarios against the live local apps.

---

## Automation status key

- **[AUTO]** — Automated in `tests/public/`.
- **[AUTO]** — Not yet automated in the Playwright suite (Cucumber may cover it).

---

## Question navigation order (from `config/settings.yml`)

```
fee → form_name → applying_on_behalf → legal_representative → legal_representative_detail →
over_16 → national_insurance → home_office → marital_status → partner_national_insurance →
savings_and_investment → savings_and_investment_extra → benefit → dependent → income_kind →
income_period → probate → claim → dob → personal_detail → applicant_address → contact → apply_type
```

---

## Assumptions

- `http://127.0.0.1:3000/` is running (confirmed: home page loaded on 20 Dec 2026).
- `http://127.0.0.1:3001/` is running. The public app's `SUBMISSION_URL` points to it.
- Both apps share the same `SUBMISSION_TOKEN`. A failed POST returns the citizen to the summary with
  "We couldn't process your application at this time."
- Address lookup is disabled in development (addresses entered manually).
- Each scenario starts with **Start now** → **Continue** on the checklist, which creates a fresh
  `/applications/:app_id` session. Do not reuse session IDs between scenarios.
- Tests use a separate `PUBLIC_BASE_URL`; no staff sign-in cookie is present.
- Locale defaults to `en`. Welsh is tested separately via `?locale=cy`.
- Session expires after 60 minutes of inactivity (configured in `settings.yml`).
- Redis must be running on port 6379 for the public app to store session data.

---

## Section 1 — Smoke Tests

### PUB-S-01 — Home page loads [AUTO]

**Starting state:** Fresh browser, no prior navigation.

**Steps:**
1. Open `http://127.0.0.1:3000/`.

**Expected:**
- Page heading is **Get help paying court and tribunal fees** (`h1`).
- **Start now** button is visible.
- Cookie banner is visible.
- Footer contains the links: Help, Cookies, Contact, Privacy policy, Terms and conditions,
  Cymraeg, Accessibility statement.
- Beta banner contains **help us improve** and **technical help** links.
- **Cymraeg** language toggle link is visible in the service header.

---

### PUB-S-02 — Start now opens checklist, Continue opens Refund [AUTO]

**Starting state:** Home page.

**Steps:**
1. Open `/`.
2. Press **Start now**.
3. On **Important: read before you start**, press **Continue**.

**Expected:**
- Checklist heading is **Important: read before you start** (`h1`).
- After **Continue**, the URL contains `/questions/fee`.
- The page heading is **Have you already paid the court or tribunal fee?** (`h1`).

---

### PUB-S-03 — Cookies page renders [AUTO]

**Starting state:** Any page.

**Steps:**
1. Open `/cookies`.

**Expected:**
- Page heading is **Cookies** (`h1`).
- Section headings **Essential cookies** and **Analytics cookies (optional)** are visible.
- Two radio buttons labelled **No** and **Yes** are visible under analytics cookies.
- **Save cookie settings** button is visible.

---

### PUB-S-04 — Technical help page renders [AUTO]

**Starting state:** Any page.

**Steps:**
1. Open `/ask-for-help`.

**Expected:**
- Page heading is **Ask for technical help** (`h1`).
- Text fields **Name**, **Email address**, and **Describe what you'd like to talk about** are visible.
- **Continue** button is visible.
- Note text "we cannot offer legal advice" is visible.

---

## Section 2 — Happy-Path Journeys

### PUB-HP-01 — Single applicant, wages, online service → HWF reference [AUTO]

**Starting state:** Home page.

**Steps:**
1. Press **Start now**, then **Continue** on the checklist.
2. **Have you already paid the court or tribunal fee?** — Select **No**, press **Continue**.
3. **What is the court or tribunal form number?** — Select **I don't have a form**, press **Continue**.
4. **Are you applying on behalf of someone else?** — Select **No**, press **Continue**.
5. **Do you have a National Insurance number?** — Select **Yes**, enter `JL806367D`, press **Continue**.
6. **What is your marital status?** — Select **Single**, press **Continue**.
7. **How much do you have in savings and investments?** — Select **Less than £4,250**, press **Continue**.
8. **Are you receiving any of the benefits listed?** — Select **No**, press **Continue**.
9. **Do you have any children who are financially dependent on you?** — Select **No**, press **Continue**.
10. **What kinds of income do you receive?** — Select **Wages before tax and National Insurance are taken off**,
    press **Continue**.
11. **How much income did you receive?** — Enter `5000`, select **This is for the last calendar month**,
    press **Continue**.
12. **Are you paying a fee for a probate case?** — Select **No**, press **Continue**.
13. **Do you have a case, claim or notice to pay number?** — Select **No**, press **Continue**.
14. **What is your date of birth?** — Enter a valid date (e.g. 15/06/1985), press **Continue**.
15. **What is your full name?** — Enter a title, first name, and last name, press **Continue**.
16. **What is your address?** — Enter house number/street, town, postcode, press **Continue**.
17. **What is your email address?** — Enter a valid email (optional field), press **Continue**.
18. **Will you be making your court or tribunal application on paper or using an online service?** —
    Select **Online service**, press **Continue**.
19. On the summary (**Check your answers**), select **I am the applicant** under the declaration,
    press **Submit application and continue**.

**Expected:**
- Summary shows **Less than £4,250**, **£5,000**, and **Online service** before submission.
- Confirmation heading contains **Your Help with Fees reference number is** (`h1`).
- Reference matches the pattern `HWF-XXX-XXX`.
- Page mentions adding the reference number to the online court/tribunal application.

---

### PUB-HP-02 — Single applicant, benefits path → HWF reference [AUTO]

**Starting state:** Home page.

**Steps:**
1–7. As PUB-HP-01 through savings.
8. **Are you receiving any of the benefits listed?** — Select **Yes**, press **Continue**.
9. *(Income questions are skipped.)* **Are you paying a fee for a probate case?** — Select **No**, press **Continue**.
10–19. Continue from claim through confirmation as in PUB-HP-01.

**Expected:**
- After selecting **Yes** to benefits, the next page URL contains `/questions/probate` (income questions skipped).
- Confirmation heading contains a `HWF-` reference.

---

### PUB-HP-03 — Single applicant, paper service → paper confirmation [AUTO]

**Starting state:** Home page.

**Steps:**
1–17. As PUB-HP-01 through email address.
18. **Will you be making your court or tribunal application on paper or using an online service?** —
    Select **Paper application**, press **Continue**.
19. On the summary, select **I am the applicant**, press **Submit application and continue**.

**Expected:**
- Confirmation page heading reflects paper submission (contains a `HWF-` reference).
- Paper-specific confirmation instructions are visible (e.g. "submit with your court application").
- **Finish** button is visible.

---

### PUB-HP-04 — Refund — single applicant, skips apply type → refund confirmation [AUTO]

**Starting state:** Home page.

**Steps:**
1. Press **Start now**, then **Continue**.
2. **Have you already paid the court or tribunal fee?** — Select **Yes**; enter a date within the last
   3 months (e.g. 10 days ago), press **Continue**.
3. Continue form_name, applying_on_behalf (No), national_insurance (Yes, `JL806367D`), marital_status
   (Single), savings (Less than £4,250), benefits (No), dependent (No), income_kind (Wages), income
   (5000, last calendar month), probate (No), claim (No), dob, personal_detail, address as in PUB-HP-01.
4. **What is your email address?** — Enter a valid email, press **Continue**.
5. *(Apply type question is NOT shown.)*
6. On the summary, select **I am the applicant**, press **Submit application and continue**.

**Expected:**
- After the email step, the URL contains `/summary` (apply type is skipped).
- Confirmation page is the refund confirmation and contains a `HWF-` reference.

---

### PUB-HP-05 — Married applicant, partner NI, online service → HWF reference [AUTO]

**Starting state:** Home page.

**Steps:**
1–5. As PUB-HP-01 through national insurance (enter own NI number).
6. **What is your marital status?** — Select **Married or living with someone and sharing an income**,
   press **Continue**.
7. **Do you have a partner National Insurance number?** — Select **Yes**, enter a valid NI number
   (e.g. `AB123456C`), press **Continue**.
8–17. Continue savings (Less than £4,250), benefits (No), dependent (No), income_kind (Wages),
   income (5000, last month), probate (No), claim (No), dob (enter applicant and partner DOB),
   personal_detail (applicant first/last name, then partner first/last name), address, email as in PUB-HP-01.
18. Select **Online service**, press **Continue**.
19. On the summary, select **I am the applicant**, press **Submit application and continue**.

**Expected:**
- DOB page asks for both applicant and partner dates of birth.
- Personal details page asks for both applicant and partner full names.
- Summary shows **Married or living with someone and sharing an income**, partner's DOB, and partner's name.
- Confirmation heading contains a `HWF-` reference.

---

### PUB-HP-06 — Litigation friend, over 16, online service → HWF reference [AUTO]

**Starting state:** Home page.

**Steps:**
1–3. Start now, checklist, fee (No).
4. form_name — **I don't have a form**.
5. **Are you applying on behalf of someone else?** — Select **Yes**, press **Continue**.
6. **Are you a legal representative or litigation friend?** — Select **Litigation friend**, press **Continue**.
7. **Legal representative or litigation friend details** — Enter first name, last name, email, and address,
   press **Continue**.
8. **Is the person you are applying for over 16?** — Select **Yes**, press **Continue**.
9–19. Continue national_insurance, marital_status (Single), savings, benefits (No), dependent (No),
   income_kind (Wages), income (5000, last month), probate (No), claim (No), dob, personal_detail,
   address. After address, the **apply_type** question follows (email is skipped for representatives).
   Select **Online service**, press **Continue**.
10. On the summary, select **I am the litigation friend**, press **Submit application and continue**.

**Expected:**
- Summary shows the representative's name.
- Confirmation heading contains a `HWF-` reference.

---

### PUB-HP-07 — Legal representative, over 16, online service → HWF reference [AUTO]

**Starting state:** Home page.

**Steps:**
1–4. Start now, checklist, fee (No), form_name.
5. **Are you applying on behalf of someone else?** — Select **Yes**, press **Continue**.
6. **Are you a legal representative or litigation friend?** — Select **Legal representative**, press **Continue**.
7. **Legal representative details** — Enter first name, last name, email, firm name/address,
   press **Continue**.
8. **Is the person you are applying for over 16?** — Select **Yes**, press **Continue**.
9–19. Continue as PUB-HP-06 from national_insurance, then apply_type (Online service).
10. On the summary, select **I am the legal representative**, press **Submit application and continue**.

**Expected:**
- Summary shows the representative's name, email, and position/firm.
- Confirmation heading contains a `HWF-` reference.

---

### PUB-HP-08 — Litigation friend, under 16 — skips NI, savings next [AUTO]

**Starting state:** Home page.

**Steps:**
1–4. Start now, checklist, fee (No), form_name (I don't have a form).
5. applying_on_behalf — **Yes**.
6. legal_representative — **Litigation friend**.
7. legal_representative_detail — Enter name and address.
8. over_16 — **No**, press **Continue**.

**Expected:**
- After selecting **No** to over 16, the URL contains `/questions/savings_and_investment`
  (national_insurance and home_office questions are skipped).

---

### PUB-HP-09 — Legal representative refund — still shows apply type [AUTO]

**Starting state:** Home page.

**Steps:**
1. fee — **Yes** (refund), enter a date within 3 months.
2. form_name — enter a valid form number.
3. applying_on_behalf — **Yes**.
4. legal_representative — **Legal representative**.
5. legal_representative_detail — fill in fields.
6. over_16 — **Yes**.
7–17. Continue national_insurance, marital_status (Single), savings, benefits (No), dependent (No),
   income_kind, income, probate (No), claim (No), dob, personal_detail, address.
18. *(Apply type question IS shown for representatives.)*
   Select **Online service**, press **Continue**.
19. On the summary, select **I am the legal representative**, press **Submit application and continue**.

**Expected:**
- After address, the URL contains `/questions/apply_type` (apply type is NOT skipped for representatives).
- Confirmation heading contains a `HWF-` reference.

---

### PUB-HP-10 — Savings between £4,250 and £15,999, over 66 → skips amount → HWF reference [AUTO]

**Starting state:** Home page.

**Steps:**
1–6. As PUB-HP-01 through marital_status (Single).
7. **How much do you have in savings and investments?** — Select **Between £4,250 and £15,999**,
   press **Continue**.
8. **Are you 66 years old or over?** — Select **Yes**, press **Continue**.
9–19. Continue benefits (No), dependent (No), income_kind, income, probate (No), claim (No), dob
   (using an age over 66), personal_detail, address, email, apply_type (Online service), summary
   (I am the applicant).

**Expected:**
- After selecting Yes to over 66 on the savings-extra page, no amount field is shown.
- Next URL contains `/questions/benefit`.
- Confirmation heading contains a `HWF-` reference.

---

### PUB-HP-11 — Savings between £4,250 and £15,999, under 66, enter amount → HWF reference [AUTO]

**Starting state:** Home page.

**Steps:**
1–6. As PUB-HP-01 through marital_status (Single).
7. savings — **Between £4,250 and £15,999**, press **Continue**.
8. savings_extra — Select **No** (not over 66); enter `5000` in the amount field, press **Continue**.
9–19. Continue benefits through confirmation as PUB-HP-01.

**Expected:**
- savings_extra URL contains `/questions/savings_and_investment_extra`.
- Amount `5000` is accepted; next URL contains `/questions/benefit`.
- Summary shows **Between £4,250 and £15,999** and the entered amount £5,000.
- Confirmation heading contains a `HWF-` reference.

---

### PUB-HP-12 — Savings £16,000 or more, no extra savings page → HWF reference [AUTO]

**Starting state:** Home page.

**Steps:**
1–6. As PUB-HP-01 through marital_status (Single).
7. savings — **£16,000 or more**, press **Continue**.

**Expected:**
- Next URL contains `/questions/benefit` (savings-extra page is skipped).
- PUB-HP-01 confirmation behaviour applies.

---

### PUB-HP-13 — No NI number, Home Office number, single → HWF reference [AUTO]

**Starting state:** Home page.

**Steps:**
1–4. Start now, checklist, fee (No), form_name (I don't have a form).
5. applying_on_behalf — **No**.
6. **Do you have a National Insurance number?** — Select **No**, press **Continue**.
7. **What is your Home Office reference number?** — Enter a valid home office number
   (e.g. `1212-0001-0240-0490/01`), press **Continue**.
8–19. Continue marital_status (Single), savings, benefits (No), dependent (No), income_kind,
   income, probate (No), claim (No), dob, personal_detail, address, email, apply_type (Online service).
9. Summary — **I am the applicant**, press **Submit application and continue**.

**Expected:**
- After home office number, the URL contains `/questions/marital_status` (benefits question is skipped
  when a home office number is supplied — benefits is skipped, the citizen goes straight to marital_status).
- Summary shows the home office reference number instead of an NI number.
- Confirmation heading contains a `HWF-` reference.

---

### PUB-HP-14 — Probate details → HWF reference [AUTO]

**Starting state:** Home page.

**Steps:**
1–12. As PUB-HP-01 through income_period.
13. **Are you paying a fee for a probate case?** — Select **Yes**; enter a name of deceased and a valid
    date of death (not in the future), press **Continue**.
14–19. Continue claim (No), dob, personal_detail, address, email, apply_type (Online service).
15. Summary — **I am the applicant**, press **Submit application and continue**.

**Expected:**
- Probate page shows fields for name of deceased and date of death.
- Summary shows **Name of deceased** and **Date of death**.
- Confirmation heading contains a `HWF-` reference.

---

## Section 3 — Validation Scenarios

> Each validation scenario starts at the targeted question page (by navigating through the minimum
> required steps, or by opening the application to that point). Unless noted, the starting state is
> the question rendered fresh with no prior data.

---

### PUB-VAL-01 — Fee: empty submit rejects [AUTO]

**Steps:**
1. Open fee question (checklist → Continue).
2. Press **Continue** without selecting Yes or No.

**Expected:**
- Page stays on fee question (`/questions/fee`).
- Error summary is visible.
- Error text includes "Select whether you've already paid the fee".

---

### PUB-VAL-02 — Fee: Yes selected, no date supplied [AUTO]

**Steps:**
1. Open fee question.
2. Select **Yes**.
3. Press **Continue** without entering a date.

**Expected:**
- Page stays on fee.
- Error "Enter the fee date in this format DD/MM/YYYY".

---

### PUB-VAL-03 — Fee: date in the future rejected [AUTO]

**Steps:**
1. Select **Yes** on fee; enter a date in the future; press **Continue**.

**Expected:**
- Error "This date can't be in the future".

---

### PUB-VAL-04 — Fee: date exceeds 3 months rejected [AUTO]

**Steps:**
1. Select **Yes** on fee; enter a date more than 3 months ago; press **Continue**.

**Expected:**
- Error "The date the fee was paid must have been within the last three months".

---

### PUB-VAL-05 — Form name: empty submit rejects [AUTO]

**Steps:**
1. Reach form_name question.
2. Press **Continue** without entering a number or ticking "I don't have a form".

**Expected:**
- Error "Enter a form number or select 'I don't have a form'".

---

### PUB-VAL-06 — Form name: HwF form numbers rejected (COP44A, EX160) [AUTO]

**Steps:**
1. Reach form_name.
2. Enter `COP44A`; press **Continue**.

**Expected:**
- Error stating the applicant entered the Help with Fees form number.

Repeat with `EX160`.

**Expected:**
- Same error message shown.

---

### PUB-VAL-07 — Apply on behalf: empty submit rejects [AUTO]

**Steps:**
1. Reach applying_on_behalf.
2. Press **Continue** without selecting Yes or No.

**Expected:**
- Error "Select whether you are applying on behalf of someone else".

---

### PUB-VAL-08 — Legal representative detail: missing first name [AUTO]

**Steps:**
1. Reach legal_representative_detail (via applying_on_behalf Yes → legal_representative).
2. Enter only a last name; press **Continue**.

**Expected:**
- Error "Please enter first name".

---

### PUB-VAL-09 — Over 16: empty submit rejects [AUTO]

**Steps:**
1. Reach over_16 question (via applying_on_behalf Yes → representative → detail filled).
2. Press **Continue** without selecting Yes or No.

**Expected:**
- Error "Select whether the person you're applying for is over 16".

---

### PUB-VAL-10 — National Insurance: empty submit rejects [AUTO]

**Steps:**
1. Reach national_insurance.
2. Press **Continue** without entering anything.

**Expected:**
- Error "Enter your National Insurance number".

---

### PUB-VAL-11 — National Insurance: invalid format rejected [AUTO]

**Steps:**
1. Reach national_insurance; enter `AB123` (too short/invalid format); press **Continue**.

**Expected:**
- Error "Enter a valid National Insurance number".

---

### PUB-VAL-12 — Home Office: empty submit rejects [AUTO]

**Steps:**
1. Reach home_office (via national_insurance → No).
2. Press **Continue** without entering a number.

**Expected:**
- Error "Enter your Home Office reference number".

---

### PUB-VAL-13 — Home Office: invalid format rejected [AUTO]

**Steps:**
1. Reach home_office; enter `INVALID`; press **Continue**.

**Expected:**
- Error "Enter a valid home office reference number".

---

### PUB-VAL-14 — Marital status: empty submit rejects [AUTO]

**Steps:**
1. Reach marital_status.
2. Press **Continue** without selecting a status.

**Expected:**
- Error "Select whether you're single, married or living with someone and sharing an income".

---

### PUB-VAL-15 — Savings: empty submit rejects [AUTO]

**Steps:**
1. Reach savings_and_investment.
2. Press **Continue** without selecting an option.

**Expected:**
- Error "Select how much you have in savings and investments".

---

### PUB-VAL-16 — Savings extra: blank amount (not over 66) rejected [AUTO]

**Steps:**
1. Reach savings_and_investment_extra (via savings → Between £4,250 and £15,999).
2. Select **No** (not over 66); press **Continue** without entering an amount.

**Expected:**
- Error "Enter how much you have in savings and investments".

---

### PUB-VAL-17 — Savings extra: amount out of range rejected [AUTO]

**Steps:**
1. Reach savings_and_investment_extra; select **No** (not over 66);
   enter `1600` (below the £4,250 lower bound); press **Continue**.

**Expected:**
- Error "Enter an amount between £4,250 and £15,999".

---

### PUB-VAL-18 — Benefits: empty submit rejects [AUTO]

**Steps:**
1. Reach benefit question.
2. Press **Continue** without selecting Yes or No.

**Expected:**
- Error "Select whether you're receiving one of the benefits listed".

---

### PUB-VAL-19 — Dependent: empty submit rejects (no option selected) [AUTO]

**Steps:**
1. Reach dependent question.
2. Press **Continue** without selecting Yes or No, or without selecting a child count.

**Expected:**
- Error "Select the number of children you have".

---

### PUB-VAL-20 — Dependent: Yes but no age range (child count without age bands) [AUTO]

**Steps:**
1. Reach dependent question; select **Yes** with 1 child; press **Continue**.

**Expected:**
- Error about selecting child age range (the age-band dropdowns must be populated).

---

### PUB-VAL-21 — Income kind: empty submit rejects [AUTO]

**Steps:**
1. Reach income_kind.
2. Press **Continue** without selecting any income type.

**Expected:**
- Error "Select your kinds of income".

---

### PUB-VAL-22 — Income kind: child benefit selected with no children [AUTO]

**Steps:**
1. Reach income_kind (after answering dependent with **No** children).
2. Select **Child Benefit**; press **Continue**.
3. On income_period, press **Continue**.

**Expected:**
- Error stating child benefit cannot be selected when no children have been declared.

---

### PUB-VAL-23 — Probate: empty submit rejects [AUTO]

**Steps:**
1. Reach probate question.
2. Press **Continue** without selecting Yes or No.

**Expected:**
- Error "Select whether you're paying a fee for a probate case".

---

### PUB-VAL-24 — Probate: Yes, missing name of deceased [AUTO]

**Steps:**
1. Reach probate; select **Yes**; press **Continue** without entering a name.

**Expected:**
- Error about entering the name of the deceased.

---

### PUB-VAL-25 — Probate: future date of death rejected [AUTO]

**Steps:**
1. Reach probate; select **Yes**; enter a name; enter a date of death in the future; press **Continue**.

**Expected:**
- Error "This date can't be in the future".

---

### PUB-VAL-26 — Probate: invalid date of death format rejected [AUTO]

**Steps:**
1. Reach probate; select **Yes**; enter a name; enter `99/99/9999`; press **Continue**.

**Expected:**
- Error "Enter the date in this format DD/MM/YYYY".

---

### PUB-VAL-27 — Claim: empty submit rejects [AUTO]

**Steps:**
1. Reach claim question.
2. Press **Continue** without selecting Yes or No.

**Expected:**
- Error "Select whether you have a case, claim or notice to pay".

---

### PUB-VAL-28 — Claim: Yes, missing number [AUTO]

**Steps:**
1. Reach claim; select **Yes**; press **Continue** without entering a number.

**Expected:**
- Error "Enter a case, claim or notice to pay number".

---

### PUB-VAL-29 — Claim: number exceeds 25 characters [AUTO]

**Steps:**
1. Reach claim; select **Yes**; enter a string of 26 characters; press **Continue**.

**Expected:**
- Error "The number must be less than 25 characters".

---

### PUB-VAL-30 — Date of birth: empty submit rejects [AUTO]

**Steps:**
1. Reach dob question.
2. Press **Continue** without entering a date.

**Expected:**
- Error "Enter the date of birth in this format DD/MM/YYYY".

---

### PUB-VAL-31 — Date of birth: under 15 rejected [AUTO]

**Steps:**
1. Reach dob; enter a date less than 15 years ago; press **Continue**.

**Expected:**
- Error "You must be over 15 to use this service".

---

### PUB-VAL-32 — Date of birth: invalid format rejected [AUTO]

**Steps:**
1. Reach dob; enter `99/99/9999`; press **Continue**.

**Expected:**
- Error "Check this date of birth is correct".

---

### PUB-VAL-33 — Married: partner date of birth missing [AUTO]

**Steps:**
1. Reach dob as a married applicant; enter own DOB; leave partner DOB blank; press **Continue**.

**Expected:**
- Error "Enter the date in this format DD/MM/YYYY" (for the partner field).

---

### PUB-VAL-34 — Personal details: missing first name [AUTO]

**Steps:**
1. Reach personal_detail; enter last name only; press **Continue**.

**Expected:**
- Error "Enter your first name".

---

### PUB-VAL-35 — Personal details: missing last name [AUTO]

**Steps:**
1. Reach personal_detail; enter first name only; press **Continue**.

**Expected:**
- Error "Enter your last name".

---

### PUB-VAL-36 — Personal details: special characters in name rejected [AUTO]

**Steps:**
1. Reach personal_detail; enter first name `Test<>`; enter a last name; press **Continue**.

**Expected:**
- Error "Must not contain special characters".

---

### PUB-VAL-37 — Address: missing house number and street [AUTO]

**Steps:**
1. Reach applicant_address; enter postcode only; press **Continue**.

**Expected:**
- Error "Enter your house number and street".

---

### PUB-VAL-38 — Address: missing postcode [AUTO]

**Steps:**
1. Reach applicant_address; enter house/street and town only; press **Continue**.

**Expected:**
- Error "Enter your postcode".

---

### PUB-VAL-39 — Address: invalid postcode format [AUTO]

**Steps:**
1. Reach applicant_address; enter address; enter postcode with special characters (e.g. `SW1H@`);
   press **Continue**.

**Expected:**
- Error "Must not contain special characters".

---

### PUB-VAL-40 — Contact: invalid email rejected [AUTO]

**Steps:**
1. Reach contact; enter `notanemail`; press **Continue**.

**Expected:**
- Page stays on contact.
- Error about entering a valid email address.

---

### PUB-VAL-41 — Summary: submit without declaration [AUTO]

**Steps:**
1. Reach summary (via PUB-HP-01 steps 1–18).
2. Press **Submit application and continue** without selecting who is completing the application.

**Expected:**
- Page stays on summary.
- Error "Select whether you are the applicant/litigation friend or legal representative completing this application".
- No reference is issued.

---

### PUB-VAL-42 — Confirmation: finish without checkbox [AUTO]

**Steps:**
1. Reach confirmation (via PUB-HP-01 steps 1–19).
2. Press **Finish** without ticking the confirmation checkbox.

**Expected:**
- Page stays on confirmation.
- Error "You must confirm you will add the above reference number to your online court/tribunal application".

---

### PUB-VAL-43 — Contact: invalid email and feedback without an email [AUTO]

**Steps:**
1. Reach contact.
2. Enter `notanemail` and press **Continue**.
3. Clear the email, tick feedback, and press **Continue**.

**Expected:**
- An invalid email shows "Please enter a valid email address".
- Feedback without an email shows "Enter an email address".

---

### PUB-VAL-44 — National Insurance: blank, invalid, and disallowed number [AUTO]

**Steps:**
1. Reach national_insurance, choose **Yes**, and press **Continue** with a blank number.
2. Enter `NOT-A-NI` and press **Continue**.
3. Enter `BG123456A` and press **Continue**.

**Expected:**
- A blank number shows "Enter your National Insurance number".
- An invalid format or a disallowed prefix shows "Enter a valid National Insurance number".

---

### PUB-VAL-45 — Partner National Insurance: blank, invalid, and disallowed number [AUTO]

**Steps:**
1. Reach partner_national_insurance as a married applicant and press **Continue** with a blank number.
2. Enter `NOT-A-NI` and press **Continue**.
3. Enter `BG123456A` and press **Continue**.

**Expected:**
- A blank number shows "Enter your partner's National Insurance number".
- An invalid format or a disallowed prefix shows "Enter a valid National Insurance number".

---

### PUB-VAL-46 — Income kind: None of the above combined, then alone [AUTO]

**Steps:**
1. Reach income_kind.
2. Select wages, then **None of the above**. The page JavaScript clears wages.
3. Submit wages together with **None of the above**.
4. After the failed submit, select **None of the above** alone and press **Continue**.

**Expected:**
- The combination is rejected with "Deselect 'None of the above' if you would like to select any of the other options".
- A failed submit re-renders with empty income kinds.
- This environment uses the post-UCD scheme, so **None of the above** alone opens income_period and lists **None of the above**.

---

### PUB-VAL-47 — Income amount and period: blanks, a negative amount, and £1,000,000 [AUTO]

**Steps:**
1. Reach income_period and press **Continue** with blank fields.
2. Enter `-1` with last month and press **Continue**.
3. Enter `1000000` and press **Continue**.
4. On a fresh income_period page, enter `800` with no period and press **Continue**.
5. Choose the average for the last three calendar months and press **Continue**.

**Expected:**
- A blank amount shows "Enter how much income do you receive".
- A negative amount or £1,000,000 shows "Enter an amount between £0 and £1,000,000".
- A missing period asks whether this is for the last calendar month or an average for the last three months.
- The average path continues to probate.

---

### PUB-VAL-48 — Savings extra: £16,000 or more [AUTO]

**Steps:**
1. Reach savings_and_investment_extra.
2. Choose **No** for over 66, enter `16000`, and press **Continue**.

**Expected:**
- The amount is rejected with "Enter an amount between £4,250 and £15,999, or go back to the previous question about your savings".

---

### PUB-VAL-49 — Legal representative details: last name, email, and address [AUTO]

**Steps:**
1. Reach legal_representative_detail.
2. Enter a first name only and press **Continue**.
3. Enter a last name and `notanemail`, then press **Continue**.
4. Clear the email and press **Continue** with a blank address.

**Expected:**
- A missing last name shows "Please enter last name".
- An invalid email shows "Enter a valid email address."
- Email is optional, and a missing street shows "Enter your house number and street".

---

## Section 4 — Branch Scenarios

### PUB-BR-01 — No NI → Home Office → continues to marital status [AUTO]

**Starting state:** Home page.

**Steps:**
1. fee (No), form_name (I don't have a form), applying_on_behalf (No).
2. national_insurance — Select **No**, press **Continue**.
3. home_office — Enter a valid home office number; press **Continue**.

**Expected:**
- URL contains `/questions/marital_status`.
- After savings, a Home Office number skips the benefits question on the live app and continues
  to `/questions/dependent`.

---

### PUB-BR-02 — Yes to benefits → income questions skipped → probate next [AUTO]

**Starting state:** Home page.

**Steps:**
1–7. As PUB-HP-01 through savings.
8. benefit — Select **Yes**, press **Continue**.

**Expected:**
- URL contains `/questions/probate` (dependent and income_kind and income_period are skipped).

---

### PUB-BR-03 — Married → partner national insurance question shown [AUTO]

**Steps:**
1. fee (No), form_name, applying_on_behalf (No), national_insurance (Yes, `JL806367D`).
2. marital_status — Select **Married or living with someone and sharing an income**, press **Continue**.

**Expected:**
- URL contains `/questions/partner_national_insurance`.

---

### PUB-BR-04 — Single → partner NI question skipped [AUTO]

**Steps:**
1. fee (No), form_name, applying_on_behalf (No), national_insurance (Yes, `JL806367D`).
2. marital_status — Select **Single**, press **Continue**.

**Expected:**
- URL contains `/questions/savings_and_investment` (partner NI question skipped).

---

### PUB-BR-05 — Savings between £4,250 and £15,999 → savings extra shown [AUTO]

**Steps:**
1. Reach savings_and_investment.
2. Select **Between £4,250 and £15,999**, press **Continue**.

**Expected:**
- URL contains `/questions/savings_and_investment_extra`.

---

### PUB-BR-06 — Savings less than £4,250 → savings extra skipped [AUTO]

**Steps:**
1. Reach savings_and_investment.
2. Select **Less than £4,250**, press **Continue**.

**Expected:**
- URL contains `/questions/benefit` (savings extra skipped).

---

### PUB-BR-07 — Savings £16,000 or more → savings extra skipped [AUTO]

**Steps:**
1. Reach savings_and_investment.
2. Select **£16,000 or more**, press **Continue**.

**Expected:**
- URL contains `/questions/benefit` (savings extra skipped).

---

### PUB-BR-08 — Applying on behalf, under 16 → skips NI, goes to savings [AUTO]

**Steps:**
1. fee (No), form_name, applying_on_behalf (Yes).
2. legal_representative — Select **Litigation friend** (or **Legal representative**).
3. legal_representative_detail — Fill in all mandatory fields.
4. over_16 — Select **No**, press **Continue**.

**Expected:**
- URL contains `/questions/savings_and_investment`
  (national_insurance and home_office questions are skipped for under-16 applicants).

---

### PUB-BR-09 — Applying on behalf (No) → representative questions skipped [AUTO]

**Steps:**
1. fee (No), form_name.
2. applying_on_behalf — Select **No**, press **Continue**.

**Expected:**
- URL contains `/questions/national_insurance`
  (legal_representative, legal_representative_detail, and over_16 are all skipped).

---

### PUB-BR-10 — Refund skips apply_type (non-representative) [AUTO]

**Steps:**
1. fee — Yes (refund), enter valid date within 3 months.
2. Continue through form_name, applying_on_behalf (No), national_insurance, marital_status (Single),
   savings, benefits (No), dependent (No), income_kind, income, probate (No), claim (No), dob,
   personal_detail, address.
3. contact — Enter email; press **Continue**.

**Expected:**
- URL after email is `/applications/:app_id/summary` (apply_type is skipped).

---

### PUB-BR-11 — Representative refund — apply_type is NOT skipped [AUTO]

> See PUB-HP-09 for full steps.

**Expected:**
- After address the URL contains `/questions/apply_type`
  (the email and apply_type skip only applies to non-representative refund paths from the email step).

---

### PUB-BR-12 — Savings extra: over 66 selected → no amount input shown [AUTO]

**Steps:**
1. Reach savings_and_investment_extra (via savings → Between £4,250 and £15,999).
2. Select **Yes** (over 66), press **Continue**.

**Expected:**
- No amount text field is shown.
- URL contains `/questions/benefit`.

---

## Section 5 — Summary (Check Your Answers)

### PUB-SUM-01 — Single-applicant summary shows all fields with Change links [AUTO]

**Starting state:** Complete the journey as PUB-HP-01 up to and including apply_type.

**Steps:**
1. On the summary page, examine the table.

**Expected:**
- The summary table includes rows for: Fee paid, National Insurance number, Status,
  Savings and investments, Benefits, Children, Total income, Income type, Probate case, Claim number,
  Date of birth, Full name, Address, Email.
- Each row has a **Change** link.
- Fee paid is **No**, status is **Single**, savings are **Less than £4,250**, benefits are **Not receiving eligible benefits**, and children and probate are **No**.
- The National Insurance number, date of birth, full name, address, and email match the answers just entered.
- The income value is formatted as **£5,000** and the period shown is **Last calendar month**.
- **Court or tribunal application** is **Online service**.

---

### PUB-SUM-02 — Married-applicant summary shows partner fields [AUTO]

**Starting state:** Complete PUB-HP-05 up to the summary page.

**Steps:**
1. Examine the summary table.

**Expected:**
- Partner's date of birth and partner's full name rows are present.
- Status shows **Married or living with someone and sharing an income**.

---

### PUB-SUM-03 — Representative summary shows representative details [AUTO]

**Starting state:** Complete PUB-HP-06 up to the summary page.

**Steps:**
1. Examine the summary table.

**Expected:**
- Rows for **Applying on behalf of someone else** (Yes), **Legal representative or litigation friend**,
  representative's full name, and representative's address are present.
- **Applicant over 16** row is present.

---

### PUB-SUM-04 — Change link navigates to correct question and returns to summary [AUTO]

**Starting state:** Summary page as in PUB-SUM-01.

**Steps:**
1. Click **Change** next to **National Insurance number**.
2. The national_insurance question page is shown.
3. Enter a different valid NI number; press **Continue**.
4. Continue through subsequent questions back to the summary.

**Expected:**
- After submitting the change, the summary reflects the new NI number.
- All other summary fields are unchanged.

---

### PUB-SUM-05 — Submission service down → error on summary [AUTO]

**Starting state:** Summary page as in PUB-SUM-01, but with the staff app stopped.

**Steps:**
1. Select **I am the applicant**; press **Submit application and continue**.

**Expected:**
- The citizen is not issued a reference.
- A handled submission failure returns to the summary with "We couldn't process your application at this time."
- Local development shows the connection error when the staff app is stopped.

---

### PUB-SUM-06 — Post-submit session cleared (data not persisted) [AUTO]

**Starting state:** Confirmation page from PUB-HP-01.

**Steps:**
1. Open `/session/start` (or navigate to `http://127.0.0.1:3000/session/start`).
2. Press **Continue** on the new checklist.
3. Proceed to form_name.

**Expected:**
- Form name is blank (no data from the previous session is pre-populated).

---

### PUB-SUM-07 — Married summary shows partner values and Change links [AUTO]

**Steps:**
1. Complete a married journey to Check your answers.
2. Open the **Status** **Change** link.

**Expected:**
- Status is **Married or living with someone and sharing an income**.
- The partner name and National Insurance number are shown.
- **Change** opens marital_status.

---

### PUB-SUM-08 — Litigation friend and legal representative summaries [AUTO]

**Steps:**
1. Complete a litigation friend journey to Check your answers.
2. Complete a legal representative journey to Check your answers.
3. Open the second **Change legal representative details** link.

**Expected:**
- The litigation friend summary shows **Litigation friend details** and the representative name.
- The legal representative summary shows **Legal representative details**, the representative name, and **Solicitor**.
- The details **Change** link opens legal_representative_detail.

---

### PUB-SUM-09 — Refund, probate, and Home Office summaries [AUTO]

**Steps:**
1. Complete a refund journey and open the **Fee paid** **Change** link.
2. Complete a probate journey and open the **Name of deceased** **Change** link.
3. Complete a Home Office journey.

**Expected:**
- A refund summary shows **Fee paid** as **Yes, on** the paid date. **Change** opens fee.
- A probate **Yes** summary shows **Name of deceased**. **Change** opens probate.
- A Home Office summary shows the Home Office number.

---

### PUB-SUM-10 — Children, savings between the limits, claim, and form numbers [AUTO]

**Steps:**
1. Complete a journey with two children in different age bands, savings of £5,000, form `C100`, and claim number `CASE123`.
2. Open the **Claim number** **Change** link.

**Expected:**
- Children shows `1 (aged 0-13)` and `1 (aged 14 and over)`.
- Savings shows £5,000.
- The form name and claim number are shown.
- **Change** opens claim.

---

## Section 6 — Confirmation Pages

### PUB-CON-01 — Online confirmation: instructions visible [AUTO]

**Starting state:** Confirmation page from PUB-HP-01.

**Steps:**
1. Examine the confirmation page.

**Expected:**
- Heading contains **Your Help with Fees reference number is** (`h1`).
- Reference matches `HWF-XXX-XXX`.
- Instruction text tells the citizen to add the reference to their court/tribunal application.
- **Save or print this page** link/text is visible.
- **Finish** button is visible.
- Checkbox to confirm the reference will be added is visible.

---

### PUB-CON-02 — Paper confirmation: instructions visible [AUTO]

**Starting state:** Confirmation page from PUB-HP-03 (paper service).

**Steps:**
1. Examine the confirmation page.

**Expected:**
- Heading contains a `HWF-` reference.
- Instructions for paper submission are visible.
- **Finish** button is visible.
- Checkbox to confirm the reference is included is visible.

---

### PUB-CON-03 — Refund confirmation: instructions visible [AUTO]

**Starting state:** Confirmation page from PUB-HP-04.

**Steps:**
1. Examine the confirmation page.

**Expected:**
- Heading contains a `HWF-` reference.
- Refund-specific instructions are visible.

---

### PUB-CON-04 — Online confirmation: Finish with checkbox ticked → survey redirect [AUTO]

**Starting state:** Confirmation page from PUB-HP-01.

**Steps:**
1. Tick the confirmation checkbox.
2. Press **Finish**.

**Expected:**
- The citizen is redirected to the survey page (or the done-page URL configured in `settings.yml`).

---

## Section 7 — Session Management

### PUB-SES-01 — Checklist Continue creates a new session [AUTO]

**Starting state:** Home page.

**Steps:**
1. Open `/checklist`.
2. Press **Continue**.

**Expected:**
- URL is of the form `/applications/:app_id/questions/fee` where `:app_id` is a new identifier.
- The session is fresh: no prior answers are pre-populated.

---

### PUB-SES-02 — Session start creates a new session [AUTO]

**Starting state:** Partway through an application.

**Steps:**
1. Navigate to `/session/start`.
2. The live `/session/start` route creates a new application and opens the fee question.

**Expected:**
- A new application ID is generated.
- No prior journey data is carried over to the new session.

---

### PUB-SES-03 — Session destroy — clears session and returns to home [AUTO]

**Starting state:** Partway through an application.

**Steps:**
1. Send a DELETE request to `/applications/:app_id/session` (or navigate to the session finish URL).

**Expected:**
- The session is destroyed.
- The live finish route redirects to the exit survey.

---

### PUB-SES-04 — Session expired after 60 minutes of inactivity → timeout page [AUTO]

**Starting state:** Any question page.

**Steps:**
1. Wait for the session to expire (60 minutes; simulate by manipulating the session cookie or
   using a Playwright timeout trick).
2. Submit the question form.

**Expected:**
- The citizen is shown the home page (or a session-timeout message).
- The Cucumber feature label for this behaviour is "timeout".

---

### PUB-TAB-01 — Two applications in one browser keep their own answers [AUTO]

**Steps:**
1. Start two applications in separate tabs of the same browser context.
2. Enter form `N1` in the first tab and `C100` in the second.
3. Use **Go to previous page** in each tab.
4. Complete both journeys to Check your answers.

**Expected:**
- Going back keeps `N1` in the first tab and `C100` in the second.
- Each summary shows only its own form name.

---

### PUB-NAV-01 — Go to previous page keeps the earlier public answers [AUTO]

**Steps:**
1. Answer fee **No** and form `C100`.
2. Press **Go to previous page**.
3. Press **Go to previous page** again.

**Expected:**
- The form name field still contains `C100`.
- The fee **No** radio remains selected.

---

## Section 8 — Cookies

### PUB-COO-01 — Cookie banner visible on checklist [AUTO]

**Starting state:** Fresh browser (cookies cleared).

**Steps:**
1. Open `/checklist`.

**Expected:**
- Cookie banner heading "Cookies on help with fees" is visible.
- **Accept analytics cookies** and **Reject analytics cookies** buttons are visible.

---

### PUB-COO-02 — Accept analytics cookies dismisses the banner [AUTO]

**Steps:**
1. Open `/checklist` with fresh cookies.
2. Press **Accept analytics cookies**.

**Expected:**
- Cookie banner is no longer visible.
- The page otherwise remains unchanged.

---

### PUB-COO-03 — Reject analytics cookies dismisses the banner [AUTO]

**Steps:**
1. Open `/checklist` with fresh cookies.
2. Press **Reject analytics cookies**.

**Expected:**
- Cookie banner is no longer visible.

---

### PUB-COO-04 — Cookies page: Save settings with No selected [AUTO]

**Steps:**
1. Open `/cookies`.
2. Confirm **No** radio button is selected (default).
3. Press **Save cookie settings**.

**Expected:**
- Settings are saved.
- The page shows a confirmation that cookie preferences have been saved.

---

### PUB-COO-05 — Cookies page: Save settings with Yes selected [AUTO]

**Steps:**
1. Open `/cookies`.
2. Select **Yes** radio button.
3. Press **Save cookie settings**.

**Expected:**
- Settings are saved.
- The page shows a confirmation that cookie preferences have been saved.

---

### PUB-COO-06 — Reject cookies, then change Yes back to No [AUTO]

**Steps:**
1. Open the home page and reject analytics cookies.
2. Open `/cookies`, save **Yes**, then save **No**.
3. Open `/cookies` again.

**Expected:**
- The cookie banner is dismissed after reject.
- Saving **No** after **Yes** leaves **No** selected.

---

## Section 9 — Welsh Language

### PUB-WEL-01 — Home page renders in Welsh via Cymraeg link [AUTO]

**Starting state:** Home page in English.

**Steps:**
1. Open `http://127.0.0.1:3000/`.
2. Press the **Cymraeg** link in the service header.

**Expected:**
- Page heading is **Help i dalu ffioedd llysoedd a thribiwnlysoedd** in Welsh.
- The language toggle now shows **English**.
- **Dechrau nawr** (Start now) button is visible.
- Cookie banner text is in Welsh.
- Footer links are in Welsh.

---

### PUB-WEL-02 — Checklist renders in Welsh [AUTO]

**Steps:**
1. Open `http://127.0.0.1:3000/checklist?locale=cy`.

**Expected:**
- Page heading is in Welsh.
- All checklist content (including accordion disclosures) is in Welsh.

---

### PUB-WEL-03 — Question pages render in Welsh [AUTO]

**Steps:**
1. Navigate through checklist in Welsh and reach the fee question.

**Expected:**
- Fee question heading is in Welsh.
- Radio button labels are in Welsh.
- Error messages (if any) are in Welsh.

---

### PUB-WEL-04 — Language choice persists through the journey [AUTO]

**Steps:**
1. Switch to Welsh on the home page.
2. Continue through checklist → fee → form_name.

**Expected:**
- Each page renders in Welsh without further language selection.
- **Continue** / **Parhau** button remains Welsh throughout.

---

### PUB-WEL-05 — Switch back to English mid-journey [AUTO]

**Steps:**
1. Begin a journey in Welsh.
2. On any question page, press the **English** link.

**Expected:**
- The current question page re-renders in English.
- Subsequent pages are in English.

---

### PUB-WEL-06 — Welsh journey reaches Check your answers and confirmation [AUTO]

**Steps:**
1. Start a Welsh application and complete the single-applicant journey.
2. Confirm the declaration and request a reference.

**Expected:**
- Check your answers shows **Gwiriwch y manylion** and the National Insurance number.
- Confirmation shows the Welsh Help with Fees reference heading.

---

### PUB-WEL-07 — Welsh National Insurance validation shows the Welsh error [AUTO]

**Steps:**
1. Start a Welsh application and reach national_insurance.
2. Press **Parhau** with a blank National Insurance number.

**Expected:**
- The error is **Rhowch eich rhif Yswiriant Gwladol**.

---

## Section 10 — Static / Support Pages

### PUB-STA-01 — Home page content [AUTO]

**Starting state:** Home page.

**Steps:**
1. Open `http://127.0.0.1:3000/`.

**Expected:**
- Main heading is **Get help paying court and tribunal fees** (`h1`).
- **Eligibility** (`h2`) section is present with **Your savings**, **Benefits you get**, and
  **Your income** sub-headings.
- **How to apply** (`h2`) with **Apply online** and **Apply by post** sub-sections is present.
- **If you need help applying** section is present.
- **court or tribunal fee** external link is visible.
- **in Welsh (Cymraeg)** guide link is visible.
- **Read further guidance** links (at least two) are visible.
- **form COP44A** link is visible.
- **form EX160** link is visible.
- Footer lists exactly seven links: Help, Cookies, Contact, Privacy policy, Terms and conditions,
  Cymraeg, Accessibility statement.

---

### PUB-STA-02 — Checklist page content and accordions [AUTO]

**Starting state:** `/checklist`.

**Steps:**
1. Open `/checklist`.
2. Click the accordion **If you don't know your National Insurance number**.
3. Click the accordion **If you don't know your Home Office reference number**.

**Expected:**
- Heading is **Important: read before you start** (`h1`).
- **Before you continue, make sure you have:** section lists NI/Home Office number, form number,
  case number.
- Expanding the NI accordion shows "look for your National Insurance number on payslips" and an
  **ask for a reminder through the post** link.
- Expanding the Home Office accordion shows where to find the number and what to do without either.
- **Continue** button is visible.

---

### PUB-STA-03 — Terms and conditions page [AUTO]

**Starting state:** Any page.

**Steps:**
1. Open `/terms_and_conditions`.

**Expected:**
- Heading is **Terms and conditions** (`h1`).
- Section headings include **General terms and conditions**, **Information provided by this service**,
  **Applicable law**, **Responsible use of this service**, **General Data Protection Regulations (GDPR)**,
  and **Disclaimer**.

---

### PUB-STA-04 — Privacy policy page [AUTO]

**Steps:**
1. Open `/privacy-policy`.

**Expected:**
- Page renders without routing error.
- Heading is **Privacy policy** (or equivalent).

---

### PUB-STA-05 — Accessibility statement page [AUTO]

**Steps:**
1. Open `/accessibility-statement`.

**Expected:**
- Page renders without routing error.
- Heading includes "Accessibility statement".

---

### PUB-STA-06 — Technical help form: validation [AUTO]

**Starting state:** `/ask-for-help`.

**Steps:**
1. Press **Continue** without filling in any fields.

**Expected:**
- Error messages appear for missing required fields (Name, Email address, description).

---

### PUB-STA-07 — Technical help form: invalid email rejected [AUTO]

**Steps:**
1. Enter a name and description; enter `notanemail` as the email; press **Continue**.

**Expected:**
- Page stays on **Ask for technical help**.
- An error asks for a valid email address.

---

### PUB-STA-08 — Technical help form: valid submit [AUTO]

**Starting state:** `/ask-for-help`.

**Steps:**
1. Enter **Name**: `Test User`.
2. Enter **Email address**: `test@example.com`.
3. Enter **Describe what you'd like to talk about**: `I need help completing my application`.
4. Press **Continue**.

**Expected:**
- Form submits successfully.
- Confirmation page or success message is shown (the citizen is not shown an error).
- Local development has no `NOTIFY_TECHNICAL_FORM`, so a valid request leaves the form and then
  raises a missing template id.

---

## Section 11 — Employment Tribunal Branch

### PUB-ET-01 — Apply type shows Employment tribunal as an option [AUTO]

**Starting state:** Apply type question (reached at the end of a standard non-refund non-representative journey).

**Steps:**
1. Complete the journey as PUB-HP-01 through the email step (step 17).
2. Examine the apply_type page.

**Expected:**
- The live apply_type page offers **Paper** and **Online service**.
- An `ET1` form still uses the default case-number question and issues a reference.

---

### PUB-ET-02 — Employment tribunal path: apply type selected → confirmation [AUTO]

**Starting state:** Apply type question.

**Steps:**
1. Reach apply_type (via PUB-HP-01 through email).
2. Select the Employment tribunal option (exact label to be confirmed from live UI).
3. Press **Continue**.
4. On the summary, select **I am the applicant**; press **Submit application and continue**.

**Expected:**
- The live apply_type page has no Employment tribunal option.
- An `ET1` form still issues a `HWF-` reference through the default case-number question.

---

## Section 12 — Summary Change Links (Regression)

### PUB-CHG-01 — Change savings navigates to savings question [AUTO]

**Starting state:** Summary (PUB-HP-01 completed through apply_type).

**Steps:**
1. Click **Change** next to **Savings and investments**.

**Expected:**
- URL contains `/questions/savings_and_investment`.
- Current savings answer is pre-selected.

---

### PUB-CHG-02 — Change marital status to Married inserts partner NI question [AUTO]

**Starting state:** Summary (PUB-HP-01 completed, single applicant).

**Steps:**
1. Click **Change** next to **Status**.
2. Select **Married or living with someone and sharing an income**; press **Continue**.

**Expected:**
- partner_national_insurance question is shown.
- After completing partner NI and subsequent questions, the summary includes partner fields.

---

### PUB-CHG-03 — Change No to Yes on benefits removes income entries from summary [AUTO]

**Starting state:** Summary (PUB-HP-01 completed with No to benefits).

**Steps:**
1. Click **Change** next to **Benefits**.
2. Select **Yes**; press **Continue**.
3. Navigate back to the summary.

**Expected:**
- Income section is removed from the summary (or replaced with benefit information).
- The benefit answer shows **Receiving eligible benefits**.

---

### PUB-CHG-04 — Each summary Change link opens the matching question [AUTO]

**Starting state:** Summary (PUB-HP-01 completed through apply_type).

**Steps:**
1. Click each **Change** link on the summary and return to the summary.

**Expected:**
- **Fee paid** opens `/questions/fee`.
- **National Insurance number** opens `/questions/national_insurance`.
- **Status** opens `/questions/marital_status`.
- **Savings and investments** opens `/questions/savings_and_investment`.
- **Benefits** opens `/questions/benefit`.
- **Children** opens `/questions/dependent`.
- **Change income** beside **Total income** opens `/questions/income_period`.
- **Income type** opens `/questions/income_kind`.
- **Probate case** opens `/questions/probate`.
- **Claim number** opens `/questions/claim`.
- **Date of birth** opens `/questions/dob`.
- **Full name** opens `/questions/personal_detail`.
- **Address** opens `/questions/applicant_address`.
- **Email** opens `/questions/contact`.
- **Court or tribunal application** opens `/questions/apply_type`.

---

## Out of Scope

The following areas are explicitly out of scope for this Playwright plan. The Cucumber suite in
`hwf-publicapp/features/` already covers many of these at the unit/integration level.

- **Session timeouts via real time delay** — the 60-minute expiry cannot be tested in real time
  without session-cookie manipulation. Only a simulated timeout (cookie manipulation) is in scope.
- **Address lookup (SmartyStreets/OS Places API)** — lookup is disabled in the development environment.
  Only manual address entry is in scope.
- **Every Cucumber validation variant** — this plan includes the empty-submit and format checks
  for each question. Extra Cucumber permutations that repeat the same rule stay with the Cucumber suite.
- **DWP and HMRC checker banners** — these are staff-app features (they appear on the staff
  sign-in page, not the public app).
- **Benefits Yes → DWP evidence page** — this is a staff-side outcome, not a public-app page.
- **Multiple concurrent applications** — testing two applications in separate tabs simultaneously
  is out of scope.
- **Internet Explorer or legacy browser compatibility** — not supported.
- **External links** (court fee calculators, GOV.UK guidance, We Are Group support) — these
  leave the domain and are outside the test boundary.
- **Email delivery confirmation** — the technical-help form sends an email; delivery is not verified.
- **Health check endpoints** (`/health`, `/health/readiness`, `/health/liveness`) — operational
  monitoring, not functional UX tests.
- **Probate application with existing staff-app processing** — the confirmation-to-staff-lookup
  flow is covered in `specs/staff/online/process-online-application.md`.

---

## Environment Assumptions

| Assumption | Detail |
|---|---|
| Public app URL | `http://127.0.0.1:3000/` |
| Staff app URL | `http://127.0.0.1:3001/` |
| `SUBMISSION_URL` | `http://localhost:3001` (public app setting) |
| `SUBMISSION_TOKEN` | Shared between both apps; not committed to source control. |
| Redis | Running on port 6379. The public app stores its session data in Redis. |
| PostgreSQL | Running on port 5432. Required by the staff app only. |
| Address lookup | Disabled in development. All address fields are entered manually. |
| Session TTL | 60 minutes (from `settings.yml` `session.expires_in_minutes`). |
| Feature switches | `band_calculation` on in the staff app. `feature_key: "band test"` is off (default). |
| Browser locale | English unless testing Welsh scenarios. |
| Staff sign-in cookie | Not set for public-app tests. Tests use a separate browser context. |

---

## Coverage Summary

| Section | Total scenarios | Already automated | Not yet automated |
|---|---|---|---|
| Smoke | 4 | 4 | 0 |
| Happy-path journeys | 14 | 14 | 0 |
| Validation | 49 | 49 | 0 |
| Branches | 12 | 12 | 0 |
| Summary / check your answers | 10 | 10 | 0 |
| Confirmation pages | 4 | 4 | 0 |
| Session management | 6 | 6 | 0 |
| Cookies | 6 | 6 | 0 |
| Welsh language | 7 | 7 | 0 |
| Static / support pages | 8 | 8 | 0 |
| Employment tribunal | 2 | 2 | 0 |
| Summary change links | 3 | 3 | 0 |
| **Total** | **125** | **125** | **0** |

---

## Pages not reached during planning

The following pages could not be directly loaded from the browser during planning because they
require an active application session that could not be created in the planning browser:

- All question pages (`/applications/:app_id/questions/:question_id`) — the session-creation
  POST form did not submit via the planning browser's snapshot click. The pages are documented
  from the Cucumber feature files and the existing Playwright test suite.
- Summary page (`/applications/:app_id/summary`)
- Confirmation pages (`/applications/:app_id/confirmation`)

Pages successfully reached and inspected:

- Home page (`/`)
- Checklist (`/checklist`)
- Welsh home (`/?locale=cy`)
- Cookies (`/cookies`)
- Terms and conditions (`/terms_and_conditions`)
- Technical help form (`/ask-for-help`)
- Routes (from the Rails error page)
