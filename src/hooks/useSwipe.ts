'use client';

import { useState, useCallback } from 'react';

interface UseSwipeOptions {
  threshold?: number;
  rotationFactor?: number;
  onSwipe?: (direction: 'left' | 'right') => void;
}

interface UseSwipeReturn {
  offsetX: number;
  rotation: number;
  swipeDirection: 'left' | 'right' | null;
  isAnimating: boolean;
  handleDrag: (state: DragState) => void;
  handleSwipe: (direction: 'left' | 'right') => void;
  reset: () => void;
}

interface DragState {
  down: boolean;
  movement: [number, number];
  velocity: [number, number];
  direction: [number, number];
}

export function useSwipe(options: UseSwipeOptions = {}): UseSwipeReturn {
  const { threshold = 100, rotationFactor = 0.1, onSwipe } = options;

  const [swipeDirection, setSwipeDirection] = useState<'left' | 'right' | null>(null);
  const [offsetX, setOffsetX] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const reset = useCallback(() => {
    setOffsetX(0);
    setRotation(0);
    setSwipeDirection(null);
    setIsAnimating(false);
  }, []);

  const handleSwipe = useCallback(
    (direction: 'left' | 'right') => {
      if (isAnimating) return;

      setIsAnimating(true);
      setSwipeDirection(direction);

      const targetX = direction === 'right' ? 500 : -500;
      const targetRotation = direction === 'right' ? 30 : -30;

      setOffsetX(targetX);
      setRotation(targetRotation);

      setTimeout(() => {
        onSwipe?.(direction);
        reset();
      }, 300);
    },
    [isAnimating, onSwipe, reset]
  );

  const handleDrag = useCallback(
    ({ down, movement: [mx], velocity: [vx], direction: [dx] }: DragState) => {
      if (isAnimating) return;

      if (down) {
        setOffsetX(mx);
        setRotation(mx * rotationFactor);

        if (mx > threshold * 0.5) {
          setSwipeDirection('right');
        } else if (mx < -threshold * 0.5) {
          setSwipeDirection('left');
        } else {
          setSwipeDirection(null);
        }
      } else {
        // Released
        const shouldSwipe = Math.abs(mx) > threshold || Math.abs(vx) > 0.5;

        if (shouldSwipe) {
          const direction = dx > 0 ? 'right' : 'left';
          handleSwipe(direction);
        } else {
          // Reset position
          reset();
        }
      }
    },
    [isAnimating, rotationFactor, threshold, handleSwipe, reset]
  );

  return {
    offsetX,
    rotation,
    swipeDirection,
    isAnimating,
    handleDrag,
    handleSwipe,
    reset,
  };
}
