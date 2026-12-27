import { PyColorsType } from '@/mantine.theme';
import { JSONData, NestedKeyOf } from '@/types';

export type PieChartCustomProps<TRow extends JSONData = JSONData> = {
  /**
   * Row key of the slice names. Rows with the same name add up to one slice,
   * and `onChartClick` gets the first of them.
   */
  nameKey: NestedKeyOf<TRow>;
  /** Row key of the slice values */
  valueKey: NestedKeyOf<TRow>;
  /** Draws a ring instead of a full pie, with the total in the middle */
  donut?: boolean;
  /** Theme palette per slice name, for slices that mean a status; by default the chart theme picks one */
  colors?: Record<string, PyColorsType>;
  /**
   * Number format of the slice values in the tooltip and of the donut's
   * total, in the browser's locale: `{ style: 'currency', currency: 'EUR' }`.
   * A format that `Intl.NumberFormat` rejects shows an error card instead of
   * the chart.
   */
  format?: Intl.NumberFormatOptions;
};
