import { test, expect, Browser, BrowserContext } from '@playwright/test';
import { createTestUser, deleteTestUser, TestUserResult, cleanupTestUsers } from './helpers/supabase-admin';
import { authenticateContext } from './helpers/auth';

// Test user credentials
const TEST_HOST_EMAIL = 'e2e-test-host@example.com';
const TEST_MEMBER_EMAIL = 'e2e-test-member@example.com';
const TEST_PASSWORD = 'TestPassword123!';

test.describe('Room Matching Flow', () => {
  let user1: TestUserResult;
  let user2: TestUserResult;

  test.beforeAll(async () => {
    // Clean up any existing test users from previous failed runs
    await cleanupTestUsers([TEST_HOST_EMAIL, TEST_MEMBER_EMAIL]);

    // Create fresh test users
    user1 = await createTestUser(TEST_HOST_EMAIL, TEST_PASSWORD);
    user2 = await createTestUser(TEST_MEMBER_EMAIL, TEST_PASSWORD);
  });

  test.afterAll(async () => {
    // Clean up test users
    if (user1?.user?.id) {
      await deleteTestUser(user1.user.id);
    }
    if (user2?.user?.id) {
      await deleteTestUser(user2.user.id);
    }
  });

  test('two users can join a room and see each other in the lobby', async ({ browser }) => {
    // Create authenticated contexts for both users
    const ctx1 = await authenticateContext(browser, user1.session);
    const ctx2 = await authenticateContext(browser, user2.session);
    const page1 = await ctx1.newPage();
    const page2 = await ctx2.newPage();

    try {
      // User1 (Host): Navigate to create room page
      await page1.goto('/room/create');
      await expect(page1.getByRole('heading', { name: /Create a Room/i })).toBeVisible();

      // User1: Select Netflix as streaming platform
      await page1.getByText('Netflix').click();

      // User1: Create the room
      await page1.getByRole('button', { name: /Create Room/i }).click();

      // User1: Wait for redirect to room page
      await page1.waitForURL(/\/room\/[A-Z0-9]+/, { timeout: 15000 });

      // Extract room code from URL
      const roomUrl = page1.url();
      const roomCode = roomUrl.split('/room/')[1];
      expect(roomCode).toMatch(/^[A-Z0-9]+$/);

      // Verify User1 sees the room lobby with the room code
      await expect(page1.getByText(roomCode)).toBeVisible();

      // User2: Join the room via the room code URL
      await page2.goto(`/room/${roomCode}`);

      // User2: Should see the room lobby
      await expect(page2.getByText(roomCode)).toBeVisible({ timeout: 10000 });

      // User1: Should see the second member appear in the lobby
      // The member's display name is the email prefix (e2e-test-member)
      await expect(page1.getByText(/e2e-test-member/i)).toBeVisible({ timeout: 15000 });

      // User2: Should also see themselves and User1 in the lobby
      await expect(page2.getByText(/e2e-test-host/i)).toBeVisible({ timeout: 10000 });

    } finally {
      await ctx1.close();
      await ctx2.close();
    }
  });

  test('host can start swiping session and both users see movies', async ({ browser }) => {
    // Create authenticated contexts for both users
    const ctx1 = await authenticateContext(browser, user1.session);
    const ctx2 = await authenticateContext(browser, user2.session);
    const page1 = await ctx1.newPage();
    const page2 = await ctx2.newPage();

    try {
      // User1 (Host): Create a new room
      await page1.goto('/room/create');
      await page1.getByText('Netflix').click();
      await page1.getByRole('button', { name: /Create Room/i }).click();
      await page1.waitForURL(/\/room\/[A-Z0-9]+/, { timeout: 15000 });

      const roomCode = page1.url().split('/room/')[1];

      // User2: Join the room
      await page2.goto(`/room/${roomCode}`);
      await expect(page2.getByText(roomCode)).toBeVisible({ timeout: 10000 });

      // Wait for User2 to appear in User1's lobby
      await expect(page1.getByText(/e2e-test-member/i)).toBeVisible({ timeout: 15000 });

      // User1 (Host): Start the swiping session
      const startButton = page1.getByRole('button', { name: /Start Swiping/i });
      await expect(startButton).toBeEnabled({ timeout: 5000 });
      await startButton.click();

      // Both users should now see the swipe interface with Like/Pass buttons
      await expect(page1.getByRole('button', { name: /Like/i })).toBeVisible({ timeout: 20000 });
      await expect(page1.getByRole('button', { name: /Pass/i })).toBeVisible();

      await expect(page2.getByRole('button', { name: /Like/i })).toBeVisible({ timeout: 20000 });
      await expect(page2.getByRole('button', { name: /Pass/i })).toBeVisible();

      // Verify progress indicator is shown
      await expect(page1.getByText(/of \d+/)).toBeVisible();
      await expect(page2.getByText(/of \d+/)).toBeVisible();

    } finally {
      await ctx1.close();
      await ctx2.close();
    }
  });

  test('two users can match on a movie', async ({ browser }) => {
    // Create authenticated contexts for both users
    const ctx1 = await authenticateContext(browser, user1.session);
    const ctx2 = await authenticateContext(browser, user2.session);
    const page1 = await ctx1.newPage();
    const page2 = await ctx2.newPage();

    try {
      // User1 (Host): Create a new room
      await page1.goto('/room/create');
      await page1.getByText('Netflix').click();
      await page1.getByRole('button', { name: /Create Room/i }).click();
      await page1.waitForURL(/\/room\/[A-Z0-9]+/, { timeout: 15000 });

      const roomCode = page1.url().split('/room/')[1];

      // User2: Join the room
      await page2.goto(`/room/${roomCode}`);

      // Wait for User2 to appear in User1's lobby
      await expect(page1.getByText(/e2e-test-member/i)).toBeVisible({ timeout: 15000 });

      // User1 (Host): Start the swiping session
      await page1.getByRole('button', { name: /Start Swiping/i }).click();

      // Wait for movies to load on both pages
      await expect(page1.getByRole('button', { name: /Like/i })).toBeVisible({ timeout: 20000 });
      await expect(page2.getByRole('button', { name: /Like/i })).toBeVisible({ timeout: 20000 });

      // Both users like the first movie
      await page1.getByRole('button', { name: /Like/i }).click();
      await page2.getByRole('button', { name: /Like/i }).click();

      // Both should see the match screen with "It's a Match!" text
      await expect(page1.getByText(/It's a Match/i)).toBeVisible({ timeout: 15000 });
      await expect(page2.getByText(/It's a Match/i)).toBeVisible({ timeout: 15000 });

      // Verify both can see the "Keep Swiping" button on the match screen
      await expect(page1.getByRole('button', { name: /Keep Swiping/i })).toBeVisible();
      await expect(page2.getByRole('button', { name: /Keep Swiping/i })).toBeVisible();

    } finally {
      await ctx1.close();
      await ctx2.close();
    }
  });

  test('user can dismiss match and continue swiping', async ({ browser }) => {
    // Create authenticated contexts for both users
    const ctx1 = await authenticateContext(browser, user1.session);
    const ctx2 = await authenticateContext(browser, user2.session);
    const page1 = await ctx1.newPage();
    const page2 = await ctx2.newPage();

    try {
      // User1 (Host): Create a new room
      await page1.goto('/room/create');
      await page1.getByText('Netflix').click();
      await page1.getByRole('button', { name: /Create Room/i }).click();
      await page1.waitForURL(/\/room\/[A-Z0-9]+/, { timeout: 15000 });

      const roomCode = page1.url().split('/room/')[1];

      // User2: Join the room
      await page2.goto(`/room/${roomCode}`);

      // Wait for User2 to appear in User1's lobby
      await expect(page1.getByText(/e2e-test-member/i)).toBeVisible({ timeout: 15000 });

      // User1 (Host): Start the swiping session
      await page1.getByRole('button', { name: /Start Swiping/i }).click();

      // Wait for movies to load
      await expect(page1.getByRole('button', { name: /Like/i })).toBeVisible({ timeout: 20000 });
      await expect(page2.getByRole('button', { name: /Like/i })).toBeVisible({ timeout: 20000 });

      // Both users like the first movie
      await page1.getByRole('button', { name: /Like/i }).click();
      await page2.getByRole('button', { name: /Like/i }).click();

      // Wait for match screen
      await expect(page1.getByText(/It's a Match/i)).toBeVisible({ timeout: 15000 });

      // User1: Dismiss the match screen
      await page1.getByRole('button', { name: /Keep Swiping/i }).click();

      // User1: Should be back to swiping interface with the next movie
      await expect(page1.getByRole('button', { name: /Like/i })).toBeVisible({ timeout: 10000 });

      // Progress should show 2 (moved to next movie)
      await expect(page1.getByText(/^2 of \d+$/)).toBeVisible();

    } finally {
      await ctx1.close();
      await ctx2.close();
    }
  });
});
