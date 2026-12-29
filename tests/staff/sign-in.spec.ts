import { test, expect } from '@fixtures/fixtures';
import { staffCredentials } from '@support/testData';

test.describe('staff sign in', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  // ST-1.2

  test('ST-1.2 staff user can sign in', { tag: ['@smoke', '@e2e'] }, async ({ page, signInPage }) => {
    const { email, password } = staffCredentials();
    await signInPage.goto();
    await signInPage.signIn(email, password);
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('link', { name: 'Sign out' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Start now' })).toBeVisible();
  });
});
