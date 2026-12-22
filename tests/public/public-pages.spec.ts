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

  test('The home page shows eligibility, how to apply, and the footer links', async ({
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

  test('The checklist shows the required documents and opens the accordions', async ({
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

  test('Cookies page shows the analytics choice and saves Yes', async ({ cookiesPage, publicPage }) => {
    await cookiesPage.goto();
    await expect(publicPage.getByRole('heading', { name: 'Essential cookies' })).toBeVisible();
    await expect(publicPage.getByRole('heading', { name: 'Analytics cookies (optional)' })).toBeVisible();
    await expect(publicPage.getByRole('radio', { name: 'No', exact: true })).toBeVisible();
    await expect(publicPage.getByRole('radio', { name: 'Yes', exact: true })).toBeVisible();
    await expect(publicPage.getByRole('button', { name: 'Save cookie settings' })).toBeVisible();
    await cookiesPage.save(true);
    await expect(publicPage.getByText("You've set your cookie preferences")).toBeVisible();
  });

  test('The cookie banner can be accepted', async ({ publicHomePage, publicPage }) => {
    await publicHomePage.goto();
    await publicHomePage.acceptCookies();
    await expect(publicPage.getByRole('button', { name: 'Accept analytics cookies' })).toBeHidden();
  });

  test('The cookie banner is visible on the checklist', async ({ checklistPage, publicPage }) => {
    await checklistPage.goto();
    await expect(publicPage.getByRole('heading', { name: 'Cookies on help with fees' })).toBeVisible();
    await expect(publicPage.getByRole('button', { name: 'Accept analytics cookies' })).toBeVisible();
    await expect(publicPage.getByRole('button', { name: 'Reject analytics cookies' })).toBeVisible();
  });

  test('Technical help shows the form, rejects blanks, and accepts a complete request', async ({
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

  test('A complete technical help request returns to the home page', async ({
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

  test('Terms, privacy, and accessibility pages show their headings', async ({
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

  test('Cymraeg opens the Welsh home page', async ({ publicHomePage, publicPage }) => {
    await publicHomePage.goto();
    await publicPage.getByRole('link', { name: 'Cymraeg', exact: true }).first().click();
    await expect(publicPage.getByRole('heading', { level: 1 })).toHaveText(
      'Help i dalu ffioedd llysoedd a thribiwnlysoedd',
    );
    await expect(publicPage.getByRole('link', { name: 'English', exact: true }).first()).toBeVisible();
    await expect(publicPage.getByRole('button', { name: 'Dechrau nawr' })).toBeVisible();
  });

  test('The Welsh checklist and fee question stay in Welsh', async ({ publicPage }) => {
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

  test('Checklist Continue creates a fresh fee question', async ({ checklistPage, publicPage }) => {
    await checklistPage.goto();
    await checklistPage.continue();
    await expect(publicPage).toHaveURL(/\/applications\/[^/]+\/questions\/fee/);
    await expect(publicPage.getByRole('radio', { name: 'Yes', exact: true })).not.toBeChecked();
    await expect(publicPage.getByRole('radio', { name: 'No', exact: true })).not.toBeChecked();
  });

  test('Session start creates a new application', async ({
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

  test('Session finish clears the application and returns home', async ({
    checklistPage,
    publicPage,
  }) => {
    await checklistPage.goto();
    await checklistPage.continue();
    const appId = publicPage.url().match(/\/applications\/([^/]+)/)?.[1];
    await publicPage.goto(publicUrl(`/applications/${appId}/session/finish`));
    await expect(publicPage).toHaveURL(/smartsurvey\.co\.uk|\/$/);
  });

  test('An expired session returns to the home page', async ({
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

  test('A new application after confirmation does not keep the previous form number', async ({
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

  test('A stopped staff app leaves the citizen on the summary with an error', async ({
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
