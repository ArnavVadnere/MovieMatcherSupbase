import type { Browser, BrowserContext, Page } from '@playwright/test';

interface SessionTokens {
  access_token: string;
  refresh_token: string;
  expires_at?: number;
  expires_in?: number;
  token_type?: string;
  user?: unknown;
}

/**
 * Creates an authenticated browser context by injecting Supabase session tokens
 * into localStorage.
 */
export async function authenticateContext(
  browser: Browser,
  session: SessionTokens
): Promise<BrowserContext> {
  const context = await browser.newContext();
  const page = await context.newPage();

  // Navigate to the app first to set the origin for localStorage
  await page.goto('http://localhost:3000');

  // Get the project reference from the Supabase URL
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const projectRef = getProjectRef(supabaseUrl);

  // Inject the session into localStorage
  await page.evaluate(
    ({ sess, projectRef }) => {
      const storageKey = `sb-${projectRef}-auth-token`;
      localStorage.setItem(storageKey, JSON.stringify(sess));
    },
    { sess: session, projectRef }
  );

  await page.close();
  return context;
}

/**
 * Creates an authenticated page directly without creating a separate context.
 * Useful for simpler test cases.
 */
export async function authenticatePage(page: Page, session: SessionTokens): Promise<void> {
  // Navigate to the app first to set the origin for localStorage
  await page.goto('http://localhost:3000');

  // Get the project reference from the Supabase URL
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const projectRef = getProjectRef(supabaseUrl);

  // Inject the session into localStorage
  await page.evaluate(
    ({ sess, projectRef }) => {
      const storageKey = `sb-${projectRef}-auth-token`;
      localStorage.setItem(storageKey, JSON.stringify(sess));
    },
    { sess: session, projectRef }
  );
}

/**
 * Extracts the project reference from a Supabase URL.
 * e.g., "https://abcdef123.supabase.co" -> "abcdef123"
 */
export function getProjectRef(supabaseUrl: string): string {
  try {
    const url = new URL(supabaseUrl);
    const hostname = url.hostname;
    // Format: {project-ref}.supabase.co
    const projectRef = hostname.split('.')[0];
    return projectRef;
  } catch {
    // Fallback: try to extract from the string directly
    const match = supabaseUrl.match(/https?:\/\/([^.]+)\.supabase\.co/);
    return match?.[1] || 'unknown';
  }
}

/**
 * Gets the localStorage key name for Supabase auth tokens.
 */
export function getSupabaseCookieName(): string {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const projectRef = getProjectRef(supabaseUrl);
  return `sb-${projectRef}-auth-token`;
}
