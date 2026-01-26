# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start development server
npm run build        # Production build
npm run test:run     # Run unit tests (Vitest)
npm run test         # Run unit tests in watch mode
npm run test:e2e     # Run E2E tests (Playwright)
npm run type-check   # TypeScript check
npm run format       # Format with Prettier
```

Run a single test file:

```bash
npx vitest run tests/unit/utils.test.ts
npx playwright test tests/e2e/landing.spec.ts
```

## Architecture

This is a Next.js 16 (App Router) real-time movie matching app with Supabase backend.

### Core Flow

1. Users authenticate via Google OAuth (Supabase Auth)
2. Host creates a room with streaming platform preferences and match threshold (50-100%)
3. Users join via 6-character room code
4. Room transitions from `waiting` → `active` when host starts
5. All users swipe on the same movie list; swipes broadcast in real-time
6. When like percentage ≥ threshold, a match is created and broadcast to all members

### Key Files

**Supabase Clients** (`src/lib/supabase/`):

- `client.ts` - Browser client for client components
- `server.ts` - Server client for API routes and server components
- `middleware.ts` - Auth session handling, protects `/dashboard` and `/room/*`

**TMDB Integration** (`src/lib/tmdb.ts`):

- `getPopularMovies()`, `discoverMovies()`, `searchMovies()` - fetch movies
- `transformTMDBMovie()` - converts TMDB response to app's Movie type

**Match Detection** (`src/app/api/rooms/swipe/route.ts`):

- `checkForMatch()` calculates like percentage across all room members
- Creates match record when threshold met, triggers real-time broadcast

**Real-time Subscriptions** (`src/app/room/[code]/RoomClient.tsx`):

- Subscribes to `rooms`, `room_members`, `matches` tables
- Updates UI when members join/leave or matches occur

### Database Schema

Seven tables with RLS policies (see `supabase/migrations/001_initial_schema.sql`):

- `users` - extends auth.users with display_name, avatar_url
- `rooms` - code, host_id, status, match_threshold, streaming_platforms
- `room_members` - room_id, user_id junction
- `movies` - TMDB movie cache
- `room_movies` - movies assigned to a room with order_index
- `swipes` - room_id, user_id, movie_id, liked
- `matches` - room_id, movie_id (created when threshold met)

Real-time enabled on: rooms, room_members, swipes, matches

### Environment Variables

Required in `.env.local` (see `.env.example`):

- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase project
- `TMDB_API_KEY`, `TMDB_ACCESS_TOKEN` - TMDB API access

### Type Handling for Supabase Joins

Supabase's TypeScript inference returns nested relations as arrays. Use this pattern:

```typescript
const data = result as unknown as Array<{ nested: NestedType | NestedType[] }>;
const item = Array.isArray(data.nested) ? data.nested[0] : data.nested;
```

## Testing

### Unit Tests (Vitest)

Located in `tests/unit/`. Run with:

```bash
npm run test:run           # Run once
npm run test               # Watch mode
npx vitest run tests/unit/utils.test.ts  # Single file
```

Current coverage:

- `utils.test.ts` - Room code generation, text utilities
- `tmdb.test.ts` - TMDB movie transformation
- `match.test.ts` - Match detection logic

### E2E Tests (Playwright)

Located in `tests/e2e/`. Run with:

```bash
npm run test:e2e                                    # All browsers
npm run test:e2e -- --project=chromium              # Chromium only
npm run test:e2e -- tests/e2e/room-matching.spec.ts --headed  # Watch test run
```

#### Multi-User E2E Testing

The `room-matching.spec.ts` test simulates multiple users interacting:

1. Creates two test users via Supabase Admin API
2. Opens two browser contexts (separate sessions)
3. User1 creates room, User2 joins
4. Both swipe on movies until match

**Setup Required:**

1. Enable Email Auth in Supabase Dashboard (Authentication > Providers > Email)

2. Create `.env.test` with service role key:

   ```bash
   cp .env.test.example .env.test
   # Add your SUPABASE_SERVICE_ROLE_KEY
   ```

3. Get service role key from: Supabase Dashboard > Settings > API > service_role

**Test Helpers** (`tests/e2e/helpers/`):

- `supabase-admin.ts` - Test user creation/deletion via admin API
- `auth.ts` - Authenticate browser contexts with test sessions

**Key Functions:**

```typescript
// Create test user with profile
const user = await createTestUser('email@test.com', 'password');

// Create authenticated browser context
const context = await authenticateContext(browser, user);
const page = await context.newPage();
// Page is now logged in as user
```
