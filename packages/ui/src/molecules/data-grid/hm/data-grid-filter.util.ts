import {
  FieldMeta,
  InputType,
  PeriodValueType,
  resolvePeriod
} from '@/reactive-form';
import { JSONData } from '@/types';
import dayjs from 'dayjs';
import { ReactNode } from 'react';
import { get } from 'react-hook-form';

type FilterType = FieldMeta<JSONData, InputType> & {
  rowKey?: string | string[];
  isSecondary?: boolean;
};

const isEmptyValue = (value: unknown) =>
  value === null ||
  value === undefined ||
  value === '' ||
  value === false ||
  (Array.isArray(value) && value.length === 0);

const getRowKeys = ({ fieldKey, rowKey = fieldKey }: FilterType) =>
  Array.isArray(rowKey) ? rowKey : [rowKey];

// A cell may hold several values, such as the invoices of a payment.
const getCells = (row: JSONData, keys: string[]) =>
  keys
    .flatMap((key) => get(row, key) as unknown)
    .filter((cell) => cell !== null && cell !== undefined);

// Words are found whatever their case and accents.
const plain = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const getCellText = (cell: unknown) => {
  if (typeof cell === 'number') return `${cell} ${cell.toFixed(2)}`;
  if (cell instanceof Date) return dayjs(cell).format('YYYY-MM-DD');
  return String(cell);
};

const getTextTest = (value: string) => {
  const words = plain(value).split(/\s+/).filter(Boolean);
  return (cells: unknown[]) => {
    const text = plain(cells.map(getCellText).join(' '));
    return words.every((word) => text.includes(word));
  };
};

const getPeriodTest = (value: PeriodValueType, filter: FilterType) => {
  const unit = filter.type === 'period' ? filter.customProps.unit : undefined;
  const format = unit === 'month' ? 'YYYY-MM' : 'YYYY-MM-DD';
  const bounds = resolvePeriod(value, dayjs().format('YYYY-MM-DD'), unit);
  return (cells: unknown[]) =>
    !bounds ||
    cells.some((cell) => {
      const at = dayjs(cell as string | Date).format(format);
      return at >= bounds.from && at <= bounds.to;
    });
};

const getTest = (filter: FilterType, value: unknown) => {
  switch (filter.type) {
    case 'text':
    case 'textarea':
      return getTextTest(value as string);
    case 'period':
      return getPeriodTest(value as PeriodValueType, filter);
    case 'multi-select':
      return (cells: unknown[]) =>
        cells.some((cell) => (value as string[]).includes(String(cell)));
    case 'range-slider': {
      const [from, to] = value as [number, number];
      return (cells: unknown[]) =>
        cells.some((cell) => Number(cell) >= from && Number(cell) <= to);
    }
    default:
      // A select's values are texts, whatever the column holds.
      return (cells: unknown[]) =>
        cells.some((cell) => String(cell) === String(value));
  }
};

/** The rows that the filters' values keep */
export const getFilteredRows = <TRow extends JSONData>(
  rows: TRow[],
  filters: FilterType[],
  values: JSONData
) => {
  const tests = filters
    .map((filter) => ({ filter, value: values[filter.fieldKey] as unknown }))
    .filter(({ value }) => !isEmptyValue(value))
    .map(({ filter, value }) => ({
      keys: getRowKeys(filter),
      isKept: getTest(filter, value)
    }));
  if (tests.length === 0) return rows;

  return rows.filter((row) =>
    tests.every(({ keys, isKept }) => isKept(getCells(row, keys)))
  );
};

/** The fields as the bar draws them: a select without choices offers its column's values, and a text is a search */
export const getFilterFields = (
  rows: JSONData[],
  filters: FilterType[],
  icon: ReactNode
) =>
  filters.map((filter) => {
    const { type, label, customProps } = filter;
    if (type === 'text') {
      return {
        ...filter,
        customProps: {
          placeholder: label,
          leftSection: icon,
          clearable: true,
          ...customProps
        }
      };
    }
    if (type === 'select' || type === 'multi-select') {
      const keys = getRowKeys(filter);
      const data =
        customProps?.data ??
        [
          ...new Set(rows.flatMap((row) => getCells(row, keys)).map(String))
        ].sort((left, right) => left.localeCompare(right));
      return {
        ...filter,
        customProps: { placeholder: label, ...customProps, data }
      };
    }
    return filter;
  }) as FilterType[];

/** The narrowest slot, in pixels, that holds the most useful fields on one line, beside the grid's main action */
export const getLineWidth = (filters: FilterType[], withAction: boolean) => {
  const shown = filters.filter(({ isSecondary }) => !isSecondary);
  const hasMore = shown.length < filters.length;
  const widths = [
    // a period is its presets, then the button of its own range
    ...shown.map(({ type, customProps }) =>
      type === 'period' ? 130 + 44 * (customProps?.presets?.length ?? 0) : 120
    ),
    ...(hasMore ? [130] : []),
    ...(withAction ? [170] : [])
  ];
  return widths.reduce((total, width) => total + width + 12, 0);
};

/** How many filters hold another value than at their start */
export const countActiveFilters = (
  filters: FilterType[],
  values: JSONData,
  defaultValues: JSONData = {}
) =>
  filters.filter(({ fieldKey }) => {
    const value = values[fieldKey] as unknown;
    const start = get(defaultValues, fieldKey) as unknown;
    if (isEmptyValue(value) && isEmptyValue(start)) return false;
    return JSON.stringify(value) !== JSON.stringify(start);
  }).length;
