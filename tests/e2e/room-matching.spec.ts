import { test, expect } from '@playwright/test';
import {
  createTestUser,
  deleteTestUser,
  cleanupTestRooms,
  type TestUser,
} from './helpers/supabase-admin';
import { authenticateContext, waitForRealtimeConnection } from './helpers/auth';

// Increase timeout for these tests since they involve real-time operations
test.setTimeout(90000);

test.describe('Room Matching Flow', () => {
  let user1: TestUser;
  let user2: TestUser;

  test.beforeAll(async () => {
    // Create two test users
    console.log('Creating test users...');
    user1 = await createTestUser('test-host@moviematcher.test', 'TestPass123!');
    user2 = await createTestUser('test-member@moviematcher.test', 'TestPass123!');
    console.log('Test users created:', user1.user.email, user2.user.email);
  });

  test.afterAll(async () => {
    // Cleanup test data
    console.log('Cleaning up test data...');
    await cleanupTestRooms(user1.user.id);
    await cleanupTestRooms(user2.user.id);
    await deleteTestUser(user1.user.id);
    await deleteTestUser(user2.user.id);
    console.log('Cleanup complete');
  });

  test('two users can create room, join, swipe, and match', async ({ browser }) => {
    // Create authenticated browser contexts for both users
    const ctx1 = await authenticateContext(browser, user1);
    const ctx2 = await authenticateContext(browser, user2);

    const page1 = await ctx1.newPage();
    const page2 = await ctx2.newPage();

    try {
      // ========== STEP 1: User1 creates a room ==========
      console.log('Step 1: User1 creating room...');
      await page1.goto('/room/create');
      await page1.waitForLoadState('networkidle');

      // Select Netflix as streaming platform
      await page1.getByText('Netflix').click();

      // Create the room
      await page1.getByRole('button', { name: /Create Room/i }).click();

      // Wait for redirect to room page
      await page1.waitForURL(/\/room\/[A-Z0-9]+/, { timeout: 15000 });
      const roomUrl = page1.url();
      const roomCode = roomUrl.split('/room/')[1];
      console.log('Room created with code:', roomCode);

      // Verify we're in the lobby
      await expect(page1.getByText(roomCode)).toBeVisible();
      await expect(page1.getByText(/test-host/i)).toBeVisible();

      // Wait for real-time connection
      await waitForRealtimeConnection(page1);

      // ========== STEP 2: User2 joins the room ==========
      console.log('Step 2: User2 joining room...');
      await page2.goto(`/room/${roomCode}`);
      await page2.waitForLoadState('networkidle');

      // Verify User2 sees the lobby
      await expect(page2.getByText(roomCode)).toBeVisible({ timeout: 10000 });

      // Wait for real-time connection
      await waitForRealtimeConnection(page2);

      // ========== STEP 3: Verify both users see each other ==========
      console.log('Step 3: Verifying both users see each other...');

      // User1 should see User2 joined (via real-time update or page refresh)
      await expect(page1.getByText(/test-member/i)).toBeVisible({ timeout: 15000 });

      // User2 should see User1 (the host)
      await expect(page2.getByText(/test-host/i)).toBeVisible({ timeout: 10000 });

      console.log('Both users can see each other in the lobby');

      // ========== STEP 4: User1 (host) starts the room ==========
      console.log('Step 4: User1 starting the room...');
      const startButton = page1.getByRole('button', { name: /Start/i });
      await expect(startButton).toBeVisible();
      await startButton.click();

      // ========== STEP 5: Both users see the swiping interface ==========
      console.log('Step 5: Waiting for swiping interface...');

      // Wait for movies to load (this can take a while due to TMDB API)
      const likeButton1 = page1.getByRole('button', { name: /Like/i });
      const likeButton2 = page2.getByRole('button', { name: /Like/i });

      await expect(likeButton1).toBeVisible({ timeout: 30000 });
      await expect(likeButton2).toBeVisible({ timeout: 30000 });

      console.log('Both users see the swiping interface');

      // ========== STEP 6: Both users swipe "like" on the first movie ==========
      console.log('Step 6: Both users swiping like...');

      // User1 likes the movie
      await likeButton1.click();
      console.log('User1 swiped like');

      // Small delay to ensure the first swipe is processed
      await page1.waitForTimeout(500);

      // User2 likes the same movie (should trigger match since threshold is 100%)
      await likeButton2.click();
      console.log('User2 swiped like');

      // ========== STEP 7: Verify both users see the match screen ==========
      console.log('Step 7: Verifying match screen...');

      // Both should see the match notification
      await expect(page1.getByText(/Match/i)).toBeVisible({ timeout: 15000 });
      await expect(page2.getByText(/Match/i)).toBeVisible({ timeout: 15000 });

      console.log('Both users see the match screen!');
    } finally {
      // Close contexts even if test fails
      await ctx1.close();
      await ctx2.close();
    }
  });

  test('user can leave room and others are notified', async ({ browser }) => {
    const ctx1 = await authenticateContext(browser, user1);
    const ctx2 = await authenticateContext(browser, user2);

    const page1 = await ctx1.newPage();
    const page2 = await ctx2.newPage();

    try {
      // User1 creates room
      await page1.goto('/room/create');
      await page1.waitForLoadState('networkidle');
      await page1.getByText('Netflix').click();
      await page1.getByRole('button', { name: /Create Room/i }).click();
      await page1.waitForURL(/\/room\/[A-Z0-9]+/);

      const roomCode = page1.url().split('/room/')[1];

      // User2 joins
      await page2.goto(`/room/${roomCode}`);
      await page2.waitForLoadState('networkidle');

      // Wait for User2 to appear in User1's view
      await expect(page1.getByText(/test-member/i)).toBeVisible({ timeout: 15000 });

      // User2 leaves the room
      await page2.getByRole('button', { name: /Leave/i }).click();

      // User2 should be redirected to dashboard
      await expect(page2).toHaveURL('/dashboard', { timeout: 10000 });

      // User1 should see a toast notification that User2 left
      await expect(page1.getByText(/left the room/i)).toBeVisible({ timeout: 10000 });
    } finally {
      await ctx1.close();
      await ctx2.close();
    }
  });
});
