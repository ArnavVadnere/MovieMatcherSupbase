import type { Browser, BrowserContext } from '@playwright/test';
import type { TestUser } from './supabase-admin';

/**
 * Get the Supabase project reference from the URL
 */
function getProjectRef(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) throw new Error('NEXT_PUBLIC_SUPABASE_URL not set');

  // URL format: https://xxxxx.supabase.co
  const match = url.match(/https:\/\/([^.]+)\.supabase\.co/);
  if (!match) throw new Error('Invalid Supabase URL format');

  return match[1];
}

/**
 * Create an authenticated browser context for a test user.
 * This sets up the Supabase session in localStorage so the user appears logged in.
 */
export async function authenticateContext(
  browser: Browser,
  testUser: TestUser
): Promise<BrowserContext> {
  const context = await browser.newContext();
  const page = await context.newPage();

  // Navigate to the app first to set localStorage on the correct origin
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });

  const projectRef = getProjectRef();

  // Supabase stores the session in localStorage with a specific key format
  // The key is: sb-{projectRef}-auth-token
  await page.evaluate(
    ({ session, projectRef }) => {
      const storageKey = `sb-${projectRef}-auth-token`;

      // Supabase expects the session in a specific format
      const sessionData = {
        access_token: session.access_token,
        refresh_token: session.refresh_token,
        expires_at: session.expires_at,
        expires_in: session.expires_in,
        token_type: session.token_type || 'bearer',
      };

      localStorage.setItem(storageKey, JSON.stringify(sessionData));
    },
    { session: testUser.session, projectRef }
  );

  // Close the setup page - we'll create new pages for actual tests
  await page.close();

  return context;
}

/**
 * Wait for real-time connection to be established.
 * Useful before asserting on real-time updates.
 */
export async function waitForRealtimeConnection(
  page: import('@playwright/test').Page
): Promise<void> {
  // Wait a bit for WebSocket to connect
  await page.waitForTimeout(1000);
}
