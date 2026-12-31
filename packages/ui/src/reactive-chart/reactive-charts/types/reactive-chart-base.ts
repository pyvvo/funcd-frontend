import { PyColorsType } from '@/mantine.theme';
import { ECOption } from '@/molecules/hm-chart';
import { FormProps, JSONData, NestedKeyOf } from '@/types';
import { ECElementEvent } from 'echarts/core';

export type ChartType = 'bar' | 'line' | 'pie' | 'card' | 'split' | 'list';

export interface IChartClickParams {
  chartKey: string;
  /** The clicked row, as it is in `data`: the first of `rows` */
  row: JSONData;
  /**
   * The rows of the clicked bar, point or slice, as they are in `data`: all
   * those that it adds up
   */
  rows: JSONData[];
  event: ECElementEvent;
}

export interface IChartSeries<TRow extends JSONData = JSONData> {
  /** Row key holding the values */
  key: NestedKeyOf<TRow>;
  /** Legend and tooltip label */
  name: string;
  /** Theme palette of the series; by default the chart theme picks one */
  color?: PyColorsType;
  /**
   * Number format of the values in the tooltip and on the value axis, in the
   * browser's locale: `{ style: 'currency', currency: 'EUR' }`, or
   * `{ style: 'unit', unit: 'percent' }` for values from 0 to 100. The value
   * axis takes the first series' format, in compact notation (€1.5K) unless
   * the format sets its own `notation`. A format that `Intl.NumberFormat`
   * rejects shows an error card instead of the chart.
   */
  format?: Intl.NumberFormatOptions;
}

/**
 * A part of a chart that the reader changes, such as the range of its x axis.
 * Its value is in the dashboard's form, under `fieldKey`, as a field's value
 * is; a chart without a form keeps it for itself.
 */
export interface IChartControl {
  /** Key of the control's value in the form */
  fieldKey: string;
}

/**
 * The value of a `range` control: the x values at the two ends, both
 * included. The form holds null, or nothing, while the range is the whole
 * axis.
 */
export type ChartRangeType = { from: string | number; to: string | number };

/**
 * The value of a `hide` control: the names that the reader hides. `Others`,
 * which a chart's `top` makes of the smallest ones, is no row's name: while it
 * is hidden, `others` holds the names that it stands for.
 */
export type ChartHiddenType = { hidden: string[]; others?: string[] };

/**
 * A value of the dashboard's form that a chart follows: the chart draws the
 * rows that the value keeps. A range, such as another chart's `range`, keeps
 * the rows between its two ends, compared as text or as numbers, which suits
 * dates, `YYYY-MM` months and numbers. The names that another chart's `hide`
 * holds drop their rows; a row without a name stays. A single value, such as a
 * select's, keeps the rows that hold it, and an empty one keeps them all.
 */
export interface IChartFilter<TRow extends JSONData = JSONData> {
  /** Key of the value in the form */
  fieldKey: string;
  /** Row key that the value is compared with */
  rowKey: NestedKeyOf<TRow>;
}

export type CommonChartProps<TChartProps extends JSONData> = {
  hidden?: boolean;
} & TChartProps;

export interface IReactiveChart<
  TChartProps extends JSONData,
  TChartData extends JSONData = JSONData
> {
  /** Key is used for the React key and the test id */
  chartKey: string;
  /** Path to the chart's rows in `data` */
  dataKey: string;
  /** Title displayed above the chart */
  title: string;
  /** ECharts option merged last, for what the custom props don't cover */
  options?: ECOption;
  data: TChartData;
  /**
   * `data` before the range and the hidden names that the chart follows, when
   * it differs: a name takes its place and its color from all these rows, and
   * keeps them while the reader moves the range
   */
  allData?: TChartData;
  loading?: boolean;
  /**
   * The form of the dashboard's filter bar, whose values a card's callbacks
   * receive, and which holds the values of the charts' own controls
   */
  filtersForm?: FormProps<JSONData>;
  /**
   * Draws the chart in a card, under its title, which is the default; a chart
   * inside another card, such as one of several views, does without
   */
  withCard?: boolean;
  onChartClick?: (params: IChartClickParams) => void;
  customProps: CommonChartProps<TChartProps>;
}

export type ReactiveChartStoryType<
  TChartProps extends JSONData,
  TChartData extends JSONData = JSONData
> = Omit<
  IReactiveChart<TChartProps, TChartData>,
  'data' | 'filtersForm' | 'onChartClick'
>;
