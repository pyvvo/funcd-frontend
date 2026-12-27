import { PyColorsType } from '@/mantine.theme';
import { JSONData, NestedKeyOf } from '@/types';
import { IChartControl } from '../types/reactive-chart-base';

export type PieChartCustomProps<TRow extends JSONData = JSONData> = {
  /**
   * Row key of the slice names. Rows with the same name add up to one slice,
   * and `onChartClick` gets them all.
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
  /**
   * Keeps the names that the reader hides, with a click in the legend, in the
   * dashboard's form: some can be hidden at first, and other charts can follow
   * them. Without it, the chart keeps them for itself.
   */
  hide?: IChartControl;
  /**
   * Draws this many slices, the largest first, and adds up the rest as one,
   * `Others`. They are the largest of all the rows: neither a hidden name nor
   * the range that the chart follows brings in another one. Charts that share
   * their hidden names take the same `top`, for `Others` to be the same names.
   */
  top?: number;
};
