/** How the bars let through what is behind them: one definition for an app, in its theme's `other.glass`. */
export interface IGlass {
  /** How blurred what is behind is, in pixels */
  blur: number;
  /** How much of a bar's own color stays: 1 hides what is behind, 0 is clear */
  opacity: number;
  /** How vivid the colors behind are: 1 is as they are */
  saturation: number;
  /** How bright the line on a bar's top edge is, from 0 to 1 */
  edge: number;
}

/** An app's theme gives what it changes: an opacity of 1 makes the bars solid. */
export const defaultGlass: IGlass = {
  blur: 5,
  opacity: 0.15,
  saturation: 1.6,
  edge: 0.06
};

/** The CSS variables of the bars. A theme gives only what it changes. */
export const glassVariables = (glass?: Partial<IGlass>) => {
  const { blur, opacity, saturation, edge } = { ...defaultGlass, ...glass };
  const filter = `blur(${blur}px) saturate(${saturation})`;

  return {
    '--mantine-glass-filter': filter,
    // nothing shows through a solid bar: do not compute it
    '--mantine-glass-bar-filter': opacity < 1 ? filter : 'none',
    '--mantine-glass-opacity': `${opacity * 100}%`,
    '--mantine-glass-edge': `${edge * 100}%`
  };
};
