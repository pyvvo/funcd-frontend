import { ECOption } from '@/molecules/hm-chart';
import { DataKeyOf, JSONData, RowOf } from '@/types';
import { ReactElement, ReactNode } from 'react';
import {
  ChartType,
  CommonChartProps,
  IChartControl,
  IChartFilter,
  IConditionalChartProp
} from '../reactive-charts/types';

export interface IChartLayout {
  /** Start column, from 0 to 11 */
  x: number;
  /** Start row, from 0 */
  y: number;
  /** Width in columns, from 1 to 12 */
  w: number;
  /**
   * Height in rows, or `content` for the height of what it holds, which suits
   * a list; leave it out for a height that follows the width
   */
  h?: number | 'content';
  /** Minimum height in rows, ignored when `h` is set */
  minRows?: number;
  /** Maximum height in rows, ignored when `h` is set */
  maxRows?: number;
  /** Maximum width of the chart, in pixels */
  maxWidth?: number;
}

interface IPlacedChart {
  /** Stable id of the chart: React key, test id and saved layouts */
  chartKey: string;
  /** Title displayed above the chart */
  title: string;
  /** Position on the group's 12-column grid */
  layout: IChartLayout;
}

interface IPartialReactiveChart<
  TChartType extends ChartType,
  TDataKey extends string
> {
  /** Path to the chart's rows in the dashboard's `data` */
  dataKey: TDataKey;
  /** ECharts option merged last; plain values only, so the meta can be saved */
  options?: ECOption;
  /** Chart type => "bar", "line", "pie", "card", "list"... */
  type: TChartType;
}

type ReactiveChartMeta<
  TChartData extends JSONData,
  TDataKey extends string,
  TChartType extends ChartType
> = IConditionalChartProp<RowOf<TChartData, TDataKey>>[TChartType] &
  IPartialReactiveChart<TChartType, TDataKey> & {
    /**
     * Values of the form that the chart follows, such as another chart's
     * `range`: it draws the rows that they all keep
     */
    filteredBy?: IChartFilter<RowOf<TChartData, TDataKey>>[];
  };

/** What a chart draws, with custom props typed from the rows at its `dataKey` */
type DrawnChartMeta<
  TChartData extends JSONData,
  TChartType extends ChartType
> = {
  [TDataKey in DataKeyOf<TChartData>]: TChartType extends ChartType
    ? ReactiveChartMeta<TChartData, TDataKey, TChartType>
    : never;
}[DataKeyOf<TChartData>];

/** One chart; its custom props are typed from the rows at its `dataKey` */
export type ChartMeta<
  TChartData extends JSONData,
  TChartType extends ChartType = ChartType
> = DrawnChartMeta<TChartData, TChartType> & IPlacedChart;

interface IChartView {
  /** The value in the form while the reader looks at this view */
  viewKey: string;
  /** Name of the view in the switch */
  label: string;
  /** Title displayed above the chart in this view, instead of the chart's */
  title?: string;
}

/**
 * One chart with several views, such as a total and its parts: a switch on the
 * right of its title picks one of them, the first one at the start. The views
 * can draw other rows, in another type of chart.
 */
export type ChartViewsMeta<TChartData extends JSONData> = IPlacedChart &
  IChartControl & {
    views: (DrawnChartMeta<TChartData, Exclude<ChartType, 'card'>> &
      IChartView)[];
  };

/**
 * A chart's meta without the typing that ties its keys to the dashboard's
 * data. DynamicChart takes this shape: TypeScript can't relate two
 * `ChartMeta<TChartData>` built inside a generic component.
 */
export interface IDynamicChartMeta
  extends IPartialReactiveChart<ChartType, string>, IPlacedChart {
  customProps: CommonChartProps<JSONData>;
  filteredBy?: IChartFilter[];
}

/** The same for a chart with several views */
export interface IDynamicViewsMeta extends IPlacedChart, IChartControl {
  views: (Omit<IDynamicChartMeta, keyof IPlacedChart> & IChartView)[];
}

export interface IReactiveChartMeta<TChartData extends JSONData> {
  /** Stable id of the group */
  groupKey: string;
  /** Title displayed above the group */
  name?: string;
  charts: (ChartMeta<TChartData> | ChartViewsMeta<TChartData>)[];
}

export type ChartGroupComponentType = ReactElement<{ children?: ReactNode }>;
