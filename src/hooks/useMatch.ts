'use client';

import { useState, useCallback } from 'react';
import type { Match, Movie } from '@/types';

interface UseMatchReturn {
  match: (Match & { movie: Movie }) | null;
  showMatchScreen: boolean;
  setMatch: (match: (Match & { movie: Movie }) | null) => void;
  dismissMatch: () => void;
}

export function useMatch(): UseMatchReturn {
  const [match, setMatch] = useState<(Match & { movie: Movie }) | null>(null);
  const [showMatchScreen, setShowMatchScreen] = useState(false);

  const handleSetMatch = useCallback((newMatch: (Match & { movie: Movie }) | null) => {
    setMatch(newMatch);
    if (newMatch) {
      setShowMatchScreen(true);
    }
  }, []);

  const dismissMatch = useCallback(() => {
    setShowMatchScreen(false);
    setMatch(null);
  }, []);

  return {
    match,
    showMatchScreen,
    setMatch: handleSetMatch,
    dismissMatch,
  };
}

/**
 * Calculate if a match should be triggered based on swipes and threshold
 * This is a utility function that can be used for testing and server-side logic
 */
export function calculateMatch(
  swipes: Array<{ user_id: string; liked: boolean }>,
  memberCount: number,
  threshold: number
): boolean {
  if (memberCount === 0) return false;

  const likes = swipes.filter((s) => s.liked).length;
  const likePercentage = (likes / memberCount) * 100;

  return likePercentage >= threshold;
}

/**
 * Get the percentage of users who liked a movie
 */
export function getLikePercentage(swipes: Array<{ liked: boolean }>, memberCount: number): number {
  if (memberCount === 0) return 0;

  const likes = swipes.filter((s) => s.liked).length;
  return (likes / memberCount) * 100;
}
