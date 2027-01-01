import { Box } from '@mantine/core';
import { useReducedMotion } from '@mantine/hooks';
import { FC, useId, useLayoutEffect, useRef } from 'react';
import styles from './drop.module.css';
import Goo, { setGoo } from './goo';
import useSprings from './use-springs';

export interface IDropMotion {
  /**
   * `trail`: the drop goes to the new place, one almost in it and two small
   * ones behind, which it takes back. `split`: it leaves as a small drop, which grows there. `slide`: no drop, to
   * compare with
   */
  variant: 'trail' | 'split' | 'slide';
  /** How hard the springs pull */
  stiffness: number;
  /** How much it goes past its place */
  bounce: number;
  /** How much the shapes flow into each other, in pixels */
  viscosity: number;
  /** How many drops follow, 3 at most */
  drops: number;
  /** The first one's size, as a share of the height */
  dropSize: number;
  /** 1 is the real speed, 0.2 five times slower */
  slowMotion: number;
}

export interface IPlace {
  x: number;
  width: number;
}

interface IDropIndicator {
  place: IPlace | null;
  height: number;
  motion: IDropMotion;
}

// how hard each small drop is pulled, against the big one: the last is the latest
const followers = [0.5, 0.36, 0.26];

const clamp = (value: number, low = 0, high = 1) =>
  Math.min(high, Math.max(low, value));

const setShape = (
  element: HTMLElement | null,
  x: number,
  width: number,
  height: number,
  room: number
) => {
  if (!element) return;
  const isShown = width > 0.5 && height > 0.5;
  element.style.opacity = isShown ? '1' : '0';
  element.style.width = `${Math.max(0, width)}px`;
  element.style.height = `${Math.max(0, height)}px`;
  element.style.transform = `translate(${x}px, ${(room - height) / 2}px)`;
};

// The mark of the active choice, drawn as a drop under the labels.
const DropIndicator: FC<IDropIndicator> = (props) => {
  const { place, height, motion } = props;
  const { variant, stiffness, bounce, viscosity, slowMotion } = motion;
  const { drops, dropSize } = motion;
  const id = `goo-${useId().replace(/:/g, '')}`;
  const isStill = useReducedMotion();
  const layer = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const tail = useRef<HTMLDivElement>(null);
  const bead = useRef<HTMLDivElement>(null);
  // the small drops twice: one flows into the big one, and one keeps its size,
  // as what makes them flow would wipe out the smallest
  const flowing = useRef<(HTMLDivElement | null)[]>([]);
  const sharp = useRef<(HTMLDivElement | null)[]>([]);
  const blur = useRef<SVGFEGaussianBlurElement>(null);
  // where it comes from, and where it goes
  const from = useRef<IPlace | null>(null);
  const to = useRef<IPlace | null>(null);

  // whether the springs are two edges, or the way of a split
  const hasEdges = useRef(true);

  const drawTrail = (values: number[], isMoving: boolean) => {
    const target = to.current;
    if (!target) return;
    const [left, right, ...centers] = values;
    const width = Math.max(right - left, height * 0.6);
    // it gets a little thinner as it gets longer
    const stretch = clamp((width - target.width) / target.width);
    setShape(head.current, left, width, height * (1 - 0.2 * stretch), height);
    setShape(tail.current, 0, 0, 0, height);
    setShape(bead.current, 0, 0, 0, height);
    const middle = left + width / 2;
    let far = 0;
    // how far behind the middle each one may be: the first half out of the big
    // one, the others close behind it
    let reach = width / 2;
    centers.forEach((center, index) => {
      const isShown = isMoving && variant === 'trail' && index < drops;
      const size = isShown ? height * dropSize * 0.54 ** index : 0;
      if (index) reach += size * 0.7;
      const behind = Math.max(-reach, Math.min(reach, center - middle));
      if (isShown) far = Math.max(far, Math.abs(behind));
      for (const layerOf of [flowing.current, sharp.current]) {
        setShape(
          layerOf[index],
          middle + behind - size / 2,
          size,
          size,
          height
        );
      }
      reach += size / 2;
    });
    const out = (far - width / 2 + height / 2) / height;
    setGoo(layer.current, blur.current, id, viscosity * clamp(out * 2));
  };

  const drawSplit = (progress: number, isMoving: boolean) => {
    const start = from.current;
    const target = to.current;
    if (!start || !target) return;
    const startCenter = start.x + start.width / 2;
    const center = target.x + target.width / 2;
    const ahead = Math.sign(center - startCenter);
    // the old one empties, on the side it leaves by
    const left = clamp(1 - progress * 1.7);
    const oldWidth = start.width * left;
    const oldEdge = ahead > 0 ? start.x + start.width - oldWidth : start.x;
    setShape(tail.current, oldEdge, oldWidth, height * Math.sqrt(left), height);
    // a small drop goes
    const size = height * 0.62 * Math.sqrt(Math.sin(Math.PI * clamp(progress)));
    const way = startCenter + (center - startCenter) * clamp(progress * 1.25);
    setShape(bead.current, way - size / 2, size, size, height);
    // and fills the new one, past its size when it bounces
    const filled = Math.max(0, (progress - 0.45) / 0.55);
    const newWidth = target.width * (1 + (filled - 1) * (filled > 1 ? 0.5 : 1));
    setShape(
      head.current,
      center - newWidth / 2,
      newWidth,
      height * Math.min(1.04, Math.sqrt(filled)),
      height
    );
    const amount = isMoving ? viscosity * clamp((1 - progress) * 3) : 0;
    setGoo(layer.current, blur.current, id, amount);
  };

  const { go, jump } = useSprings((values, isMoving) => {
    if (values.length === 1) drawSplit(values[0], isMoving);
    else drawTrail(values, isMoving);
  }, slowMotion);

  const x = place?.x;
  const width = place?.width;
  useLayoutEffect(() => {
    if (x === undefined || width === undefined) return;
    const next = { x, width };
    const before = to.current;
    from.current = before ?? next;
    to.current = next;
    if (!before || isStill) {
      jump([x, x + width, ...followers.map(() => x + width / 2)]);
      hasEdges.current = true;
      return;
    }
    if (before.x === x && before.width === width) return;
    if (variant === 'split') {
      go([{ from: 0, to: 1, stiffness: stiffness * 0.5, bounce }]);
      hasEdges.current = false;
      return;
    }
    const isRight = x > before.x;
    const isSlide = variant === 'slide';
    // the front goes first, the back is held
    const back = isSlide ? stiffness : stiffness * 0.7;
    const edge = (value: number, start: number, isFront: boolean) => ({
      // after another variant, the springs hold no edge
      from: hasEdges.current ? undefined : start,
      to: value,
      stiffness: isFront ? stiffness : back,
      bounce: isSlide ? 0 : bounce
    });
    go([
      edge(x, before.x, !isRight),
      edge(x + width, before.x + before.width, isRight),
      ...followers.map((share) => ({
        from: hasEdges.current ? undefined : before.x + before.width / 2,
        to: x + width / 2,
        stiffness: stiffness * share,
        bounce: 0
      }))
    ]);
    hasEdges.current = true;
  }, [x, width, variant, stiffness, bounce, isStill, go, jump]);

  return (
    <>
      <Goo id={id} blurRef={blur} />
      <Box ref={layer} className={styles.layer} aria-hidden>
        <Box ref={tail} className={styles.drop} />
        <Box ref={bead} className={styles.drop} />
        <Box ref={head} className={styles.drop} />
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
      <Box className={styles.layer} aria-hidden>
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
    </>
  );
};

export default DropIndicator;
