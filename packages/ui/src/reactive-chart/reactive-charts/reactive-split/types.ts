import { JSONData, NestedKeyOf } from '@/types';
import { MantineColor } from '@mantine/core';

export type SplitCustomProps<TRow extends JSONData = JSONData> = {
  /** Row key of the parts' names: the rows of one name add up */
  nameKey: NestedKeyOf<TRow>;
  /** Row key of the parts' values */
  valueKey: NestedKeyOf<TRow>;
  /** Color per name; by default each part takes the next one of a short list */
  colors?: Record<string, MantineColor>;
  /** Row key that is true for a part that is no fact yet, which is striped */
  forecastKey?: NestedKeyOf<TRow>;
  /**
   * Name of the part that is what the others leave: the bar's end, in gray, and
   * in red below zero, when more was taken than there was
   */
  rest?: string;
  /**
   * What the parts are taken from, in the first row at another `dataKey`: the
   * bar's end is what is left of it. Without it, nor `rest`, the parts are the
   * whole.
   */
  whole?: {
    dataKey: string;
    valueKey: string;
    /** Name of what is left */
    restLabel: string;
  };
  /** Number format of the values, in the browser's locale */
  format?: Intl.NumberFormatOptions;
};
