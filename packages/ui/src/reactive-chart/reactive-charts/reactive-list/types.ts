import { LevelType } from '@/atoms';
import { JSONData, NestedKeyOf } from '@/types';
import { IChartLink } from '../utils/chart-panel';

export type ListLevelType = LevelType;

export type ListCustomProps<TRow extends JSONData = JSONData> = {
  /** Row key of the names */
  nameKey: NestedKeyOf<TRow>;
  /**
   * Row key of a second line under the name, or a callback that writes it. In a
   * list by day, it takes the place of how far the day is
   */
  hintKey?: NestedKeyOf<TRow> | ((row: TRow) => string | undefined);
  /** Row key of what comes before the name in bold, such as a count */
  countKey?: NestedKeyOf<TRow>;
  /** Row key of the values, which the title adds up unless the rows have a day */
  valueKey?: NestedKeyOf<TRow>;
  /** Number format of the values, in the browser's locale */
  format?: Intl.NumberFormatOptions;

  /** Draws the first letter of each name in front of it */
  withInitial?: boolean;
  /**
   * Row key of a day, a date or a text as YYYY-MM-DD, which is drawn in front of the name, with
   * how far it is under it, unless a hint says more. The earliest comes first, and the values say which
   * way they go: those below zero go out.
   */
  dateKey?: NestedKeyOf<TRow>;
  /**
   * Row key of how serious each row is, `info`, `warning` or `danger`, or a
   * callback that says it: it is drawn as an icon in front of the name. The most
   * serious comes first.
   */
  levelKey?: NestedKeyOf<TRow> | ((row: TRow) => ListLevelType);
  /** Draws a bar under each row, its value against the largest, which comes first */
  withBar?: boolean;

  /** Row key of how much each value moved */
  changeKey?: NestedKeyOf<TRow>;
  /** Which way is good news for a value that moved, `up` by default */
  goodWhen?: 'up' | 'down';
  /**
   * For rows with a day, what pays those that go out, in the first row at
   * another `dataKey`: one that it no longer covers, on its day, says so
   */
  funds?: { dataKey: string; valueKey: string };

  /**
   * Row key of the app's path that a click on the row opens, or a callback that
   * gives it
   */
  toKey?: NestedKeyOf<TRow> | ((row: TRow) => string | undefined);
  /** Where the other rows are */
  link?: IChartLink;
  /**
   * How many rows show: 5 by default. With a day, it counts those that go out,
   * and those that come in between them show too.
   */
  top?: number;
  /** Shown when there is no row */
  emptyText?: string;
};
