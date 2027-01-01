import { test, expect } from '@fixtures/fixtures';

test.describe('Staff support pages', { tag: '@e2e' }, () => {
  // ST-7.26

  test('ST-7.26 Old scheme templates opens the letter page', async ({ page, homePage }) => {
    await homePage.goto();
    await page.getByRole('link', { name: 'Old scheme templates' }).click();
    await expect(page).toHaveURL(/\/letter_templates/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Old scheme letters');
  });

  // ST-7.27

  test('ST-7.27 Accessibility statement opens from the footer', async ({ page, homePage }) => {
    await homePage.goto();
    await page.getByRole('link', { name: 'Accessibility statement' }).click();
    await expect(page).toHaveURL(/\/accessibility_statement/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Accessibility statement for Help with Fees (staff service)',
    );
  });

  // ST-7.28

  test('ST-7.28 Pending benefit applications page renders', async ({ page, homePage }) => {
    await homePage.goto();
    await page.goto('/dwp_failed_applications');
    await expect(page.getByRole('heading', { name: 'Pending benefit applications' })).toBeVisible();
    const pending = page.getByRole('link', { name: 'Pending applications to be processed' });
    await homePage.goto();
    if (await pending.isVisible()) {
      await pending.click();
      await expect(page).toHaveURL(/\/dwp_failed_applications/);
    }
  });
});
