import { Box } from '@mantine/core';
import { useReducedMotion } from '@mantine/hooks';
import { FC, ReactNode, useId, useLayoutEffect, useRef } from 'react';
import { IDropMotion } from './drop-indicator';
import styles from './drop.module.css';
import Goo, { setGoo } from './goo';
import useSprings from './use-springs';

interface IDropBar {
  children: ReactNode;
  /** What comes out of the bar at its end, and goes back in it */
  end: ReactNode;
  isEndShown: boolean;
  /** Its room is kept, so the bar has one width */
  endWidth: number;
  motion: IDropMotion;
}

const gap = 10;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

// A bar, and beside it another one which leaves it as a drop does.
const DropBar: FC<IDropBar> = (props) => {
  const { children, end, isEndShown, endWidth, motion } = props;
  const { variant, stiffness, bounce, viscosity, slowMotion } = motion;
  const id = `goo-${useId().replace(/:/g, '')}`;
  const isStill = useReducedMotion();
  const layer = useRef<HTMLDivElement>(null);
  const shape = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const blur = useRef<SVGFEGaussianBlurElement>(null);
  const isFirst = useRef(true);

  const { go, jump } = useSprings(([out]) => {
    if (!shape.current || !content.current) return;
    const isSlide = variant === 'slide';
    // from inside the bar's end: first a round drop, then its full width
    const width = isSlide
      ? endWidth
      : 40 + (endWidth - 40) * Math.max(0, (out - 0.25) / 0.75);
    const x = isSlide ? 0 : -(gap + 44) * (1 - clamp(out * 1.15));
    const size = isSlide ? 1 : 0.7 + 0.3 * clamp(out * 1.4);
    shape.current.style.width = `${width}px`;
    shape.current.style.transform = `translateX(${x}px) scaleY(${size})`;
    shape.current.style.opacity = `${isSlide ? clamp(out) : Number(out > 0.01)}`;
    // what it holds shows once there is room for it
    const shown = clamp((out - 0.6) / 0.35);
    content.current.style.opacity = `${shown}`;
    const hidden = Math.max(0, endWidth - x - width);
    content.current.style.clipPath = hidden
      ? `inset(0 ${hidden}px 0 0 round 24px)`
      : 'none';
    const amount = isSlide ? 0 : viscosity * 1.3 * clamp((1 - out) * 2.5);
    setGoo(layer.current, blur.current, id, out > 0.005 ? amount : 0);
  }, slowMotion);

  useLayoutEffect(() => {
    const to = Number(isEndShown);
    if (isFirst.current || isStill) {
      isFirst.current = false;
      jump([to]);
      return;
    }
    go([
      {
        to,
        stiffness: stiffness * 0.45,
        // nothing bounces inside the bar
        bounce: isEndShown && variant !== 'slide' ? bounce : 0
      }
    ]);
  }, [isEndShown, variant, stiffness, bounce, isStill, go, jump]);

  return (
    <Box className={styles.bar} style={{ gap }}>
      <Goo id={id} blurRef={blur} />
      <Box ref={layer} className={styles.surfaces} style={{ gap }} aria-hidden>
        <Box className={styles.surface} style={{ flex: 1 }} />
        <Box style={{ width: endWidth }}>
          <Box ref={shape} className={styles.surface} />
        </Box>
      </Box>
      <Box className={styles.main}>{children}</Box>
      <Box
        ref={content}
        className={styles.end}
        style={{ width: endWidth }}
        inert={!isEndShown}>
        {end}
      </Box>
    </Box>
  );
};

export default DropBar;
