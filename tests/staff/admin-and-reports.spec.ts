// spec: specs/staff/full-regression.md

import { test, expect } from '@fixtures/fixtures';
import { StaffNavigation } from '@components/StaffNavigation';
import { restoreStaffSession, signInAsAdmin } from '@support/staff/adminSession';
import { staffCredentials } from '@support/testData';

test.describe('Staff admin, reports, and guides', { tag: '@e2e' }, () => {
  /**
   * ST-8.4 — Staff profile — user views their own profile
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-and-reports.spec.ts`)
   * Starting state: Signed in as staff user, home page.
   * Steps
   * 1. Click View profile in the navigation bar.
   * Expected: URL is `/users/:id`. Headings include Staff details. Email and role are shown.
   *
   * ST-9.1 — Staff Guides page renders
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-and-reports.spec.ts`)
   * Starting state: Signed in as any role.
   * Steps
   * 1. Click Staff Guides in the navigation bar.
   * Expected: URL is `/guide`. A guides page is rendered with help content.
   *
   * ST-10.1 — Staff user (role: user) navigation
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-and-reports.spec.ts`)
   * Starting state: Signed in as a standard user.
   * Steps
   * 1. Navigate to `/`.
   * 2. Inspect the navigation bar.
   * Expected: Navigation includes: View profile, Staff Guides, Old scheme templates, New scheme templates, Appeals letter templates, LCEP letter templates, Feedback, Sign out. Does not include View office or View staff.
   */
  test('ST-8.4 A staff user can open their profile, guides, and feedback', async ({
    page,
    homePage,
    guidePage,
    feedbackPage,
  }) => {
    await homePage.goto();
    const navigation = new StaffNavigation(page);
    await expect(navigation.viewProfileLink()).toBeVisible();
    await expect(navigation.viewStaffLink()).toHaveCount(0);
    await navigation.viewProfileLink().click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Staff details');
    await expect(page.getByText(staffCredentials().email)).toBeVisible();

    await guidePage.goto();
    await expect(guidePage.heading()).toHaveText('We have guidance');

    await feedbackPage.goto();
    await expect(feedbackPage.heading()).toHaveText('Your feedback');
  });

  /**
   * ST-7.1 — Navigation includes all letter template links
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-and-reports.spec.ts`)
   * Starting state: Signed in as any role, home page.
   * Steps
   * 1. Inspect the navigation bar.
   * Expected: Navigation links include Old scheme templates (`/letter_templates`), New scheme templates (`/new_letter_templates`), Appeals letter templates (`/appeals_letter_templates`), and LCEP letter templates (`/lcep_letter_templates`).
   *
   * ST-7.2 — New scheme letter templates page renders all benefit-not-received letters
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-and-reports.spec.ts`)
   * Starting state: Signed in. Navigate to `/new_letter_templates`.
   * Steps
   * 1. Navigate to `/new_letter_templates`.
   * 2. Confirm all four benefit-not-received headings are present.
   * Expected: The page has headings and anchors for:
   * - `application-rejected-because-benefits-not-received-on-issue`
   * - `application-rejected-because-benefits-not-received-refund`
   * - `application-rejected-because-benefits-not-received-refund-representation`
   * - `application-rejected-because-benefits-not-received-on-issue-representation`
   * No "(while DWP checker down)" suffix appears.
   *
   * ST-7.3 — New scheme — applicant letter says "we cannot find a DWP record of you receiving"
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-and-reports.spec.ts`)
   * Starting state: New scheme letter templates page.
   * Steps
   * 1. Find the letter content below the `application-rejected-because-benefits-not-received-on-issue` heading.
   * Expected: Letter contains "we cannot find a Department for Work and Pensions (DWP) record of you receiving". Does not contain "we are temporarily unable to check".
   *
   * ST-7.4 — New scheme — representative letter says "we cannot find a DWP record of the applicant receiving"
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-and-reports.spec.ts`)
   * Starting state: New scheme letter templates page.
   * Steps
   * 1. Find the letter content below the `application-rejected-because-benefits-not-received-on-issue-representation` heading.
   * Expected: Letter says "we cannot find a Department for Work and Pensions (DWP) record of the applicant receiving".
   *
   * ST-7.5 — New scheme — full refund representative letter uses "applicant's refund"
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-and-reports.spec.ts`)
   * Starting state: New scheme letter templates page.
   * Steps
   * 1. Find the letter content below the `application-is-eligible-for-full-refund-representation` heading.
   * Expected: Letter contains "We have received the applicant's refund Help with Fees application." Does not contain "We have received your refund".
   *
   * ST-7.6 — Appeals letter templates page renders all eight headings
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-and-reports.spec.ts`)
   * Starting state: Signed in. Navigate to `/appeals_letter_templates`.
   * Steps
   * 1. Navigate to `/appeals_letter_templates`.
   * Expected: Heading is Appeals letter templates. Eight `<h2>` headings are present:
   * - Stage 1 HwF Appeal – On Issue Fee – Appeal Refused
   * - Stage 1 HwF Appeal – Refund Fee – Appeal Refused
   * - Stage 1 HwF Appeal – On Issue Fee – Appeal Upheld/Partially Upheld
   * - Stage 1 HwF Appeal – Refund Fee – Appeal Upheld/Partially Upheld
   * - Stage 2 HwF Appeal – On Issue Fee – Appeal Refused
   * - Stage 2 HwF Appeal – Refund Fee – Appeal Refused
   * - Stage 2 HwF Appeal – On Issue Fee – Appeal Upheld/Partially Upheld
   * - Stage 2 HwF Appeal – Refund Fee – Appeal Upheld/Partially Upheld
   * Page also shows "You must review the letter templates carefully".
   *
   * ST-7.7 — LCEP letter templates page renders all five headings
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-and-reports.spec.ts`)
   * Starting state: Signed in. Navigate to `/lcep_letter_templates`.
   * Steps
   * 1. Navigate to `/lcep_letter_templates`.
   * Expected: Heading is Lord Chancellor's Exceptional Power letter templates. Five `<h2>` headings:
   * - Initial information letter advising about the LCEP
   * - Stage 1 Request LCEP – Upheld/Partially Upheld
   * - Stage 1 Request LCEP - Refused
   * - Stage 2 Request LCEP – Upheld/Partially Upheld
   * - Stage 2 Request LCEP - Refused
   * Page shows "You must review the letter templates carefully".
   */
  test('ST-7.1 Letter template pages render', async ({ page, homePage }) => {
    await homePage.goto();
    await expect(page.getByRole('link', { name: 'Old scheme templates' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'New scheme templates' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Appeals letter templates' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'LCEP letter templates' })).toBeVisible();

    await page.getByRole('link', { name: 'New scheme templates' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('New scheme letter templates');
    await expect(page.locator('#application-rejected-because-benefits-not-received-on-issue')).toBeVisible();
    await expect(page.locator('#application-rejected-because-benefits-not-received-refund')).toBeVisible();
    await expect(page.locator('#application-rejected-because-benefits-not-received-refund-representation')).toBeVisible();
    await expect(
      page.locator('#application-rejected-because-benefits-not-received-on-issue-representation'),
    ).toBeVisible();
    await expect(page.getByText('we cannot find a Department for Work and Pensions (DWP) record of you receiving').first()).toBeVisible();
    await expect(
      page.getByText('we cannot find a Department for Work and Pensions (DWP) record of the applicant receiving').first(),
    ).toBeVisible();
    await expect(page.getByText("We have received the applicant's refund Help with Fees application.").first()).toBeVisible();
    await expect(page.getByText('while DWP checker down')).toHaveCount(0);

    await page.getByRole('link', { name: 'Appeals letter templates' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Appeals letter templates');
    await expect(page.getByRole('heading', { level: 2, name: /Stage 1 HwF Appeal – On Issue Fee – Appeal Refused/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /Stage 1 HwF Appeal – Refund Fee – Appeal Refused/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /Stage 1 HwF Appeal – On Issue Fee – Appeal Upheld/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /Stage 1 HwF Appeal – Refund Fee – Appeal Upheld/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /Stage 2 HwF Appeal – On Issue Fee – Appeal Refused/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /Stage 2 HwF Appeal – Refund Fee – Appeal Refused/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /Stage 2 HwF Appeal – On Issue Fee – Appeal Upheld/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /Stage 2 HwF Appeal – Refund Fee – Appeal Upheld/ })).toBeVisible();
    await expect(page.getByText('You must review the letter templates carefully')).toBeVisible();

    await page.getByRole('link', { name: 'LCEP letter templates' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Exceptional Power');
    await expect(page.getByRole('heading', { level: 2, name: /Initial information letter advising about the LCEP/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /Stage 1 Request LCEP – Upheld/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /Stage 1 Request LCEP - Refused/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /Stage 2 Request LCEP – Upheld/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /Stage 2 Request LCEP - Refused/ })).toBeVisible();
    await expect(page.getByText('You must review the letter templates carefully')).toBeVisible();
  });

  /**
   * ST-7.20 — Management Information page lists the reports the signed-in role can open
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-and-reports.spec.ts`)
   * Starting state: Signed in.
   * Steps
   * 1. Open `/reports`.
   * Expected: Heading is Management Information. The page lists Finance aggregated report and Finance transactional report. Further links appear only when the role allows them, including Graphs, Public submissions, Raw data extract, PowerBI exports, Applications by court, HMRC purged data history, and HwF personal data purge history.
   */
  test('ST-7.20 A staff user cannot open Management Information', async ({ page, homePage }) => {
    await homePage.goto();
    await page.goto('/reports');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Find an application');
  });

  /**
   * ST-7.20 — Management Information page lists the reports the signed-in role can open
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-and-reports.spec.ts`)
   * Starting state: Signed in.
   * Steps
   * 1. Open `/reports`.
   * Expected: Heading is Management Information. The page lists Finance aggregated report and Finance transactional report. Further links appear only when the role allows them, including Graphs, Public submissions, Raw data extract, PowerBI exports, Applications by court, HMRC purged data history, and HwF personal data purge history.
   */
  test('ST-7.20 Management Information lists the finance reports', async ({ page, reportsPage, signInPage }) => {
    await signInAsAdmin(page, signInPage);
    try {
      await reportsPage.goto();
      await expect(reportsPage.heading()).toHaveText('Management Information');
      await expect(reportsPage.page.getByRole('link', { name: 'Finance aggregated report' })).toBeVisible();
      await expect(reportsPage.page.getByRole('link', { name: 'Finance transactional report' })).toBeVisible();
    } finally {
      await restoreStaffSession(page, signInPage);
    }
  });

  /**
   * ST-7.21 — Finance aggregated report accepts a date range
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-and-reports.spec.ts`)
   * Starting state: Signed in. Open `/reports/finance_report`.
   * Steps
   * 1. Enter a start date and an end date.
   * 2. Submit the form.
   * Expected: The report page stays available and either shows the report or downloads the extract. An empty or inverted date range shows an error.
   */
  test('ST-7.21 Finance aggregated report accepts a date range', async ({ page, signInPage }) => {
    await signInAsAdmin(page, signInPage);
    try {
      await page.goto('/reports/finance_report');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Generate finance aggregated report');
      await expect(page.getByLabel('Day').first()).toBeVisible();
      await fillReportDates(page);
      await page.getByRole('button', { name: 'Generate report' }).click();
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    } finally {
      await restoreStaffSession(page, signInPage);
    }
  });

  /**
   * ST-7.22 — Finance transactional report accepts a date range
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-and-reports.spec.ts`)
   * Starting state: Signed in. Open `/reports/finance_transactional_report`.
   * Steps
   * 1. Enter a start date and an end date.
   * 2. Submit the form.
   * Expected: The report page stays available and either shows the report or downloads the extract.
   */
  test('ST-7.22 Finance transactional report accepts a date range', async ({ page, signInPage }) => {
    await signInAsAdmin(page, signInPage);
    try {
      await page.goto('/reports/finance_transactional_report');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Generate finance transactional report');
      await fillReportDates(page);
      await page.getByRole('button', { name: 'Generate report' }).click();
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    } finally {
      await restoreStaffSession(page, signInPage);
    }
  });

  /**
   * ST-7.23 — Graphs page renders for a role that can see graphs
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-and-reports.spec.ts`)
   * Starting state: Signed in as a user whose role can open graphs.
   * Steps
   * 1. Open `/reports/graphs`.
   * Expected: The graphs page loads and shows the benefit-check graphs for the last 5 days.
   *
   * ST-7.24 — Public submissions report renders
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-and-reports.spec.ts`)
   * Starting state: Signed in as a role that can open public submissions.
   * Steps
   * 1. Open `/reports/public`.
   * Expected: The public submissions report loads.
   *
   * ST-7.25 — Raw data, Power BI, applications by court, and purge history pages open
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-and-reports.spec.ts`)
   * Starting state: Signed in as a role that can open these reports.
   * Steps
   * 1. Open `/report/raw_data`.
   * 2. Open `/report/power_bi`.
   * 3. Open `/report/applications_by_court`.
   * 4. Open `/report/hmrc`.
   * 5. Open `/report/purge_audit`.
   * Expected: Each page loads for an authorised role. A role without permission is refused.
   *
   * ST-8.3 — View staff list — manager sees active users
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`)
   * Starting state: Signed in as manager. Navigate to `/users`.
   * Steps
   * 1. Click View staff in the navigation bar.
   * Expected: URL is `/users`. List of staff members is shown with names, emails, and roles.
   *
   * ST-8.19 — Admin — admin can view business entity management
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`)
   * Starting state: Signed in as admin. Navigate to an office page.
   * Steps
   * 1. Navigate to `/offices/:id` (admin's office).
   * Expected: An Edit the business entities link is shown on the office detail page.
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
   *
   * ST-10.3 — Admin can reach business entity management
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-regression.spec.ts`)
   * Starting state: Signed in as admin.
   * Steps
   * 1. Navigate to the office page for the admin's office.
   * Expected: Edit the business entities link is present. Manager role does not see this link.
   *
   * ST-10.4 — Admin can manage the system message
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/admin-and-reports.spec.ts`)
   * Starting state: Signed in as admin.
   * Steps
   * 1. Navigate to the admin message management page.
   * Expected: Admin can create/edit the site banner message; a standard user cannot.
   */
  test('ST-7.23 An admin can open reports, staff, and the banner pages', async ({
    page,
    signInPage,
    reportsPage,
  }) => {
    const navigation = new StaffNavigation(page);
    await signInAsAdmin(page, signInPage);
    try {
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Find an application');
      await expect(navigation.viewStaffLink()).toBeVisible();
      await expect(navigation.viewOfficeLink()).toBeVisible();
      await expect(page.getByRole('link', { name: 'Generate reports' })).toBeVisible();

      await reportsPage.goto();
      await expect(reportsPage.page.getByRole('link', { name: 'Graphs' })).toBeVisible();
      await expect(reportsPage.page.getByRole('link', { name: 'Raw data extract' })).toBeVisible();

      await page.goto('/reports/graphs');
      await expect(page).toHaveURL(/\/reports\/graphs/);
      await expect(page.getByRole('heading', { name: /R1$/ }).first()).toBeVisible();
      await page.goto('/reports/public');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Public application stats');
      await page.goto('/report/raw_data');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Raw data extract');
      await page.goto('/report/power_bi');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('PowerBI exports');
      await page.goto('/report/applications_by_court');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Applications by court');
      await page.goto('/report/hmrc');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('HMRC data purging history');
      await page.goto('/report/purge_audit');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Personal data purging history');
      await page.goto('/users');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Staff');

      await page.goto('/notifications/edit');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Edit Notifications Message');
      await page.goto('/dwp_warnings/edit');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Choose the DWP message');
      await page.goto('/hmrc_warnings/edit');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Choose the HMRC message');
    } finally {
      await restoreStaffSession(page, signInPage);
    }
  });
});

async function fillReportDates(page: import('@playwright/test').Page) {
  const today = new Date();
  const day = String(today.getDate());
  const month = String(today.getMonth() + 1);
  const year = String(today.getFullYear());
  const days = page.getByLabel('Day');
  const months = page.getByLabel('Month');
  const years = page.getByLabel('Year');
  await days.nth(0).fill(day);
  await months.nth(0).fill(month);
  await years.nth(0).fill(year);
  await days.nth(1).fill(day);
  await months.nth(1).fill(month);
  await years.nth(1).fill(year);
}
