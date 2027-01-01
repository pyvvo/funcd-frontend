import { Box } from '@mantine/core';
import { useReducedMotion } from '@mantine/hooks';
import { FC, useId, useLayoutEffect, useRef } from 'react';
import styles from './drop-mark.module.css';
import Goo, { setGoo } from './goo';
import { IMotion, useMotion } from './motion';
import useSprings from './use-springs';

interface IDropMark {
  /** The way the choices are laid out */
  orientation?: 'horizontal' | 'vertical';
  /** What this mark changes of the theme's motion */
  motion?: Partial<IMotion>;
}

// Along the choices, then across them.
interface IPlace {
  start: number;
  length: number;
  side: number;
  thickness: number;
}

// how hard each drop behind is pulled, against the big one: the last is the
// latest
const followers = [0.5, 0.36, 0.26];

const clamp = (value: number, low = 0, high = 1) =>
  Math.min(high, Math.max(low, value));

/**
 * The mark of the active choice of the element it is in, which goes from one to
 * the next as the theme's motion says. It follows the first `data-active` there,
 * as Mantine's controls and the navigation have. The element gets `data-drop`,
 * for its styles to leave the mark to this one, whose color is `--drop-color`.
 */
const DropMark: FC<IDropMark> = (props) => {
  const { orientation = 'horizontal', motion } = props;
  const { variant, stiffness, bounce, viscosity, drops, dropSize, pace } =
    useMotion(motion);
  const isVertical = orientation === 'vertical';
  const id = `goo-${useId().replace(/:/g, '')}`;
  const isStill = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  // the small drops twice: one flows into the big one, and one keeps its size,
  // as what makes them flow would wipe out the smallest
  const flowing = useRef<(HTMLDivElement | null)[]>([]);
  const sharp = useRef<(HTMLDivElement | null)[]>([]);
  const blur = useRef<SVGFEGaussianBlurElement>(null);
  const place = useRef<IPlace | null>(null);

  const setShape = (
    element: HTMLElement | null,
    start: number,
    length: number,
    thickness: number
  ) => {
    if (!element || !place.current) return;
    const { side, thickness: room } = place.current;
    const across = side + (room - thickness) / 2;
    const [x, y] = isVertical ? [across, start] : [start, across];
    const [width, height] = isVertical
      ? [thickness, length]
      : [length, thickness];
    element.style.opacity = length > 0.5 ? '1' : '0';
    element.style.width = `${Math.max(0, width)}px`;
    element.style.height = `${Math.max(0, height)}px`;
    element.style.transform = `translate(${x}px, ${y}px)`;
  };

  const draw = (values: number[], isMoving: boolean) => {
    if (!place.current) return;
    const { length: rest, thickness } = place.current;
    const [start, end, ...centers] = values;
    const length = Math.max(end - start, thickness * 0.6);
    // it gets a little thinner as it gets longer
    const stretch = clamp((length - rest) / rest);
    setShape(head.current, start, length, thickness * (1 - 0.2 * stretch));
    const middle = start + length / 2;
    let far = 0;
    // how far behind the middle each one may be: the first half out of the big
    // one, the others close behind it
    let reach = length / 2;
    centers.forEach((center, index) => {
      const isShown = isMoving && variant === 'trail' && index < drops;
      const size = isShown ? thickness * dropSize * 0.54 ** index : 0;
      if (index) reach += size * 0.7;
      const behind = clamp(center - middle, -reach, reach);
      if (isShown) far = Math.max(far, Math.abs(behind));
      for (const copies of [flowing.current, sharp.current]) {
        setShape(copies[index], middle + behind - size / 2, size, size);
      }
      reach += size / 2;
    });
    const out = (far - length / 2 + thickness / 2) / thickness;
    setGoo(layer.current, blur.current, id, viscosity * clamp(out * 2));
  };

  const { go, jump } = useSprings(draw, pace);

  useLayoutEffect(() => {
    const parent = root.current?.parentElement;
    if (!parent || variant === 'none') return undefined;
    let marked: Element | null = null;
    let room = '';
    let leaving = 0;

    const follow = () => {
      const active = parent.querySelector<HTMLElement>('[data-active]');
      window.clearTimeout(leaving);
      if (!active || !root.current) {
        // one choice can be left a moment before the next one is taken
        leaving = window.setTimeout(() => {
          marked = null;
          if (root.current) root.current.style.visibility = 'hidden';
        }, 100);
        return;
      }
      // the layout's own pixels: a parent can be scaled while it opens
      const box = parent.getBoundingClientRect();
      const mark = active.getBoundingClientRect();
      const scale = box.width / parent.offsetWidth || 1;
      const x = (mark.left - box.left) / scale - parent.clientLeft;
      const y = (mark.top - box.top) / scale - parent.clientTop;
      const width = mark.width / scale;
      const height = mark.height / scale;
      const next = isVertical
        ? { start: y, length: height, side: x, thickness: width }
        : { start: x, length: width, side: y, thickness: height };
      const size = `${parent.offsetWidth} ${parent.offsetHeight}`;
      const isResized = size !== room;
      const last = place.current;
      const isSame =
        marked === active &&
        last?.start === next.start &&
        last.length === next.length &&
        last.side === next.side &&
        last.thickness === next.thickness;
      if (isSame) return;
      place.current = next;
      root.current.style.visibility = 'visible';
      const end = next.start + next.length;
      const middle = next.start + next.length / 2;
      // the first place, and a bar that changes size, are no move
      const isMove = last && marked && !(marked === active && isResized);
      marked = active;
      room = size;
      if (!isMove || isStill) {
        jump([next.start, end, ...followers.map(() => middle)]);
        return;
      }
      const isForward = next.start > last.start;
      const isSlide = variant === 'slide';
      const edge = (to: number, isFront: boolean) => ({
        to,
        // the front goes first, the back is held
        stiffness: isFront || isSlide ? stiffness : stiffness * 0.7,
        bounce: isSlide ? 0 : bounce
      });
      go([
        edge(next.start, !isForward),
        edge(end, isForward),
        ...followers.map((share) => ({
          to: middle,
          stiffness: stiffness * share,
          bounce: 0
        }))
      ]);
    };

    parent.toggleAttribute('data-drop', true);
    follow();
    const sizes = new ResizeObserver(follow);
    sizes.observe(parent);
    const changes = new MutationObserver(follow);
    changes.observe(parent, {
      subtree: true,
      childList: true,
      attributeFilter: ['data-active']
    });
    return () => {
      window.clearTimeout(leaving);
      sizes.disconnect();
      changes.disconnect();
      parent.toggleAttribute('data-drop', false);
    };
  }, [variant, stiffness, bounce, isVertical, isStill, go, jump]);

  if (variant === 'none') return null;

  return (
    <Box ref={root} className={styles.root} aria-hidden>
      <Goo id={id} blurRef={blur} />
      <Box ref={layer} className={styles.layer}>
        <Box ref={head} className={`${styles.drop} ${styles.head}`} />
        {followers.map((share, index) => (
          <Box
            key={share}
            ref={(element: HTMLDivElement | null) => {
              flowing.current[index] = element;
            }}
            className={styles.drop}
          />
        ))}
      </Box>
      <Box className={styles.layer}>
        {followers.map((share, index) => (
          <Box
            key={share}
            ref={(element: HTMLDivElement | null) => {
              sharp.current[index] = element;
            }}
            className={styles.drop}
          />
        ))}
      </Box>
    </Box>
  );
};

export default DropMark;
