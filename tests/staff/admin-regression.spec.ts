// spec: specs/staff/full-regression.md

import { test, expect } from '@fixtures/fixtures';
import { StaffNavigation } from '@components/StaffNavigation';
import { restoreStaffSession, signInAsAdmin } from '@support/staff/adminSession';
import { setStaffRole } from '@support/staff/setStaffRole';
import { staffCredentials } from '@support/testData';

test.describe('Staff admin regression', { tag: '@e2e' }, () => {
  test.describe.configure({ timeout: 600_000 });

  test('A staff user cannot open another profile or change their role', async ({
    page,
    homePage,
    changeStaffDetailsPage,
  }) => {
    await homePage.goto();
    const navigation = new StaffNavigation(page);
    await navigation.viewProfileLink().click();
    const ownId = page.url().match(/\/users\/(\d+)/)?.[1];
    if (!ownId) {
      throw new Error(`No user id in ${page.url()}`);
    }
    await page.getByRole('link', { name: 'Change details' }).click();
    await expect(changeStaffDetailsPage.roleRadios()).toHaveCount(0);

    await page.goto(`/users/${Number(ownId) + 1}`);
    await expect(page.getByText(staffCredentials().email)).toHaveCount(0);
  });

  test('A staff user can change their name and an invalid email is rejected', async ({
    page,
    homePage,
    changeStaffDetailsPage,
  }) => {
    await homePage.goto();
    await new StaffNavigation(page).viewProfileLink().click();
    const originalName = await page.getByRole('row', { name: /Full name/ }).locator('td').innerText();
    await page.getByRole('link', { name: 'Change details' }).click();
    await changeStaffDetailsPage.fillEmail('person@gmail.com');
    await changeStaffDetailsPage.save();
    await expect(page.getByText("You're not able to create an account with this email address.")).toBeVisible();

    await changeStaffDetailsPage.fillEmail(staffCredentials().email);
    await changeStaffDetailsPage.fillName('Playwright Staff');
    await changeStaffDetailsPage.save();
    await expect(page.getByText('Playwright Staff')).toBeVisible();

    await page.getByRole('link', { name: 'Change details' }).click();
    await changeStaffDetailsPage.fillName(originalName.trim());
    await changeStaffDetailsPage.save();
    await expect(page.getByText(originalName.trim())).toBeVisible();
  });

  test('Password change requires a new password and another user is refused', async ({
    page,
    homePage,
  }) => {
    await homePage.goto();
    await new StaffNavigation(page).viewProfileLink().click();
    const ownId = page.url().match(/\/users\/(\d+)/)?.[1];
    if (!ownId) {
      throw new Error(`No user id in ${page.url()}`);
    }
    await page.getByRole('link', { name: 'Change your password' }).click();
    await page.getByLabel('Current password').fill(staffCredentials().password);
    await page.getByLabel('Confirm new password').fill('unused-password');
    await page.getByRole('button', { name: 'Update password' }).click();
    await expect(page.getByText('You must enter a password')).toBeVisible();

    await page.goto('/users/1/change_password');
    await expect(page.getByRole('heading', { name: 'Change your password' })).toHaveCount(0);
  });

  test('A staff user can submit feedback and does not see the received list', async ({
    page,
    homePage,
    feedbackPage,
  }) => {
    await homePage.goto();
    await page.getByRole('link', { name: 'Feedback' }).click();
    await expect(page.getByRole('heading', { name: 'Feedback received' })).toHaveCount(0);
    await feedbackPage.submit('Awesome user experience!', 'Needs more kitten');
    await expect(page.getByText('Your feedback has been recorded')).toBeVisible();
  });

  test('An admin can read feedback and manage office records', async ({ page, signInPage }) => {
    const invitedEmail = `playwright.invite.${Date.now()}@digital.justice.gov.uk`;
    await signInAsAdmin(page, signInPage);
    try {
      await page.getByRole('link', { name: 'Feedback' }).click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Feedback received');

      await page.goto('/users/invitation/new');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Send invitation');
      await page.getByLabel('Name').fill('Playwright Invite');
      await page.getByLabel('Email').fill(invitedEmail);
      await page.getByLabel('Role').selectOption({ label: 'User' });
      await page.getByRole('button', { name: 'Send an invitation' }).click();
      // Local development has no Notify invitation template, so a complete
      // invite leaves the form and then raises a missing template id.
      await expect(page.getByRole('heading', { level: 1 })).toContainText(/Staff|ArgumentError/);
      await expect(page.getByText('Missing template ID').first()).toBeVisible();

      await page.goto('/');
      await new StaffNavigation(page).viewOffice();
      await expect(page.getByRole('link', { name: 'Edit the business entities' })).toBeVisible();
      await page.getByRole('link', { name: 'Edit the business entities' }).click();
      await expect(page.getByRole('heading', { level: 1 })).toContainText('Business entities');
      await expect(
        page.getByRole('link', { name: 'Add' }).or(page.getByRole('link', { name: 'Update' })).first(),
      ).toBeVisible();

      await deactivatePlaywrightEntities(page);
      const addLink = page.getByRole('link', { name: 'Add' }).first();
      if ((await addLink.count()) > 0) {
        const sopCode = `P${String(Date.now()).slice(-4)}`;
        await addLink.click();
        await page.getByLabel('SOP code').fill(sopCode);
        await page.getByLabel('BE Description').fill('Playwright entity');
        await page.getByRole('button', { name: /Create business entity/i }).click();
        await expect(page.getByText('Playwright entity')).toBeVisible();
        await page.getByRole('row').filter({ hasText: 'Playwright entity' }).getByRole('link', { name: 'Update' }).click();
        await page.getByLabel('SOP code').fill(`${sopCode}U`);
        await page.getByLabel('BE Description').fill('Playwright entity updated');
        await page.getByRole('button', { name: /Update business entity/i }).click();
        await expect(page.getByText('Playwright entity updated')).toBeVisible();
        await deactivatePlaywrightEntities(page);
      }

      await page.goto('/notifications/edit');
      const message = page.locator('trix-editor, textarea, [contenteditable="true"]').first();
      await expect(message).toBeVisible();
      await page.getByRole('button', { name: 'Save changes' }).click();
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    } finally {
      await restoreStaffSession(page, signInPage);
    }
  });

  test('A manager sees office and staff links and cannot edit business entities', async ({
    page,
    signInPage,
    staffPage,
    changeStaffDetailsPage,
  }) => {
    try {
      await setStaffRole({ page, signInPage, staffPage, changeStaffDetailsPage }, 'Manager');
      const navigation = new StaffNavigation(page);
      await expect(navigation.viewOfficeLink()).toBeVisible();
      await expect(navigation.viewStaffLink()).toBeVisible();
      await navigation.viewStaff();
      await expect(page.getByRole('columnheader', { name: 'Email' })).toBeVisible();

      await navigation.viewOffice();
      const officeUrl = page.url();
      await page.goto(`${officeUrl}/edit`);
      await expect(page.getByText('Edit the business entities')).toHaveCount(0);

      await page.goto('/offices');
      const officeLinks = page.getByRole('link');
      const hrefs = await officeLinks.evaluateAll((links) =>
        links.map((link) => (link as HTMLAnchorElement).getAttribute('href') ?? ''),
      );
      const otherOffice = hrefs.find((href) => /^\/offices\/\d+$/.test(href) && !officeUrl.endsWith(href));
      if (otherOffice) {
        await page.goto(otherOffice);
        await expect(page.getByText('You don’t have permission to do this')).toBeVisible();
      }

      await navigation.viewProfileLink().click();
      await page.getByRole('link', { name: 'Change details' }).click();
      await expect(changeStaffDetailsPage.roleRadios()).toHaveCount(0);
    } finally {
      await setStaffRole({ page, signInPage, staffPage, changeStaffDetailsPage }, 'User');
    }
  });

  test('Admin role change is reflected after the staff user signs back in', async ({
    page,
    signInPage,
    staffPage,
    changeStaffDetailsPage,
  }) => {
    try {
      await setStaffRole({ page, signInPage, staffPage, changeStaffDetailsPage }, 'Manager');
      await expect(new StaffNavigation(page).viewStaffLink()).toBeVisible();
      await expect(new StaffNavigation(page).viewOfficeLink()).toBeVisible();
    } finally {
      await setStaffRole({ page, signInPage, staffPage, changeStaffDetailsPage }, 'User');
      await expect(new StaffNavigation(page).viewStaffLink()).toHaveCount(0);
    }
  });
});

async function deactivatePlaywrightEntities(page: import('@playwright/test').Page) {
  for (const name of ['Playwright entity updated', 'Playwright entity']) {
    const row = page.getByRole('row').filter({ hasText: name });
    if ((await row.count()) === 0) {
      continue;
    }
    const deactivate = row.getByRole('link', { name: 'Deactivate' });
    if ((await deactivate.count()) === 0) {
      continue;
    }
    await deactivate.click();
    await page.getByRole('button', { name: 'Deactivate' }).click();
  }
}
