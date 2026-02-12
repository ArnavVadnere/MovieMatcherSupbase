# Movie Matcher - Project Overview

## What Is Movie Matcher?

Movie Matcher is a real-time collaborative movie selection web application. It solves the common problem of "what should we watch?" by gamifying the selection process. Users create or join shared rooms, swipe through movies Tinder-style, and when enough members like the same movie, it's declared a match. The app filters movies by streaming platform availability so groups only see movies they can actually watch together.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 16.1.4 (App Router) with React 19 |
| **Language** | TypeScript 5.7.3 |
| **Styling** | Tailwind CSS 3.4.17 with a custom dark design system |
| **Animations** | Framer Motion 11.15.0 |
| **Gestures** | @use-gesture/react 10.3.1 |
| **Database** | Supabase (PostgreSQL) with Row Level Security |
| **Real-time** | Supabase Realtime (WebSocket) |
| **Authentication** | Supabase Auth with Google OAuth2 |
| **Movie Data** | TMDB (The Movie Database) API |
| **Unit Tests** | Vitest 2.1.8 |
| **E2E Tests** | Playwright 1.49.1 |
| **Linting** | ESLint 9.18.0, Prettier 3.4.2 |
| **Git Hooks** | Husky 9.1.7 with lint-staged |
| **CI/CD** | GitHub Actions |

## How It Works (User Flow)

1. **Sign in** with Google OAuth
2. **Create a room** - pick streaming platforms (Netflix, Prime, Disney+, etc.) and set a match threshold (50-100%)
3. **Share the 6-character room code** with friends
4. **Friends join** the room using the code and appear in a real-time lobby
5. **Host starts the session** - the app fetches movies from TMDB filtered by the selected streaming platforms and populates the room queue
6. **Everyone swipes** through the same set of movies (right to like, left to pass)
7. **Match detected** - when the percentage of members who liked a movie meets or exceeds the threshold, a match is declared and all members see a celebration screen simultaneously
8. **Session recap** shows all matches, participants, and session duration

## Project Structure

```
MovieMatcherSupbase/
├── src/
│   ├── app/                        # Next.js App Router pages and API routes
│   │   ├── page.tsx                # Landing page
│   │   ├── login/page.tsx          # Google OAuth login
│   │   ├── dashboard/page.tsx      # Main hub (create/join rooms, recent rooms)
│   │   ├── room/
│   │   │   ├── create/page.tsx     # Room creation (platforms, threshold)
│   │   │   └── [code]/
│   │   │       ├── page.tsx        # Room entry point (server component)
│   │   │       └── RoomClient.tsx  # Real-time room client (state machine)
│   │   ├── auth/
│   │   │   ├── callback/route.ts   # OAuth callback handler
│   │   │   └── signout/route.ts    # Sign-out handler
│   │   └── api/
│   │       ├── rooms/
│   │       │   ├── route.ts        # GET/POST/PATCH rooms
│   │       │   ├── swipe/route.ts  # Record swipes + match detection
│   │       │   └── leave/route.ts  # Leave room
│   │       └── movies/
│   │           ├── route.ts        # Get movies for a room
│   │           └── fetch/route.ts  # Fetch from TMDB
│   ├── components/
│   │   ├── MovieCard.tsx           # Movie card (poster, info, swipe indicators)
│   │   ├── SwipeContainer.tsx      # Swipe interface (gestures, animations)
│   │   ├── RoomLobby.tsx           # Waiting room (members, code, start button)
│   │   ├── MatchScreen.tsx         # Match celebration modal
│   │   ├── SessionRecap.tsx        # End-of-session results
│   │   ├── JoinRoomForm.tsx        # Join room by code
│   │   ├── StreamingPicker.tsx     # Streaming platform selector grid
│   │   ├── Toast.tsx               # Notification system
│   │   └── ui/                     # Reusable primitives (Button, Input)
│   ├── hooks/
│   │   ├── useRoom.ts             # Room state + Supabase subscriptions
│   │   ├── useSwipe.ts            # Swipe gesture handling + animation
│   │   └── useMatch.ts            # Match state management
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts          # Browser Supabase client
│   │   │   ├── server.ts          # Server Supabase client
│   │   │   └── middleware.ts      # Auth + route protection
│   │   ├── tmdb.ts                # TMDB API integration (discover, search, genres)
│   │   └── utils.ts               # Utilities (room code generation, formatting)
│   └── types/
│       └── index.ts               # TypeScript types + streaming platform constants
├── supabase/
│   └── migrations/
│       ├── 001_initial_schema.sql  # Core tables, RLS policies, triggers
│       └── 002_add_movie_rating.sql
├── tests/
│   ├── unit/                       # Vitest tests (utils, match logic, TMDB)
│   └── e2e/                        # Playwright tests (landing, dashboard, matching)
├── docs/
│   ├── prd.md                      # Product Requirements Document
│   └── CLAUDE.md                   # Developer guide
└── .github/
    └── workflows/ci.yml            # CI pipeline (lint, typecheck, test)
```

## Database Schema

The app uses 7 PostgreSQL tables in Supabase, all protected by Row Level Security policies.

### Tables

**`users`** - User profiles (extends Supabase auth.users)
- `id` (UUID, FK to auth.users), `display_name`, `avatar_url`, `created_at`
- Policies: anyone can read; users can update only their own profile

**`rooms`** - Session/group configuration
- `id` (UUID), `code` (unique 6-char), `host_id` (FK to users), `status` (waiting/active/completed), `match_threshold` (50-100%), `streaming_platforms` (text array), `created_at`
- Policies: anyone can view; only host can update

**`room_members`** - Junction table for users in rooms
- `id`, `room_id`, `user_id`, `joined_at`
- Unique constraint on (room_id, user_id)

**`movies`** - Cached TMDB movie data
- `id` (integer, TMDB ID), `title`, `poster_url`, `overview`, `release_year`, `genres` (text array), `rating`, `cached_at`

**`room_movies`** - Movies assigned to a specific room's queue
- `id`, `room_id`, `movie_id`, `order_index`

**`swipes`** - Individual user swipe decisions
- `id`, `room_id`, `user_id`, `movie_id`, `liked` (boolean), `swiped_at`
- Real-time enabled for live match detection

**`matches`** - Successfully matched movies
- `id`, `room_id`, `movie_id`, `matched_at`
- Real-time enabled for instant celebration screens

### Real-time Subscriptions

Four tables have Supabase Realtime enabled: `rooms`, `room_members`, `swipes`, and `matches`. This allows all connected clients to receive instant WebSocket updates when room status changes, members join/leave, swipes are recorded, or matches are detected.

## Core Algorithms

### Match Detection

Located in `/src/app/api/rooms/swipe/route.ts`:

1. User submits a swipe (`POST { room_id, movie_id, liked }`)
2. The swipe is recorded in the database
3. If `liked === true`, the server checks for a match:
   - Fetches the room's `match_threshold`
   - Counts total room members
   - Counts likes for this specific movie
   - Calculates: `(likes / total_members) * 100`
   - If the percentage meets or exceeds the threshold, a match record is inserted
4. The match INSERT triggers a Supabase Realtime event
5. All connected clients receive the event and display the match celebration screen simultaneously

### Room Code Generation

Located in `/src/lib/utils.ts`:

- Generates 6-character alphanumeric codes
- Uses alphabet A-Z (excluding I and O to avoid confusion with 1 and 0) plus digits 2-9
- Checks uniqueness against the database, retrying up to 10 times on collision

### Movie Population

When the host starts a session (PATCH to `/src/app/api/rooms/route.ts`):

1. Fetch 3 pages from TMDB's discover endpoint filtered by the room's selected streaming platforms
2. Transform TMDB responses into the app's Movie type
3. Batch upsert movies into the `movies` table (caching)
4. Create `room_movies` junction records with sequential `order_index` values
5. Update room status from `waiting` to `active`
6. All members receive the status change via real-time subscription and begin swiping

## Streaming Platforms

The app supports 8 streaming platforms, each mapped to a TMDB provider ID:

| Platform | TMDB ID |
|----------|---------|
| Netflix | 8 |
| Amazon Prime Video | 9 |
| Disney+ | 337 |
| Hulu | 15 |
| Max (HBO) | 1899 |
| Apple TV+ | 350 |
| Paramount+ | 531 |
| Peacock | 386 |

When creating a room, users select which platforms their group has access to. The TMDB API then returns only movies available on those services.

## Authentication & Authorization

### Authentication
- Google OAuth2 via Supabase Auth
- Session stored in secure HTTP-only cookies managed by `@supabase/ssr`
- Next.js middleware protects `/dashboard` and `/room/*` routes, redirecting unauthenticated users to `/login`

### Authorization (Row Level Security)
- Users can only create swipes for themselves
- Users can only join/leave rooms as themselves
- Only the room host can update room status or manage the movie queue
- If the host leaves, ownership transfers to the next member
- Empty rooms are automatically marked as `completed`

## Key Screens

| Screen | Path | Description |
|--------|------|-------------|
| Landing | `/` | Hero section, "how it works" steps, call-to-action |
| Login | `/login` | Google OAuth sign-in button |
| Dashboard | `/dashboard` | Create room, join room form, recent rooms list |
| Create Room | `/room/create` | Platform selector grid, threshold slider |
| Room Lobby | `/room/[code]` | Room code (copyable), real-time member list, start button (host only) |
| Swiping | `/room/[code]` | Movie card stack, swipe gestures, progress bar |
| Match | `/room/[code]` | Full-screen celebration overlay with matched movie details |
| Recap | `/room/[code]` | Session stats, matched movies list, participant avatars |

## Design System

- **Theme**: Premium dark mode with blue accent colors
- **Surface colors**: Custom dark gray/black palette (surface-0 through surface-950)
- **Accent colors**: Blue spectrum (50-950)
- **Semantic colors**: Success (emerald), Warning (amber), Error (red)
- **UI patterns**: Large rounded corners (3xl/4xl), glassmorphism (backdrop-blur), gradient overlays, soft shadows
- **Responsive**: Mobile-first with sm/md/lg breakpoints, safe area support for notched devices

## Testing

### Unit Tests (Vitest)
- `tests/unit/utils.test.ts` - Room code generation, text truncation, date formatting
- `tests/unit/match.test.ts` - Match threshold calculations, edge cases
- `tests/unit/tmdb.test.ts` - TMDB response transformation, genre mapping

### E2E Tests (Playwright)
- `tests/e2e/landing.spec.ts` - Landing page renders and navigates correctly
- `tests/e2e/dashboard.spec.ts` - Auth redirects, dashboard rendering
- `tests/e2e/room-matching.spec.ts` - Full multi-user flow: create room, join room, swipe, detect match with real WebSocket connections

### Commands
```bash
npm run test:run          # Unit tests (single run)
npm run test              # Unit tests (watch mode)
npm run test:e2e          # E2E tests (all browsers)
```

### CI/CD (GitHub Actions)
The pipeline runs on every PR and push: lint, format check, type check, unit tests, and E2E tests (Chromium).

## Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL       # Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY  # Supabase anonymous key
TMDB_API_KEY                   # TMDB API key
TMDB_ACCESS_TOKEN              # TMDB bearer token
SUPABASE_SERVICE_ROLE_KEY      # (testing only) Supabase admin key
```
