-- Add rating column to movies table
ALTER TABLE public.movies ADD COLUMN IF NOT EXISTS rating DECIMAL(3, 1);
