import { JSONData } from '@/types';
import { getValuePath } from '@/utils';
import { get } from 'react-hook-form';
import { ChartHiddenType, ChartRangeType, IChartFilter } from '../types';

interface IKeptData {
  data: JSONData;
  /** Path to the chart's rows in `data` */
  dataKey: string;
  filteredBy: IChartFilter[];
  /** The form's values at the filters' `fieldKey`, in their order */
  values: unknown[];
}

const isEmptyValue = (value: unknown) =>
  value === null || value === undefined || value === '';

const isKept = (cell: string | number, value: unknown) => {
  if (isEmptyValue(value)) return true;
  if (typeof value !== 'object') return cell === value;
  if ('hidden' in (value as object)) {
    const { hidden, others = [] } = value as ChartHiddenType;
    return ![...hidden, ...others].includes(String(cell));
  }
  const { from, to } = value as ChartRangeType;
  return cell >= from && cell <= to;
};

/**
 * The single values alone, such as a select's, which say what the chart is
 * about: not a range nor hidden names, which the reader keeps changing.
 */
export const getSingleValues = (values: unknown[]) =>
  values.map((value) => (typeof value === 'object' ? null : value));

// A copy of `data` with other rows at a dot path; the rest is shared.
const replaceRows = (
  data: JSONData,
  [key, ...path]: string[],
  rows: JSONData[]
): JSONData => ({
  ...data,
  [key]: path.length > 0 ? replaceRows(data[key], path, rows) : rows
});

/** The dashboard's `data`, with the chart's rows that the form's values keep */
export const getKeptData = (params: IKeptData) => {
  const { data, dataKey, filteredBy, values } = params;
  const path = dataKey.split('.');
  const rows = getValuePath(path, data);
  if (!Array.isArray(rows) || values.every(isEmptyValue)) return data;

  return replaceRows(
    data,
    path,
    (rows as JSONData[]).filter((row) =>
      filteredBy.every(({ rowKey }, index) =>
        isKept(get(row, rowKey), values[index])
      )
    )
  );
};
