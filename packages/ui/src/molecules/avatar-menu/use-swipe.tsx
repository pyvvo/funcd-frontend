import { TouchEvent, useRef } from 'react';

// how far a finger goes, in pixels, for a swipe and not a tap
const distance = 32;

/** The touch handlers of an element that a finger swipes, up or down. */
export default function useSwipe(
  direction: 'up' | 'down',
  onSwipe: () => void
) {
  const start = useRef<{ x: number; y: number } | null>(null);

  return {
    onTouchStart: (event: TouchEvent<HTMLElement>) => {
      const { clientX: x, clientY: y } = event.touches[0];
      // down, in a content that is not at its top: the finger scrolls it
      const content = (event.target as Element).closest('[role="dialog"]');
      const isScrolled = direction === 'down' && !!content?.scrollTop;
      start.current = isScrolled ? null : { x, y };
    },
    onTouchEnd: (event: TouchEvent<HTMLElement>) => {
      if (!start.current) return;
      const { clientX, clientY } = event.changedTouches[0];
      const along = (clientY - start.current.y) * (direction === 'up' ? -1 : 1);
      const across = Math.abs(clientX - start.current.x);
      start.current = null;
      if (along > distance && along > across) onSwipe();
    }
  };
}
