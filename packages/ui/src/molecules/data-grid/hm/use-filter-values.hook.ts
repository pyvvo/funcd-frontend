import { JSONData } from '@/types';
import { useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { IDataGridFilters } from './types';

const noFields: string[] = [];

/** The values of a grid's filters alone, by `fieldKey`: the form may hold others */
export default function useFilterValues<
  TRow extends Record<string, any>,
  TFilterValues extends JSONData
>(filters?: IDataGridFilters<TRow, TFilterValues>): JSONData {
  // A grid without filters watches a form of its own, which holds nothing.
  const ownForm = useForm<JSONData>();
  const { control } = (filters?.form ?? ownForm) as typeof ownForm;
  const meta = filters?.meta;
  const fieldKeys = useMemo(
    () =>
      meta?.flatMap(({ fields }) =>
        fields.map(({ fieldKey }) => String(fieldKey))
      ) ?? noFields,
    [meta]
  );
  const values = useWatch({ control, name: fieldKeys });

  return useMemo(
    () =>
      Object.fromEntries(
        fieldKeys.map((fieldKey, index) => [fieldKey, values[index]])
      ),
    [fieldKeys, values]
  );
}
