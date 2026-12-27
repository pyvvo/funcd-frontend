import { JSONData, NestedKeyOf } from '@/types';
import { IChartControl, IChartSeries } from '../types/reactive-chart-base';

export type LineChartCustomProps<TRow extends JSONData = JSONData> = {
  /** Row key of the x axis values */
  xKey: NestedKeyOf<TRow>;
  series: IChartSeries<TRow>[];
  /** Draws curved lines */
  smooth?: boolean;
  /** Fills the area under each line */
  area?: boolean;
  /**
   * A slider under the lines that keeps a part of the x axis: drag its ends, or
   * the part between them. A range set in the form moves the slider, and new
   * rows that hold none of its x values start it again from the whole axis.
   */
  range?: IChartControl;
  /**
   * Keeps the names that the reader hides, with a click in the legend, in the
   * dashboard's form: some can be hidden at first, and other charts can follow
   * them. Without it, the chart keeps them for itself.
   */
  hide?: IChartControl;
};
