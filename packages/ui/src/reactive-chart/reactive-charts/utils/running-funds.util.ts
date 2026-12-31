import { JSONData } from '@/types';
import dayjs from 'dayjs';
import { getChartNumber } from './chart-option.util';

export interface IFundsKeys {
  /** Row key of the day: a date, or a text as YYYY-MM-DD */
  dateKey: string;
  /** Row key of the amount: below zero for what goes out */
  valueKey: string;
}

export interface IFundsLine {
  row: JSONData;
  /** Its day, as YYYY-MM-DD */
  day: string;
  value: number;
  /** Money that should have come in by now, and has not */
  isOverdue: boolean;
  /** What is held once this row has come */
  held: number;
}

/**
 * What an amount becomes, one row after the other, the earliest first. What
 * should have come in before today and has not counts for nothing until it
 * comes; what should have gone out still counts.
 */
export const getRunningFunds = (
  funds: number,
  rows: JSONData[],
  { dateKey, valueKey }: IFundsKeys
): IFundsLine[] => {
  const today = dayjs().format('YYYY-MM-DD');
  let held = funds;
  return rows
    .map((row) => ({ row, day: dayjs(row[dateKey]).format('YYYY-MM-DD') }))
    .sort((left, right) => left.day.localeCompare(right.day))
    .map(({ row, day }) => {
      const number = getChartNumber(row[valueKey]);
      const value = Number.isNaN(number) ? 0 : number;
      const isOverdue = value > 0 && day < today;
      if (!isOverdue) held += value;
      return { row, day, value, isOverdue, held };
    });
};
