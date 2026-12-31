import { IReactiveFieldMeta, ReactiveForm } from '@/reactive-form';
import { FormProps, JSONData } from '@/types';
import { Box, Button, useMantineTheme } from '@mantine/core';
import { useDisclosure, useMediaQuery } from '@mantine/hooks';
import { IconAdjustmentsHorizontal, IconSearch } from '@tabler/icons-react';
import { useMemo } from 'react';
import BottomDrawer from '../../avatar-menu/bottom-drawer';
import { countActiveFilters, getFilterFields } from './data-grid-filter.util';
import styles from './data-grid-filters.module.css';
import { IDataGridFilters } from './types';
import useFilterValues from './use-filter-values.hook';

interface IDataGridFiltersBar<
  TRow extends Record<string, any>,
  TFilterValues extends JSONData
> {
  filters: IDataGridFilters<TRow, TFilterValues>;
  rows: TRow[];
}

// The grid's search and filters: side by side on a wide screen. On a phone the
// search stays, and one button opens the others in a drawer from the bottom.
const DataGridFilters = <
  TRow extends Record<string, any>,
  TFilterValues extends JSONData
>(
  props: IDataGridFiltersBar<TRow, TFilterValues>
) => {
  const { filters, rows } = props;
  const { meta } = filters;
  const form = filters.form as unknown as FormProps<JSONData>;
  const theme = useMantineTheme();
  const isLaptop = useMediaQuery(
    `(min-width: ${theme.breakpoints.sm})`,
    undefined,
    { getInitialValueInEffect: false }
  );
  const [opened, { open, close }] = useDisclosure(false);
  const values = useFilterValues(filters);
  const fields = useMemo(
    () =>
      getFilterFields(
        rows,
        meta.flatMap((group) => group.fields) as never[],
        <IconSearch size={16} />
      ),
    [rows, meta]
  );
  const [all, searches, others] = useMemo(
    () =>
      [
        fields,
        fields.filter(({ type }) => type === 'text'),
        fields.filter(({ type }) => type !== 'text')
      ].map(
        (kept) =>
          [{ name: 'filters', fields: kept }] as IReactiveFieldMeta<JSONData>[]
      ),
    [fields]
  );

  if (isLaptop) {
    return (
      <Box className={styles.root} data-testid="grid-filters">
        <ReactiveForm meta={all} form={form} layout="row" />
      </Box>
    );
  }

  const count = countActiveFilters(
    others[0].fields as never[],
    values,
    form.formState.defaultValues
  );

  return (
    <Box
      className={`${styles.root} ${styles.phone}`}
      data-testid="grid-filters">
      <Box className={styles.search}>
        <ReactiveForm meta={searches} form={form} />
      </Box>
      {others[0].fields.length > 0 && (
        <Button
          variant={count > 0 ? 'filled' : 'elevated'}
          leftSection={<IconAdjustmentsHorizontal size={16} />}
          onClick={open}>
          {count > 0 ? `Filters (${count})` : 'Filters'}
        </Button>
      )}
      <BottomDrawer opened={opened} onClose={close} title="Filters">
        <Box className={styles.root} px="sm" pb="sm">
          <ReactiveForm meta={others} form={form} />
        </Box>
      </BottomDrawer>
    </Box>
  );
};

export default DataGridFilters;
