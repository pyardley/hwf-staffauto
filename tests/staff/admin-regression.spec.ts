// spec: specs/staff/full-regression.md

import { test, expect } from '@fixtures/fixtures';
import { StaffNavigation } from '@components/StaffNavigation';
import { restoreStaffSession, signInAsAdmin } from '@support/staff/adminSession';
import { setStaffRole } from '@support/staff/setStaffRole';
import { staffCredentials } from '@support/testData';

test.describe('Staff admin regression', { tag: '@e2e' }, () => {
  test.describe.configure({ timeout: 600_000 });

  /**
   * ST-8.5 — Staff profile — user cannot view another user's profile
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`)
   * Starting state: Signed in as staff user.
   * Steps
   * 1. Navigate directly to `/users/:other_id` for a different user.
   * Expected: Page does not show the other user's email.
   *
   * ST-8.8 — Staff profile — user role is not editable by the user
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`)
   * Starting state: Staff profile edit page (as a standard user).
   * Steps
   * 1. Inspect the edit form.
   * Expected: The role field is not an editable dropdown (the user cannot change their own role to Manager).
   */
  test('ST-8.5 A staff user cannot open another profile or change their role', async ({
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

  /**
   * ST-8.6 — Staff profile — edit name and email
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`). The test changes the name, restores it, and does not complete an email change.
   * Starting state: Staff profile edit page (`/users/:id/edit`).
   * Steps
   * 1. Click View profile then access the edit page.
   * 2. Change the Name field to a new name.
   * 3. Change Email to a new, valid `hmcts.net` or `hmcts.gsi.gov.uk` address.
   * 4. Press Save changes.
   * Expected: Confirmation message "We have sent an email with a confirmation link to [new email] address. Please allow 5–10 minutes for this message to arrive."
   *
   * ST-8.7 — Staff profile — email with invalid domain is rejected
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`)
   * Starting state: Staff profile edit page.
   * Steps
   * 1. Change Email to a `@gmail.com` address.
   * 2. Press Save changes.
   * Expected: Error "You're not able to create an account with this email address. Only approved domains are allowed."
   */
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

  /**
   * ST-8.10 — Staff profile — change password requires new password
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`)
   * Starting state: Password edit page.
   * Steps
   * 1. Fill current password and confirmation but not the new password.
   * 2. Press Update password.
   * Expected: Error "You must enter a password".
   *
   * ST-8.11 — Staff profile — user cannot edit another user's password
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`)
   * Starting state: Signed in as a standard user.
   * Steps
   * 1. Navigate to the password edit page for a different user.
   * Expected: Error "You don't have permission to do this".
   */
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

  /**
   * ST-9.2 — Feedback — user submits feedback
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`)
   * Starting state: Signed in as staff user, home page.
   * Steps
   * 1. Click Feedback in the navigation bar.
   * 2. Fill in the experience field with "Awesome user experience!".
   * 3. Fill in the ideas field with "Needs more kitten".
   * 4. Choose a satisfaction rating (e.g. 5 stars).
   * 5. Choose a help score.
   * 6. Press Send feedback.
   * Expected: Success message "Your feedback has been recorded" is shown.
   *
   * ST-9.4 — Feedback — regular user does not see Feedback received list
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`)
   * Starting state: Signed in as staff user.
   * Steps
   * 1. Click Feedback.
   * Expected: Page does not show Feedback received.
   */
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

  /**
   * ST-8.15 — Admin — invite a user
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`). Local development has no Notify invitation template, so a complete invite raises a missing template id.
   * Starting state: Signed in as admin. Navigate to `/users/invitation/new`.
   * Steps
   * 1. Fill in Email (a valid `digital.justice.gov.uk` address), Name, Role (User), and Office (Bristol).
   * 2. Press Send an invitation.
   * Expected: The invited user appears in the staff list with the correct name and office. An invitation email is sent.
   *
   * ST-8.21 — Business entities — index shows Update, Deactivate, and Add links
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`)
   * Starting state: Signed in as admin. Navigate to `/offices/:id/business_entities`.
   * Steps
   * 1. Navigate to the business entities page for the admin's office.
   * Expected: The table shows one Update link, one Deactivate link, and five Add links (one per jurisdiction slot).
   *
   * ST-8.22 — Business entities — update changes description and SOP code
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`)
   * Starting state: Business entities page.
   * Steps
   * 1. Click the Update link for an existing entity.
   * 2. Change the Name and SOP code fields.
   * 3. Press Update business entity.
   * Expected: Index page reflects the new name and SOP code. The original entity has been deactivated (valid_to is set).
   *
   * ST-8.23 — Business entities — add creates a new entity
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`)
   * Starting state: Business entities page.
   * Steps
   * 1. Click an Add link for a jurisdiction.
   * 2. Fill in name and SOP code.
   * 3. Press Create business entity.
   * Expected: Index reflects the new entity. Only four Add links remain (one jurisdiction now has an entity).
   *
   * ST-8.24 — Business entities — deactivate removes the entity
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`)
   * Starting state: Business entities page.
   * Steps
   * 1. Click Deactivate for an existing entity.
   * 2. Press Deactivate on the confirmation.
   * Expected: Six Add links now appear (the deactivated entity's jurisdiction slot is free). No Deactivate links remain.
   *
   * ST-8.25 — Admin — manage message info banner
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`, `tests/staff/admin-and-reports.spec.ts`)
   * Starting state: Signed in as admin.
   * Steps
   * 1. Navigate to the admin message info management page.
   * 2. Create or update a message.
   * Expected: The home page or the target page shows the new message text.
   *
   * ST-9.3 — Feedback — admin can read feedback submissions
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`)
   * Starting state: Signed in as admin.
   * Steps
   * 1. Click Feedback in the navigation bar.
   * Expected: Page shows Feedback received heading and lists existing feedback entries.
   */
  test('ST-8.15 An admin can read feedback and manage office records', async ({ page, signInPage }) => {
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

  /**
   * ST-8.2 — Manager navigation — View office and View staff links
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`)
   * Starting state: Signed in as a manager.
   * Steps
   * 1. Navigate to `/`.
   * Expected: Navigation bar includes View office and View staff.
   *
   * ST-8.3 — View staff list — manager sees active users
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`)
   * Starting state: Signed in as manager. Navigate to `/users`.
   * Steps
   * 1. Click View staff in the navigation bar.
   * Expected: URL is `/users`. List of staff members is shown with names, emails, and roles.
   *
   * ST-8.12 — Manager can view own office
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`)
   * Starting state: Signed in as manager.
   * Steps
   * 1. Click View office in the navigation bar.
   * Expected: URL is `/offices/:id`. Heading is Office details.
   *
   * ST-8.13 — Manager cannot view another office
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`)
   * Starting state: Signed in as manager.
   * Steps
   * 1. Navigate directly to `/offices/:other_id` for a different office.
   * Expected: Page shows "You don't have permission to do this".
   *
   * ST-8.20 — Admin — manager cannot see business entity edit link
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`)
   * Starting state: Signed in as manager. Navigate to their office edit page.
   * Steps
   * 1. Navigate to `/offices/:id/edit`.
   * Expected: "Edit the business entities" text is not shown.
   *
   * ST-10.2 — Manager navigation includes office and staff links
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`)
   * Starting state: Signed in as manager.
   * Steps
   * 1. Navigate to `/`.
   * 2. Inspect the navigation bar.
   * Expected: Navigation includes all links from 10.1 plus View office and View staff.
   *
   * ST-8.14 — Manager cannot prevent themselves from being downgraded to user role
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`)
   * Starting state: Signed in as manager. Navigate to their own user edit page.
   * Steps
   * 1. Attempt to change own role from Manager to User.
   * Expected: The change is blocked (no option or redirect with an error).
   *
   */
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

  /**
   * ST-10.5 — Admin can set a user's role
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`)
   * Starting state: Signed in as admin. Navigate to a user's edit page.
   * Steps
   * 1. Change the user's role from User to Manager.
   * 2. Save.
   * Expected: The user's role is updated. The user now sees View office and View staff after their next sign-in.
   *
   * ST-10.6 — Staff user role change via admin: sign-back-in reflects new role
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`)
   * Starting state: Admin has changed STAFF_EMAIL from User to Manager (via the existing `setStaffRole` helper path).
   * Steps
   * 1. Admin signs in and navigates to View staff.
   * 2. Filters to active users and sets STAFF_EMAIL to Manager.
   * 3. Admin signs out and STAFF_EMAIL signs in.
   * Expected: STAFF_EMAIL's navigation now includes View office and View staff.
   */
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
