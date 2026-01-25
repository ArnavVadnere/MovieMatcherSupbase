-- Movie Matcher Database Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name TEXT,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on users
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view all users" ON public.users
    FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" ON public.users
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.users
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Room status enum
CREATE TYPE room_status AS ENUM ('waiting', 'active', 'completed');

-- Rooms table
CREATE TABLE IF NOT EXISTS public.rooms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code TEXT UNIQUE NOT NULL,
    host_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    status room_status DEFAULT 'waiting',
    match_threshold INTEGER DEFAULT 100 CHECK (match_threshold >= 50 AND match_threshold <= 100),
    streaming_platforms TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index on room code for fast lookups
CREATE INDEX IF NOT EXISTS idx_rooms_code ON public.rooms(code);

-- Enable RLS on rooms
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;

-- Rooms policies
CREATE POLICY "Anyone can view rooms" ON public.rooms
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create rooms" ON public.rooms
    FOR INSERT WITH CHECK (auth.uid() = host_id);

CREATE POLICY "Host can update own rooms" ON public.rooms
    FOR UPDATE USING (auth.uid() = host_id);

-- Room members table
CREATE TABLE IF NOT EXISTS public.room_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(room_id, user_id)
);

-- Indexes for room_members
CREATE INDEX IF NOT EXISTS idx_room_members_room ON public.room_members(room_id);
CREATE INDEX IF NOT EXISTS idx_room_members_user ON public.room_members(user_id);

-- Enable RLS on room_members
ALTER TABLE public.room_members ENABLE ROW LEVEL SECURITY;

-- Room members policies
CREATE POLICY "Anyone can view room members" ON public.room_members
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can join rooms" ON public.room_members
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave rooms" ON public.room_members
    FOR DELETE USING (auth.uid() = user_id);

-- Movies table (cache from TMDB)
CREATE TABLE IF NOT EXISTS public.movies (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    poster_url TEXT,
    overview TEXT,
    release_year INTEGER,
    genres TEXT[] DEFAULT '{}',
    cached_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on movies
ALTER TABLE public.movies ENABLE ROW LEVEL SECURITY;

-- Movies policies
CREATE POLICY "Anyone can view movies" ON public.movies
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert movies" ON public.movies
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update movies" ON public.movies
    FOR UPDATE USING (auth.uid() IS NOT NULL);

-- Room movies table (movies assigned to a room)
CREATE TABLE IF NOT EXISTS public.room_movies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
    movie_id INTEGER NOT NULL REFERENCES public.movies(id) ON DELETE CASCADE,
    order_index INTEGER NOT NULL,
    UNIQUE(room_id, movie_id)
);

-- Indexes for room_movies
CREATE INDEX IF NOT EXISTS idx_room_movies_room ON public.room_movies(room_id);

-- Enable RLS on room_movies
ALTER TABLE public.room_movies ENABLE ROW LEVEL SECURITY;

-- Room movies policies
CREATE POLICY "Anyone can view room movies" ON public.room_movies
    FOR SELECT USING (true);

CREATE POLICY "Host can manage room movies" ON public.room_movies
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.rooms
            WHERE id = room_id AND host_id = auth.uid()
        )
    );

-- Swipes table
CREATE TABLE IF NOT EXISTS public.swipes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    movie_id INTEGER NOT NULL REFERENCES public.movies(id) ON DELETE CASCADE,
    liked BOOLEAN NOT NULL,
    swiped_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(room_id, user_id, movie_id)
);

-- Indexes for swipes
CREATE INDEX IF NOT EXISTS idx_swipes_room ON public.swipes(room_id);
CREATE INDEX IF NOT EXISTS idx_swipes_room_movie ON public.swipes(room_id, movie_id);

-- Enable RLS on swipes
ALTER TABLE public.swipes ENABLE ROW LEVEL SECURITY;

-- Swipes policies
CREATE POLICY "Users can view swipes in their rooms" ON public.swipes
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.room_members
            WHERE room_id = swipes.room_id AND user_id = auth.uid()
        )
    );

CREATE POLICY "Users can create their own swipes" ON public.swipes
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Matches table
CREATE TABLE IF NOT EXISTS public.matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
    movie_id INTEGER NOT NULL REFERENCES public.movies(id) ON DELETE CASCADE,
    matched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(room_id, movie_id)
);

-- Indexes for matches
CREATE INDEX IF NOT EXISTS idx_matches_room ON public.matches(room_id);

-- Enable RLS on matches
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;

-- Matches policies
CREATE POLICY "Anyone can view matches" ON public.matches
    FOR SELECT USING (true);

CREATE POLICY "System can create matches" ON public.matches
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.room_members
            WHERE room_id = matches.room_id AND user_id = auth.uid()
        )
    );

-- Enable realtime for relevant tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.rooms;
ALTER PUBLICATION supabase_realtime ADD TABLE public.room_members;
ALTER PUBLICATION supabase_realtime ADD TABLE public.swipes;
ALTER PUBLICATION supabase_realtime ADD TABLE public.matches;

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, display_name, avatar_url)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
        NEW.raw_user_meta_data->>'avatar_url'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
