import { describe, it, expect } from 'vitest';
import { calculateMatch, getLikePercentage } from '../../src/hooks/useMatch';

describe('calculateMatch', () => {
  it('should return true when all members like the movie at 100% threshold', () => {
    const swipes = [
      { user_id: '1', liked: true },
      { user_id: '2', liked: true },
      { user_id: '3', liked: true },
    ];
    expect(calculateMatch(swipes, 3, 100)).toBe(true);
  });

  it('should return false when not all members like at 100% threshold', () => {
    const swipes = [
      { user_id: '1', liked: true },
      { user_id: '2', liked: false },
      { user_id: '3', liked: true },
    ];
    expect(calculateMatch(swipes, 3, 100)).toBe(false);
  });

  it('should return true when majority likes at 50% threshold', () => {
    const swipes = [
      { user_id: '1', liked: true },
      { user_id: '2', liked: false },
      { user_id: '3', liked: true },
    ];
    expect(calculateMatch(swipes, 3, 50)).toBe(true);
  });

  it('should return true when exactly at threshold', () => {
    const swipes = [
      { user_id: '1', liked: true },
      { user_id: '2', liked: true },
    ];
    expect(calculateMatch(swipes, 4, 50)).toBe(true);
  });

  it('should return false when below threshold', () => {
    const swipes = [
      { user_id: '1', liked: true },
      { user_id: '2', liked: false },
    ];
    expect(calculateMatch(swipes, 4, 75)).toBe(false);
  });

  it('should return false when member count is 0', () => {
    const swipes = [{ user_id: '1', liked: true }];
    expect(calculateMatch(swipes, 0, 100)).toBe(false);
  });

  it('should handle empty swipes array', () => {
    expect(calculateMatch([], 3, 100)).toBe(false);
  });

  it('should return true with single member at 100% threshold', () => {
    const swipes = [{ user_id: '1', liked: true }];
    expect(calculateMatch(swipes, 1, 100)).toBe(true);
  });
});

describe('getLikePercentage', () => {
  it('should return 100 when all liked', () => {
    const swipes = [{ liked: true }, { liked: true }, { liked: true }];
    expect(getLikePercentage(swipes, 3)).toBe(100);
  });

  it('should return 0 when none liked', () => {
    const swipes = [{ liked: false }, { liked: false }];
    expect(getLikePercentage(swipes, 2)).toBe(0);
  });

  it('should return correct percentage for mixed votes', () => {
    const swipes = [{ liked: true }, { liked: false }, { liked: true }, { liked: false }];
    expect(getLikePercentage(swipes, 4)).toBe(50);
  });

  it('should return 0 when member count is 0', () => {
    const swipes = [{ liked: true }];
    expect(getLikePercentage(swipes, 0)).toBe(0);
  });

  it('should handle partial swipes', () => {
    const swipes = [{ liked: true }];
    expect(getLikePercentage(swipes, 4)).toBe(25);
  });
});
