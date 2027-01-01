import { JSONData } from '@/types';
import dayjs from 'dayjs';
import { getChartNumber, getRunningFunds } from '../utils';
import { ListCustomProps, ListLevelType } from './types';

export interface IListLine {
  row: JSONData;
  value: number;
  /** Its day, as YYYY-MM-DD, in a list by day */
  day?: string;
  level: ListLevelType;
  /** Whether what pays it no longer covers it on its day */
  isUncovered: boolean;
}

const levels: ListLevelType[] = ['danger', 'warning', 'info'];

const toLevel = (value: unknown) =>
  levels.find((level) => level === value) ?? 'info';

/** The rows that a list draws, in its order: by day, by level, by value, or as they come. */
export const getListLines = (
  rows: JSONData[],
  props: ListCustomProps,
  funds: number
): IListLine[] => {
  const { valueKey, dateKey, levelKey, withBar, top = 5 } = props;
  if (dateKey) {
    const dated = getRunningFunds(funds, rows, {
      dateKey,
      valueKey: valueKey ?? ''
    });
    const last = dated.filter(({ value }) => value < 0)[top - 1];
    return (last ? dated.slice(0, dated.indexOf(last) + 1) : dated).map(
      ({ row, day, value, held }) => ({
        row,
        day,
        value,
        level: 'info',
        isUncovered: value < 0 && held < 0
      })
    );
  }
  const lines = rows.map((row) => ({
    row,
    value: (valueKey && getChartNumber(row[valueKey])) || 0,
    level: toLevel(
      typeof levelKey === 'function' ? levelKey(row) : levelKey && row[levelKey]
    ),
    isUncovered: false
  }));
  if (levelKey) {
    lines.sort(
      (left, right) => levels.indexOf(left.level) - levels.indexOf(right.level)
    );
  } else if (withBar) {
    lines.sort((left, right) => right.value - left.value);
  }
  return lines.slice(0, top);
};

/** How far a day is: Today, In 5 days, 2 days late. */
export const getDayDistance = (day: string) => {
  const days = dayjs(day).diff(dayjs().startOf('day'), 'day');
  if (days < -1) return `${-days} days late`;
  if (days === -1) return '1 day late';
  if (days === 0) return 'Today';
  return days === 1 ? 'Tomorrow' : `In ${days} days`;
};
