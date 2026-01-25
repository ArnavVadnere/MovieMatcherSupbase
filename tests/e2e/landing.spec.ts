import { test, expect } from '@playwright/test';

test.describe('Landing Page', () => {
  test('should display the landing page correctly', async ({ page }) => {
    await page.goto('/');

    // Check main heading
    await expect(page.getByRole('heading', { name: /MovieMatcher/i })).toBeVisible();

    // Check tagline
    await expect(page.getByText(/Stop arguing about what to watch/i)).toBeVisible();

    // Check CTA button
    await expect(page.getByRole('link', { name: /Get Started/i })).toBeVisible();

    // Check features section
    await expect(page.getByText(/How it works/i)).toBeVisible();
    await expect(page.getByText(/Create a Room/i)).toBeVisible();
    await expect(page.getByText(/Swipe Together/i)).toBeVisible();
    await expect(page.getByText(/Find Your Match/i)).toBeVisible();
  });

  test('should navigate to login page when clicking Get Started', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('link', { name: /Get Started/i }).click();

    await expect(page).toHaveURL('/login');
  });
});

test.describe('Login Page', () => {
  test('should display the login page correctly', async ({ page }) => {
    await page.goto('/login');

    // Check heading
    await expect(page.getByText(/Welcome back/i)).toBeVisible();

    // Check Google sign-in button
    await expect(page.getByRole('button', { name: /Continue with Google/i })).toBeVisible();

    // Check back link
    await expect(page.getByRole('link', { name: /Back to home/i })).toBeVisible();
  });

  test('should navigate back to home page', async ({ page }) => {
    await page.goto('/login');

    await page.getByRole('link', { name: /Back to home/i }).click();

    await expect(page).toHaveURL('/');
  });
});
