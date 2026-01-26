# Movie Matcher - Product Requirements Document

## Overview

Movie Matcher is a real-time collaborative movie selection app where groups of friends can find movies everyone wants to watch. Users join a shared room and swipe through movies Tinder-style. When enough people like the same movie, it's a match.

## Problem Statement

Choosing a movie with friends or family is frustrating. Everyone has different preferences, and group discussions often lead to endless debates or settling on something no one is excited about. Movie Matcher solves this by gamifying the selection process and surfacing movies that genuinely appeal to the whole group.

## Target Users

- Friend groups planning movie nights
- Couples deciding what to watch together
- Families with different age groups and preferences
- Roommates with shared streaming subscriptions

## Core Features

### 1. Authentication

- Google OAuth sign-in via Supabase Auth
- User profile with display name and avatar (pulled from Google account)
- Protected routes require authentication

### 2. Room Creation

**Host capabilities:**

- Create a new room with unique 6-character code
- Select which streaming platforms the group has access to (Netflix, Prime, Disney+, Hulu, Max, Apple TV+, Paramount+, Peacock)
- Set match threshold (50-100%) - percentage of members who must like a movie for it to match
- Start the swiping session when all members have joined
- Room automatically populated with popular movies from TMDB

### 3. Room Joining

- Enter 6-character room code from dashboard
- Join rooms in "waiting" status only
- See real-time list of members in lobby
- Leave room at any time

### 4. Swiping Interface

- Tinder-style swipe cards with movie poster, title, year, rating, and overview
- Swipe right (or tap heart) to like
- Swipe left (or tap X) to pass
- Progress indicator showing current position in movie list
- See avatars of other room members

### 5. Match Detection

- Real-time calculation after each swipe
- Match occurs when like percentage meets or exceeds room threshold
- Celebration screen with confetti animation when match found
- Match includes full movie details

### 6. Real-time Sync

- Live member list updates in lobby
- Room status changes broadcast instantly
- Match notifications appear for all members simultaneously
- Toast notifications when users join or leave the room

### 7. Leave Room

- Leave button available in lobby and during swiping
- Toast notification shown to remaining members when someone leaves
- If host leaves, ownership transfers to next member
- Empty rooms automatically marked as completed

## User Flows

### Flow 1: Host Creates Room

1. Sign in with Google
2. Click "Create Room" on dashboard
3. Select streaming platforms available to group
4. Adjust match threshold slider (default 100%)
5. Click "Create Room"
6. Share 6-character code with friends
7. Wait in lobby, see members join in real-time
8. Click "Start" when everyone has joined

### Flow 2: Guest Joins Room

1. Sign in with Google
2. Enter room code on dashboard
3. Click "Join Room"
4. Wait in lobby with other members
5. Swiping starts when host clicks "Start"

### Flow 3: Swiping Session

1. View movie card with poster and details
2. Swipe right to like, left to pass
3. Continue through movie list
4. When match threshold met, celebration screen appears
5. Continue swiping for more matches or return to dashboard

## Technical Requirements

### Performance

- Movie cards preload images for smooth swiping
- Real-time updates via Supabase Realtime (WebSocket)
- Swipe gestures respond within 16ms (60fps)

### Data

- Movies fetched from TMDB API
- Movie data cached in database to reduce API calls
- User swipes persisted for match calculation

### Security

- Row Level Security (RLS) on all database tables
- Users can only create swipes for themselves
- Only room hosts can update room status
- Protected API routes verify authentication

## Database Schema

| Table        | Purpose                               |
| ------------ | ------------------------------------- |
| users        | User profiles (extends Supabase auth) |
| rooms        | Room settings and status              |
| room_members | Users in each room                    |
| movies       | TMDB movie cache                      |
| room_movies  | Movies assigned to room               |
| swipes       | User swipe decisions                  |
| matches      | Movies that met threshold             |

## Streaming Platforms Supported

- Netflix
- Amazon Prime Video
- Disney+
- Hulu
- Max (HBO Max)
- Apple TV+
- Paramount+
- Peacock

## Future Enhancements (Out of Scope for v1)

- Filter movies by genre, year, or rating
- Integration with JustWatch API for actual streaming availability
- "Super like" feature for must-watch movies
- Chat within room lobby
- History of past rooms and matches
- Share match results to social media
- TV show support
- Multiple match rounds in same room

## Testing Strategy

### Unit Tests (Vitest)

Fast, isolated tests for business logic:

| Test File       | Coverage                                               |
| --------------- | ------------------------------------------------------ |
| `utils.test.ts` | Room code generation, text truncation, date formatting |
| `tmdb.test.ts`  | TMDB API response transformation, poster/backdrop URLs |
| `match.test.ts` | Match threshold calculation, like percentage logic     |

Run with: `npm run test:run`

### E2E Tests (Playwright)

Full browser automation tests across Chrome, Firefox, Safari, and mobile:

| Test File               | Scenarios                                               |
| ----------------------- | ------------------------------------------------------- |
| `landing.spec.ts`       | Landing page rendering, navigation to login             |
| `dashboard.spec.ts`     | Auth redirects, 404 handling                            |
| `room-matching.spec.ts` | **Multi-user flow**: create room → join → swipe → match |

Run with: `npm run test:e2e`

### Multi-User E2E Testing

The `room-matching.spec.ts` test is the critical integration test that validates the entire app flow:

1. **Setup**: Creates two test users via Supabase Admin API
2. **User 1**: Creates a room, selects streaming platforms
3. **User 2**: Joins room via code
4. **Verification**: Both users see each other in lobby (real-time)
5. **User 1**: Starts the swiping session
6. **Both Users**: Swipe "like" on the same movie
7. **Verification**: Match screen appears for both users simultaneously

**Requirements:**

- `SUPABASE_SERVICE_ROLE_KEY` in `.env.test`
- Email authentication enabled in Supabase

This test runs in ~30 seconds with real API calls and WebSocket connections, ensuring the full real-time experience works correctly.

### CI/CD Integration

GitHub Actions runs on every PR:

1. ESLint + Prettier check
2. TypeScript type-check
3. Unit tests (Vitest)
4. E2E tests (Playwright on Chromium)

## Success Metrics

- Room completion rate (rooms that find at least one match)
- Average swipes per session
- User return rate
- Time from room creation to first match
