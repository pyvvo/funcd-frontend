import { JSONData } from '@/types';
import { useMemo } from 'react';
import { getFilteredRows } from './data-grid-filter.util';
import { IDataGridFilters } from './types';
import useFilterValues from './use-filter-values.hook';

/**
 * The rows that a grid's filters keep, as the grid shows them: for what a page
 * says of them elsewhere, such as its totals.
 */
export default function useFilteredRows<
  TRow extends Record<string, any>,
  TFilterValues extends JSONData = JSONData
>(rows: TRow[], filters?: IDataGridFilters<TRow, TFilterValues>) {
  const values = useFilterValues(filters);
  const meta = filters?.meta;

  return useMemo(
    () =>
      meta
        ? getFilteredRows(
            rows,
            meta.flatMap(({ fields }) => fields) as never[],
            values
          )
        : rows,
    [rows, meta, values]
  );
}
