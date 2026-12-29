
import { test, expect } from '@fixtures/fixtures';
import { StaffNavigation } from '@components/StaffNavigation';
import { restoreStaffSession, signInAsAdmin } from '@support/staff/adminSession';
import { setStaffRole } from '@support/staff/setStaffRole';
import {
  createThrowawayUser,
  newThrowawayUser,
  removeThrowawayUser,
  softDeleteThrowawayUser,
} from '@support/staff/throwawayUser';
import { staffCredentials } from '@support/testData';

test.describe('Staff admin regression', { tag: '@e2e' }, () => {
  test.describe.configure({ timeout: 600_000 });

  // ST-8.5

  // ST-8.8

  test('ST-8.5 A staff user cannot open another profile or change their role', async ({
    page,
    homePage,
    changeStaffDetailsPage,
    signInPage,
  }) => {
    await signInAsAdmin(page, signInPage);
    await page.goto('/users');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Staff');
    const otherRow = page
      .getByRole('row')
      .filter({ has: page.getByRole('link', { name: /@/ }) })
      .filter({ hasNotText: staffCredentials().email })
      .first();
    const otherPath = await otherRow.getByRole('link').first().getAttribute('href');
    if (!otherPath) {
      throw new Error('No other staff profile link on the staff list');
    }
    await restoreStaffSession(page, signInPage);

    await homePage.goto();
    const navigation = new StaffNavigation(page);
    await navigation.viewProfileLink().click();
    await page.getByRole('link', { name: 'Change details' }).click();
    await expect(changeStaffDetailsPage.roleRadios()).toHaveCount(0);

    await page.goto(otherPath);
    await expect(page.getByText('You don’t have permission to do this')).toBeVisible();
  });

  // ST-8.6

  // ST-8.7

  test('ST-8.6 A staff user can change their name and an invalid email is rejected', async ({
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

  // ST-8.10

  // ST-8.11

  test('ST-8.10 Password change requires a new password and another user is refused', async ({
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

  // ST-9.2

  // ST-9.4

  test('ST-9.2 A staff user can submit feedback and does not see the received list', async ({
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

  // ST-8.15

  test('ST-8.15 An admin can invite a user', async ({ page, signInPage }) => {
    const invitedEmail = `playwright.invite.${Date.now()}@digital.justice.gov.uk`;
    await signInAsAdmin(page, signInPage);
    try {
      await page.goto('/users/invitation/new');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Send invitation');
      await page.getByLabel('Name').fill('Playwright Invite');
      await page.getByLabel('Email').fill(invitedEmail);
      await page.getByLabel('Role').selectOption({ label: 'User' });
      await page.getByRole('button', { name: 'Send an invitation' }).click();
      const missingTemplate = page.getByText('Missing template ID').first();
      const staffList = page.getByRole('heading', { level: 1, name: 'Staff' });
      await expect(missingTemplate.or(staffList)).toBeVisible();
      test.skip(
        await missingTemplate.isVisible(),
        'Local Notify has no invitation template, so a complete invite raises a missing template id',
      );
      await expect(page.getByText(invitedEmail)).toBeVisible();
    } finally {
      await restoreStaffSession(page, signInPage);
    }
  });

  // ST-8.15

  // ST-8.21

  // ST-8.22

  // ST-8.23

  // ST-8.24

  // ST-8.25

  // ST-9.3

  test('ST-8.25 An admin can read feedback, manage office records, and change the banner', async ({ page, signInPage }) => {
    await signInAsAdmin(page, signInPage);
    try {
      await page.getByRole('link', { name: 'Feedback' }).click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Feedback received');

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
      const message = page.locator('trix-editor');
      await expect(message).toBeVisible();
      const originalMessage = (await message.innerText()).trim();
      const showOnHome = page.getByLabel('Show on admin homepage');
      const originallyShown = await showOnHome.isChecked();
      const marker = `Playwright banner ${Date.now()}`;
      await message.click();
      await page.keyboard.press('Control+A');
      await page.keyboard.type(marker);
      await showOnHome.check();
      await page.getByRole('button', { name: 'Save changes' }).click();
      await expect(page.getByText('Your changes have been saved.')).toBeVisible();
      await page.goto('/');
      await expect(page.getByText(marker)).toBeVisible();

      await page.goto('/notifications/edit');
      await message.click();
      await page.keyboard.press('Control+A');
      await page.keyboard.type(originalMessage);
      if (originallyShown) {
        await showOnHome.check();
      } else {
        await showOnHome.uncheck();
      }
      await page.getByRole('button', { name: 'Save changes' }).click();
      await expect(page.getByText('Your changes have been saved.')).toBeVisible();
    } finally {
      await restoreStaffSession(page, signInPage);
    }
  });

  // ST-8.2

  // ST-8.3

  // ST-8.12

  // ST-8.13

  // ST-8.20

  // ST-10.2

  // ST-8.14

  test('ST-8.2 A manager sees office and staff links and cannot edit business entities', async ({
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

  // ST-10.5

  // ST-10.6

  test('ST-10.5 Admin role change is reflected after the staff user signs back in', async ({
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

  // ST-8.9
  test('ST-8.9 A staff user can change their password', async ({ page, signInPage }) => {
    const user = newThrowawayUser();
    const nextPassword = `${user.password}Next`;
    await createThrowawayUser(user);
    try {
      await page.context().clearCookies();
      await signInPage.goto();
      await signInPage.signIn(user.email, user.password);
      await expect(page.getByRole('button', { name: 'Start now' })).toBeVisible();
      await new StaffNavigation(page).viewProfileLink().click();
      await page.getByRole('link', { name: 'Change your password' }).click();
      await page.getByLabel('Current password').fill(user.password);
      await page.getByLabel(/^New password/).fill(nextPassword);
      await page.getByLabel('Confirm new password').fill(nextPassword);
      await page.getByRole('button', { name: 'Update password' }).click();
      await expect(page.getByText('Your account has been updated successfully.')).toBeVisible();
      await new StaffNavigation(page).signOut();
      await signInPage.signIn(user.email, nextPassword);
      await expect(page.getByRole('button', { name: 'Start now' })).toBeVisible();
    } finally {
      await restoreStaffSession(page, signInPage);
      await removeThrowawayUser(user.email);
    }
  });

  // ST-8.16
  test('ST-8.16 Inviting a previously deleted user shows a warning', async ({ page, signInPage }) => {
    const user = newThrowawayUser();
    await createThrowawayUser(user);
    await softDeleteThrowawayUser(user.email);
    await signInAsAdmin(page, signInPage);
    try {
      await page.goto('/users/invitation/new');
      await page.getByLabel('Name').fill(user.name);
      await page.getByLabel('Email').fill(user.email);
      await page.getByLabel('Role').selectOption({ label: 'User' });
      await page.getByRole('button', { name: 'Send an invitation' }).click();
      await expect(page.getByText('That user has previously been deleted')).toBeVisible();
    } finally {
      await restoreStaffSession(page, signInPage);
      await removeThrowawayUser(user.email);
    }
  });

  // ST-8.17
  test('ST-8.17 An admin can remove a staff member', async ({ page, signInPage }) => {
    const user = newThrowawayUser();
    await createThrowawayUser(user);
    await signInAsAdmin(page, signInPage);
    try {
      await page.goto('/users');
      await page.getByRole('row').filter({ hasText: user.email }).getByRole('link', { name: user.name }).click();
      page.once('dialog', (dialog) => dialog.accept());
      await page.getByRole('link', { name: 'Remove staff member' }).click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Staff');
      await expect(page.getByText(user.email)).toHaveCount(0);
    } finally {
      await restoreStaffSession(page, signInPage);
      await removeThrowawayUser(user.email);
    }
  });

  // ST-8.18
  test('ST-8.18 An admin can transfer a staff member to another office', async ({
    page,
    signInPage,
    changeStaffDetailsPage,
  }) => {
    const user = newThrowawayUser();
    await createThrowawayUser(user);
    await signInAsAdmin(page, signInPage);
    try {
      await page.goto('/users');
      await page.getByRole('row').filter({ hasText: user.email }).getByRole('link', { name: 'Change details' }).click();
      const office = changeStaffDetailsPage.officeSelect();
      const currentOffice = await office.inputValue();
      const nextOffice = await office.locator('option').evaluateAll(
        (options, selected) =>
          options
            .map((option) => (option as HTMLOptionElement).value)
            .find((value) => value && value !== selected) ?? '',
        currentOffice,
      );
      if (!nextOffice) {
        throw new Error('No other office is available for the transfer');
      }
      const nextOfficeName = (
        await office.locator('option').evaluateAll(
          (options, value) =>
            options.find((option) => (option as HTMLOptionElement).value === value)?.textContent ?? '',
          nextOffice,
        )
      ).trim();
      await office.selectOption(nextOffice);
      await changeStaffDetailsPage.save();
      await expect(page.getByText('User updated.')).toBeVisible();
      await expect(page.getByRole('row', { name: /^Office/ })).toContainText(nextOfficeName);
    } finally {
      await restoreStaffSession(page, signInPage);
      await removeThrowawayUser(user.email);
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
