import { Box } from '@mantine/core';
import { FC, PointerEvent, useRef } from 'react';
import styles from './scroll-thumb.module.css';

interface IScrollThumb {
  /** What it scrolls */
  getElement: () => HTMLElement | null | undefined;
}

// A thin scrollbar over what scrolls, which takes no room from it. The element scrolls by itself; what holds both
// places the thumb with CSS variables, and this only lets the pointer drag it.
const ScrollThumb: FC<IScrollThumb> = (props) => {
  const { getElement } = props;
  const start = useRef<{ y: number; top: number } | null>(null);

  const handleDown = (event: PointerEvent<HTMLDivElement>) => {
    const element = getElement();
    if (!element) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    start.current = { y: event.clientY, top: element.scrollTop };
  };
  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    const element = getElement();
    const track = event.currentTarget.parentElement;
    if (!start.current || !element || !track) return;
    const moved = (event.clientY - start.current.y) / track.clientHeight;
    element.scrollTop = start.current.top + moved * element.scrollHeight;
  };
  const handleUp = () => {
    start.current = null;
  };

  return (
    <Box className={styles.track} aria-hidden data-testid="scroll-thumb">
      <Box
        className={styles.thumb}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
      />
    </Box>
  );
};

export default ScrollThumb;
