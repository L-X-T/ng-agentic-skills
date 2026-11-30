import { expect, test } from '@playwright/test';

// The starter screen. These tests only use roles, names and test ids, so they hold for every design system.
test.describe('starter screen', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('shows the app title in the tab, the header and the page heading', async ({ page }) => {
    await expect(page).toHaveTitle('Tpl App Title');
    await expect(page.getByRole('banner')).toContainText('Tpl App Title');
    await expect(page.getByRole('heading', { level: 1, name: 'Tpl App Title' })).toBeVisible();
  });

  test('updates the view on a click without zone.js', async ({ page }) => {
    await expect(page.getByTestId('count')).toHaveText('0');

    await page.getByRole('button', { name: 'Count up' }).click();

    await expect(page.getByTestId('count')).toHaveText('1');
  });

  test('switches to dark mode', async ({ page }) => {
    const body = page.locator('body');
    const darkMode = page.getByRole('button', { name: 'Dark mode' });
    const lightBackground = await body.evaluate((element) => getComputedStyle(element).backgroundColor);

    await darkMode.click();

    await expect(darkMode).toHaveAttribute('aria-pressed', 'true');
    await expect(body).not.toHaveCSS('background-color', lightBackground);
  });
});
