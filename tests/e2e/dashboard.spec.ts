import { test, expect } from '@playwright/test';

test.describe('Dashboard Page', () => {
  test('should redirect to login if not authenticated', async ({ page }) => {
    await page.goto('/dashboard');

    // Should be redirected to login with redirect param
    await expect(page).toHaveURL(/\/login\?redirect=/);
  });
});

test.describe('Room Creation Page', () => {
  test('should redirect to login if not authenticated', async ({ page }) => {
    await page.goto('/room/create');

    // Should be redirected to login
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe('Room Page', () => {
  test('should redirect to login if not authenticated', async ({ page }) => {
    // Any room code (valid or invalid) redirects unauthenticated users to login
    await page.goto('/room/ABC123');

    // Should be redirected to login
    await expect(page).toHaveURL(/\/login/);
  });

  test('should redirect to login for invalid room code when not authenticated', async ({
    page,
  }) => {
    // Even invalid room codes redirect to login first (auth check happens before room lookup)
    await page.goto('/room/INVALID');

    // Should be redirected to login
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe('404 Page', () => {
  test('should display 404 page for invalid routes', async ({ page }) => {
    await page.goto('/this-page-does-not-exist');

    await expect(page.getByText('404')).toBeVisible();
    await expect(page.getByRole('link', { name: /Back to Home/i })).toBeVisible();
  });

  test('should navigate back to home from 404', async ({ page }) => {
    await page.goto('/invalid-route');

    await page.getByRole('link', { name: /Back to Home/i }).click();

    await expect(page).toHaveURL('/');
  });
});
