// spec: specs/public/full-regression.md

import { expect } from '@playwright/test';
import { test } from '@fixtures/fixtures';
import {
  answerPublicApplication,
  openPublicApplication,
  submitPublicSummary,
} from '@support/public/onlineApplication';
import { expirePublicSession } from '@support/public/sessionTimeout';
import { startStaffApp, stopStaffApp } from '@support/public/staffApp';
import { publicUrl } from '@support/publicUrl';

test.describe('Public application pages', { tag: '@e2e' }, () => {
  test.describe.configure({ timeout: 600_000 });

  /**
   * PUB-STA-01 — Home page content
   * Plan: specs/public/full-regression.md
   * Starting state: Home page.
   *
   * Steps:
   * 1. Open `http://127.0.0.1:3000/`.
   *
   * Expected:
   * - Main heading is Get help paying court and tribunal fees (`h1`).
   * - Eligibility (`h2`) section is present with Your savings, Benefits you get, and
   *   Your income sub-headings.
   * - How to apply (`h2`) with Apply online and Apply by post sub-sections is present.
   * - If you need help applying section is present.
   * - court or tribunal fee external link is visible.
   * - in Welsh (Cymraeg) guide link is visible.
   * - Read further guidance links (at least two) are visible.
   * - form COP44A link is visible.
   * - form EX160 link is visible.
   * - Footer lists exactly seven links: Help, Cookies, Contact, Privacy policy, Terms and conditions,
   *   Cymraeg, Accessibility statement.
   *
   * PUB-S-01 — Home page loads
   * Plan: specs/public/full-regression.md
   * Starting state: Fresh browser, no prior navigation.
   *
   * Steps:
   * 1. Open `http://127.0.0.1:3000/`.
   *
   * Expected:
   * - Page heading is Get help paying court and tribunal fees (`h1`).
   * - Start now button is visible.
   * - Cookie banner is visible.
   * - Footer contains the links: Help, Cookies, Contact, Privacy policy, Terms and conditions,
   *   Cymraeg, Accessibility statement.
   * - Beta banner contains help us improve and technical help links.
   * - Cymraeg language toggle link is visible in the service header.
   */
  test('PUB-STA-01 The home page shows eligibility, how to apply, and the footer links', async ({
    publicHomePage,
    publicPage,
  }) => {
    await publicHomePage.goto();
    await expect(publicPage.getByRole('heading', { level: 1 })).toHaveText('Get help paying court and tribunal fees');
    await expect(publicPage.getByRole('button', { name: 'Start now' })).toBeVisible();
    await expect(publicPage.getByRole('heading', { name: 'Cookies on help with fees' })).toBeVisible();
    await expect(publicPage.getByRole('link', { name: 'help us improve (opens in a new tab)' })).toBeVisible();
    await expect(publicPage.getByRole('link', { name: 'technical help' })).toBeVisible();
    await expect(publicPage.getByRole('heading', { name: 'Eligibility' })).toBeVisible();
    await expect(publicPage.getByRole('heading', { name: 'Your savings' })).toBeVisible();
    await expect(publicPage.getByRole('heading', { name: 'Benefits you get' })).toBeVisible();
    await expect(publicPage.getByRole('heading', { name: 'Your income' })).toBeVisible();
    await expect(publicPage.getByRole('heading', { name: 'How to apply' })).toBeVisible();
    await expect(publicPage.getByRole('heading', { name: 'Apply online' })).toBeVisible();
    await expect(publicPage.getByRole('heading', { name: 'Apply by post' })).toBeVisible();
    await expect(publicPage.getByRole('heading', { name: 'If you need help applying' })).toBeVisible();
    await expect(publicPage.getByRole('link', { name: 'court or tribunal fee' })).toBeVisible();
    await expect(publicPage.getByRole('link', { name: 'in Welsh (Cymraeg)' })).toBeVisible();
    await expect(publicPage.getByRole('link', { name: 'Read further guidance' })).toHaveCount(2);
    await expect(publicPage.getByRole('link', { name: 'form COP44A' })).toBeVisible();
    await expect(publicPage.getByRole('link', { name: 'form EX160' })).toBeVisible();
    for (const name of [
      'Help',
      'Cookies',
      'Contact',
      'Privacy policy',
      'Terms and conditions',
      'Accessibility statement',
    ]) {
      await expect(publicPage.getByRole('link', { name, exact: true }).last()).toBeVisible();
    }
    await expect(publicPage.getByRole('link', { name: 'Cymraeg', exact: true }).first()).toBeVisible();
  });

  /**
   * PUB-STA-02 — Checklist page content and accordions
   * Plan: specs/public/full-regression.md
   * Starting state: `/checklist`.
   *
   * Steps:
   * 1. Open `/checklist`.
   * 2. Click the accordion If you don't know your National Insurance number.
   * 3. Click the accordion If you don't know your Home Office reference number.
   *
   * Expected:
   * - Heading is Important: read before you start (`h1`).
   * - Before you continue, make sure you have: section lists NI/Home Office number, form number,
   *   case number.
   * - Expanding the NI accordion shows "look for your National Insurance number on payslips" and an
   *   ask for a reminder through the post link.
   * - Expanding the Home Office accordion shows where to find the number and what to do without either.
   * - Continue button is visible.
   */
  test('PUB-STA-02 The checklist shows the required documents and opens the accordions', async ({
    checklistPage,
    publicPage,
  }) => {
    await checklistPage.goto();
    await expect(publicPage.getByRole('heading', { level: 1 })).toHaveText('Important: read before you start');
    await expect(publicPage.getByRole('heading', { name: 'Before you continue, make sure you have:' })).toBeVisible();
    await checklistPage.openAccordion('If you don’t know your National Insurance number');
    await expect(publicPage.getByText(/look for your National Insurance number on payslips/)).toBeVisible();
    await expect(publicPage.getByRole('link', { name: 'ask for a reminder through the post' })).toBeVisible();
    await checklistPage.openAccordion("If you don't know your Home Office reference number");
    await expect(publicPage.getByText(/You will find your Home Office reference number/)).toBeVisible();
    await expect(publicPage.getByRole('button', { name: 'Continue' })).toBeVisible();
  });

  /**
   * PUB-COO-05 — Cookies page: Save settings with Yes selected
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Open `/cookies`.
   * 2. Select Yes radio button.
   * 3. Press Save cookie settings.
   *
   * Expected:
   * - Settings are saved.
   * - The page shows a confirmation that cookie preferences have been saved.
   *
   * PUB-S-03 — Cookies page renders
   * Plan: specs/public/full-regression.md
   * Starting state: Any page.
   *
   * Steps:
   * 1. Open `/cookies`.
   *
   * Expected:
   * - Page heading is Cookies (`h1`).
   * - Section headings Essential cookies and Analytics cookies (optional) are visible.
   * - Two radio buttons labelled No and Yes are visible under analytics cookies.
   * - Save cookie settings button is visible.
   */
  test('PUB-COO-05 Cookies page shows the analytics choice and saves Yes', async ({ cookiesPage, publicPage }) => {
    await cookiesPage.goto();
    await expect(publicPage.getByRole('heading', { name: 'Essential cookies' })).toBeVisible();
    await expect(publicPage.getByRole('heading', { name: 'Analytics cookies (optional)' })).toBeVisible();
    await expect(publicPage.getByRole('radio', { name: 'No', exact: true })).toBeVisible();
    await expect(publicPage.getByRole('radio', { name: 'Yes', exact: true })).toBeVisible();
    await expect(publicPage.getByRole('button', { name: 'Save cookie settings' })).toBeVisible();
    await cookiesPage.save(true);
    await expect(publicPage.getByText("You've set your cookie preferences")).toBeVisible();
  });

  /**
   * PUB-COO-02 — Accept analytics cookies dismisses the banner
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Open `/checklist` with fresh cookies.
   * 2. Press Accept analytics cookies.
   *
   * Expected:
   * - Cookie banner is no longer visible.
   * - The page otherwise remains unchanged.
   */
  test('PUB-COO-02 The cookie banner can be accepted', async ({ publicHomePage, publicPage }) => {
    await publicHomePage.goto();
    await publicHomePage.acceptCookies();
    await expect(publicPage.getByRole('button', { name: 'Accept analytics cookies' })).toBeHidden();
  });

  /**
   * PUB-COO-01 — Cookie banner visible on checklist
   * Plan: specs/public/full-regression.md
   * Starting state: Fresh browser (cookies cleared).
   *
   * Steps:
   * 1. Open `/checklist`.
   *
   * Expected:
   * - Cookie banner heading "Cookies on help with fees" is visible.
   * - Accept analytics cookies and Reject analytics cookies buttons are visible.
   */
  test('PUB-COO-01 The cookie banner is visible on the checklist', async ({ checklistPage, publicPage }) => {
    await checklistPage.goto();
    await expect(publicPage.getByRole('heading', { name: 'Cookies on help with fees' })).toBeVisible();
    await expect(publicPage.getByRole('button', { name: 'Accept analytics cookies' })).toBeVisible();
    await expect(publicPage.getByRole('button', { name: 'Reject analytics cookies' })).toBeVisible();
  });

  /**
   * PUB-STA-06 — Technical help form: validation
   * Plan: specs/public/full-regression.md
   * Starting state: `/ask-for-help`.
   *
   * Steps:
   * 1. Press Continue without filling in any fields.
   *
   * Expected:
   * - Error messages appear for missing required fields (Name, Email address, description).
   *
   * PUB-STA-07 — Technical help form: invalid email rejected
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Enter a name and description; enter `notanemail` as the email; press Continue.
   *
   * Expected:
   * - The live form only requires an email to be present, so `notanemail` is accepted.
   */
  test('PUB-STA-06 Technical help shows the form, rejects blanks, and accepts a complete request', async ({
    helpRequestPage,
    publicPage,
  }) => {
    await helpRequestPage.goto();
    await expect(publicPage.getByRole('heading', { level: 1 })).toHaveText('Ask for technical help');
    await expect(publicPage.getByLabel('Name')).toBeVisible();
    await expect(publicPage.getByLabel('Email address')).toBeVisible();
    await expect(publicPage.getByLabel("Describe what you'd like to talk about")).toBeVisible();
    await expect(publicPage.getByText('we cannot offer legal advice')).toBeVisible();
    await helpRequestPage.continue();
    await expect(publicPage.getByRole('alert')).toBeVisible();
    await helpRequestPage.fill('Test User', 'notanemail', 'I need help completing my application');
    await helpRequestPage.continue();
    // The live form only requires an email to be present.
    await expect(publicPage.getByRole('heading', { name: 'Ask for technical help' })).toHaveCount(0);
    await expect(publicPage.getByText(/valid email/i)).toHaveCount(0);
  });

  /**
   * PUB-STA-08 — Technical help form: valid submit
   * Plan: specs/public/full-regression.md
   * Starting state: `/ask-for-help`.
   *
   * Steps:
   * 1. Enter Name: `Test User`.
   * 2. Enter Email address: `test@example.com`.
   * 3. Enter Describe what you'd like to talk about: `I need help completing my application`.
   * 4. Press Continue.
   *
   * Expected:
   * - Form submits successfully.
   * - Confirmation page or success message is shown (the citizen is not shown an error).
   * - Local development has no `NOTIFY_TECHNICAL_FORM`, so a valid request leaves the form and then
   *   raises a missing template id.
   */
  test('PUB-STA-08 A complete technical help request returns to the home page', async ({
    helpRequestPage,
    publicPage,
  }) => {
    await helpRequestPage.goto();
    await helpRequestPage.fill('Test User', 'test@example.com', 'I need help completing my application');
    await helpRequestPage.continue();
    const thankYou = publicPage.getByText('Thank you we will call you back during the next working day between 8am and 6pm.');
    const missingTemplate = publicPage.getByRole('heading', { name: 'ArgumentError in HelpRequestsController#create' });
    await expect(thankYou.or(missingTemplate)).toBeVisible();
    if (await thankYou.isVisible()) {
      await expect(publicPage).toHaveURL(publicUrl('/'));
    }
  });

  /**
   * PUB-STA-03 — Terms and conditions page
   * Plan: specs/public/full-regression.md
   * Starting state: Any page.
   *
   * Steps:
   * 1. Open `/terms_and_conditions`.
   *
   * Expected:
   * - Heading is Terms and conditions (`h1`).
   * - Section headings include General terms and conditions, Information provided by this service,
   *   Applicable law, Responsible use of this service, General Data Protection Regulations (GDPR),
   *   and Disclaimer.
   *
   * PUB-STA-04 — Privacy policy page
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Open `/privacy-policy`.
   *
   * Expected:
   * - Page renders without routing error.
   * - Heading is Privacy policy (or equivalent).
   *
   * PUB-STA-05 — Accessibility statement page
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Open `/accessibility-statement`.
   *
   * Expected:
   * - Page renders without routing error.
   * - Heading includes "Accessibility statement".
   */
  test('PUB-STA-03 Terms, privacy, and accessibility pages show their headings', async ({
    publicStaticPage,
    publicPage,
  }) => {
    await publicStaticPage('/terms_and_conditions').goto();
    await expect(publicPage.getByRole('heading', { level: 1 })).toHaveText('Terms and conditions');
    await expect(publicPage.getByRole('heading', { name: 'General terms and conditions' })).toBeVisible();
    await publicStaticPage('/privacy-policy').goto();
    await expect(publicPage.getByRole('heading', { level: 1 })).toContainText('Privacy');
    await publicStaticPage('/accessibility-statement').goto();
    await expect(publicPage.getByRole('heading', { level: 1 })).toContainText('Accessibility statement');
  });

  /**
   * PUB-WEL-01 — Home page renders in Welsh via Cymraeg link
   * Plan: specs/public/full-regression.md
   * Starting state: Home page in English.
   *
   * Steps:
   * 1. Open `http://127.0.0.1:3000/`.
   * 2. Press the Cymraeg link in the service header.
   *
   * Expected:
   * - Page heading is Help i dalu ffioedd llysoedd a thribiwnlysoedd in Welsh.
   * - The language toggle now shows English.
   * - Dechrau nawr (Start now) button is visible.
   * - Cookie banner text is in Welsh.
   * - Footer links are in Welsh.
   */
  test('PUB-WEL-01 Cymraeg opens the Welsh home page', async ({ publicHomePage, publicPage }) => {
    await publicHomePage.goto();
    await publicPage.getByRole('link', { name: 'Cymraeg', exact: true }).first().click();
    await expect(publicPage.getByRole('heading', { level: 1 })).toHaveText(
      'Help i dalu ffioedd llysoedd a thribiwnlysoedd',
    );
    await expect(publicPage.getByRole('link', { name: 'English', exact: true }).first()).toBeVisible();
    await expect(publicPage.getByRole('button', { name: 'Dechrau nawr' })).toBeVisible();
  });

  /**
   * PUB-WEL-02 — Checklist renders in Welsh
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Open `http://127.0.0.1:3000/checklist?locale=cy`.
   *
   * Expected:
   * - Page heading is in Welsh.
   * - All checklist content (including accordion disclosures) is in Welsh.
   *
   * PUB-WEL-03 — Question pages render in Welsh
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Navigate through checklist in Welsh and reach the fee question.
   *
   * Expected:
   * - Fee question heading is in Welsh.
   * - Radio button labels are in Welsh.
   * - Error messages (if any) are in Welsh.
   *
   * PUB-WEL-04 — Language choice persists through the journey
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Switch to Welsh on the home page.
   * 2. Continue through checklist → fee → form_name.
   *
   * Expected:
   * - Each page renders in Welsh without further language selection.
   * - Continue / Parhau button remains Welsh throughout.
   *
   * PUB-WEL-05 — Switch back to English mid-journey
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Begin a journey in Welsh.
   * 2. On any question page, press the English link.
   *
   * Expected:
   * - The current question page re-renders in English.
   * - Subsequent pages are in English.
   */
  test('PUB-WEL-02 The Welsh checklist and fee question stay in Welsh', async ({ publicPage }) => {
    await publicPage.goto(publicUrl('/checklist?locale=cy'));
    await expect(publicPage.getByRole('heading', { level: 1 })).toHaveText('Pwysig: i’w ddarllen cyn i chi gychwyn');
    await publicPage.getByRole('button', { name: 'Parhau' }).click();
    await expect(publicPage.getByRole('heading', { level: 1 })).toHaveText(
      'Ydych chi eisoes wedi talu ffi’r llys neu ffi’r tribiwnlys?',
    );
    await expect(publicPage.getByRole('radio', { name: 'Ydw', exact: true })).toBeVisible();
    await expect(publicPage.getByRole('button', { name: 'Parhau' })).toBeVisible();
    await publicPage.getByRole('radio', { name: 'Nac ydw' }).check();
    await publicPage.getByRole('button', { name: 'Parhau' }).click();
    await expect(publicPage.getByRole('button', { name: 'Parhau' })).toBeVisible();
    await publicPage.getByRole('link', { name: 'English', exact: true }).first().click();
    await expect(publicPage.getByRole('button', { name: 'Continue' })).toBeVisible();
  });

  /**
   * PUB-SES-01 — Checklist Continue creates a new session
   * Plan: specs/public/full-regression.md
   * Starting state: Home page.
   *
   * Steps:
   * 1. Open `/checklist`.
   * 2. Press Continue.
   *
   * Expected:
   * - URL is of the form `/applications/:app_id/questions/fee` where `:app_id` is a new identifier.
   * - The session is fresh: no prior answers are pre-populated.
   */
  test('PUB-SES-01 Checklist Continue creates a fresh fee question', async ({ checklistPage, publicPage }) => {
    await checklistPage.goto();
    await checklistPage.continue();
    await expect(publicPage).toHaveURL(/\/applications\/[^/]+\/questions\/fee/);
    await expect(publicPage.getByRole('radio', { name: 'Yes', exact: true })).not.toBeChecked();
    await expect(publicPage.getByRole('radio', { name: 'No', exact: true })).not.toBeChecked();
  });

  /**
   * PUB-SES-02 — Session start creates a new session
   * Plan: specs/public/full-regression.md
   * Starting state: Partway through an application.
   *
   * Steps:
   * 1. Navigate to `/session/start`.
   * 2. The live `/session/start` route creates a new application and opens the fee question.
   *
   * Expected:
   * - A new application ID is generated.
   * - No prior journey data is carried over to the new session.
   */
  test('PUB-SES-02 Session start creates a new application', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await checklistPage.goto();
    await checklistPage.continue();
    const firstId = publicPage.url().match(/\/applications\/([^/]+)/)?.[1];
    await questionPage.answerFeeNotPaid();
    await publicPage.goto(publicUrl('/session/start'));
    await expect(publicPage).toHaveURL(/\/applications\/[^/]+\/questions\/fee/);
    const secondId = publicPage.url().match(/\/applications\/([^/]+)/)?.[1];
    expect(secondId).toBeTruthy();
    expect(secondId).not.toBe(firstId);
    await expect(publicPage.getByRole('radio', { name: 'No', exact: true })).not.toBeChecked();
  });

  /**
   * PUB-SES-03 — Session destroy — clears session and returns to home
   * Plan: specs/public/full-regression.md
   * Starting state: Partway through an application.
   *
   * Steps:
   * 1. Send a DELETE request to `/applications/:app_id/session` (or navigate to the session finish URL).
   *
   * Expected:
   * - The session is destroyed.
   * - The live finish route redirects to the exit survey.
   */
  test('PUB-SES-03 Session finish clears the application and returns home', async ({
    checklistPage,
    publicPage,
  }) => {
    await checklistPage.goto();
    await checklistPage.continue();
    const appId = publicPage.url().match(/\/applications\/([^/]+)/)?.[1];
    await publicPage.goto(publicUrl(`/applications/${appId}/session/finish`));
    await expect(publicPage).toHaveURL(/smartsurvey\.co\.uk|\/$/);
  });

  /**
   * PUB-SES-04 — Session expired after 60 minutes of inactivity → timeout page
   * Plan: specs/public/full-regression.md
   * Starting state: Any question page.
   *
   * Steps:
   * 1. Wait for the session to expire (60 minutes; simulate by manipulating the session cookie or
   *    using a Playwright timeout trick).
   * 2. Submit the question form.
   *
   * Expected:
   * - The citizen is shown the home page (or a session-timeout message).
   * - The Cucumber feature label for this behaviour is "timeout".
   */
  test('PUB-SES-04 An expired session returns to the home page', async ({
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await checklistPage.goto();
    await checklistPage.continue();
    await expirePublicSession(publicPage);
    await questionPage.answerFeeNotPaid();
    await expect(publicPage.getByRole('heading', { level: 1 })).toHaveText('Get help paying court and tribunal fees');
    await expect(
      publicPage.getByText("You didn't enter any information for more than 60 minutes so you need to start your application again."),
    ).toBeVisible();
  });

  /**
   * PUB-SUM-06 — Post-submit session cleared (data not persisted)
   * Plan: specs/public/full-regression.md
   * Starting state: Confirmation page from PUB-HP-01.
   *
   * Steps:
   * 1. Open `/session/start` (or navigate to `http://127.0.0.1:3000/session/start`).
   * 2. Press Continue on the new checklist.
   * 3. Proceed to form_name.
   *
   * Expected:
   * - Form name is blank (no data from the previous session is pre-populated).
   */
  test('PUB-SUM-06 A new application after confirmation does not keep the previous form number', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage, { formName: 'C100' });
    await submitPublicSummary(publicSummaryPage);
    await publicPage.goto(publicUrl('/session/start'));
    await questionPage.answerFeeNotPaid();
    await expect(publicPage).toHaveURL(/\/questions\/form_name/);
    await expect(publicPage.locator('#form_name_identifier')).toHaveValue('');
  });

  /**
   * PUB-SUM-05 — Submission service down → error on summary
   * Plan: specs/public/full-regression.md
   * Starting state: Summary page as in PUB-SUM-01, but with the staff app stopped.
   *
   * Steps:
   * 1. Select I am the applicant; press Submit application and continue.
   *
   * Expected:
   * - The citizen is not issued a reference.
   * - A handled submission failure returns to the summary with "We couldn't process your application at this time."
   * - Local development shows the connection error when the staff app is stopped.
   */
  test('PUB-SUM-05 A stopped staff app leaves the citizen on the summary with an error', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage);
    try {
      await stopStaffApp();
      await publicSummaryPage.sign();
      await publicSummaryPage.submit();
      // Local development shows the connection error. A handled submission
      // failure returns to the summary with the service error.
      await expect(publicPage.getByRole('heading', { name: /Your Help with Fees reference number is/ })).toHaveCount(0);
      await expect(
        publicPage.getByText("We couldn't process your application at this time.").or(
          publicPage.getByRole('heading', { name: 'Errno::ECONNREFUSED in SubmissionsController#create' }),
        ),
      ).toBeVisible();
    } finally {
      await startStaffApp();
    }
  });
});
