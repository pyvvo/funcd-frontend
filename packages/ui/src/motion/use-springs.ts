import { useCallback, useEffect, useRef } from 'react';

export interface ISpringTarget {
  /** Where it starts again from; where it is without it */
  from?: number;
  to: number;
  /** How hard it is pulled: 300 is quick, 100 is slow */
  stiffness: number;
  /** 0 stops at the target, 0.5 goes past it a few times */
  bounce: number;
}

interface ISpring extends ISpringTarget {
  value: number;
  velocity: number;
}

// the step of the computation, in seconds: short, so it holds on a slow screen
const step = 1 / 240;

/**
 * Numbers that go to their targets as springs do. They keep their speed when a
 * target changes on the way, which a CSS transition does not. `onFrame` draws
 * them, without drawing the component again.
 */
export default function useSprings(
  onFrame: (values: number[], isMoving: boolean) => void,
  slowMotion = 1
) {
  const springs = useRef<ISpring[]>([]);
  const frame = useRef(0);
  const last = useRef(0);
  const draw = useRef(onFrame);
  const pace = useRef(slowMotion);

  useEffect(() => {
    draw.current = onFrame;
    pace.current = slowMotion;
  });

  const tick = useCallback((now: number) => {
    // a tab that was hidden does not catch up
    const elapsed = Math.min((now - last.current) / 1000, 1 / 20);
    last.current = now;
    let isMoving = false;
    for (const spring of springs.current) {
      const damping = 2 * (1 - spring.bounce) * Math.sqrt(spring.stiffness);
      for (let time = 0; time < elapsed * pace.current; time += step) {
        const pull = spring.stiffness * (spring.to - spring.value);
        spring.velocity += (pull - damping * spring.velocity) * step;
        spring.value += spring.velocity * step;
      }
      const isNear =
        Math.abs(spring.to - spring.value) < 0.002 * (1 + Math.abs(spring.to));
      if (isNear && Math.abs(spring.velocity) < 0.05) {
        spring.value = spring.to;
        spring.velocity = 0;
      } else {
        isMoving = true;
      }
    }
    draw.current(
      springs.current.map(({ value }) => value),
      isMoving
    );
    frame.current = isMoving ? requestAnimationFrame(tick) : 0;
  }, []);

  const go = useCallback(
    (targets: ISpringTarget[]) => {
      springs.current = targets.map((target, index) => ({
        ...target,
        value: target.from ?? springs.current[index]?.value ?? target.to,
        velocity:
          target.from === undefined
            ? (springs.current[index]?.velocity ?? 0)
            : 0
      }));
      if (frame.current) return;
      last.current = performance.now();
      frame.current = requestAnimationFrame(tick);
    },
    [tick]
  );

  /** At the targets at once: the first place, or a person who asks for less motion. */
  const jump = useCallback((values: number[]) => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    springs.current = values.map((value) => ({
      to: value,
      value,
      velocity: 0,
      stiffness: 300,
      bounce: 0
    }));
    draw.current(values, false);
  }, []);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return { go, jump };
}
