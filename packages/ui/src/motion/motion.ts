import { useMantineTheme } from '@mantine/core';

/** How a mark goes from one choice to the next: one definition for an app, in its theme's `other.motion`. */
export interface IMotion {
  /**
   * `trail`: a drop goes, one almost in it and two small ones behind, which it
   * takes back. `slide`: the mark alone. `none`: it is at once in its place
   */
  variant: 'none' | 'slide' | 'trail';
  /** How hard the springs pull: 300 is quick, 100 is slow */
  stiffness: number;
  /** How much it goes past its place: 0 stops there, 0.5 comes back a few times */
  bounce: number;
  /** How much the shapes flow into each other, in pixels */
  viscosity: number;
  /** How many drops follow, 3 at most */
  drops: number;
  /** The first one's size, as a share of the mark's */
  dropSize: number;
  /** 1 is the real speed, 0.2 five times slower, to look at each step */
  pace: number;
}

/** An app has no motion until its theme names a variant. */
export const defaultMotion: IMotion = {
  variant: 'none',
  stiffness: 260,
  bounce: 0.25,
  viscosity: 5,
  drops: 3,
  dropSize: 0.7,
  pace: 1
};

/** The theme's motion. A theme gives only what it changes, and so can a component. */
export const useMotion = (own?: Partial<IMotion>): IMotion => {
  const { other } = useMantineTheme();
  return { ...defaultMotion, ...other.motion, ...own };
};
