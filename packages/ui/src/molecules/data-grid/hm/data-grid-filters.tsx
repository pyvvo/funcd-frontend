import { IReactiveFieldMeta, ReactiveForm } from '@/reactive-form';
import { FormProps, JSONData } from '@/types';
import { Box, Button, Flex, Popover, useMantineTheme } from '@mantine/core';
import { useClickOutside, useDisclosure, useMediaQuery } from '@mantine/hooks';
import { IconAdjustmentsHorizontal, IconSearch } from '@tabler/icons-react';
import { useMemo, useState } from 'react';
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

const toMeta = (fields: unknown[]) =>
  [{ name: 'filters', fields }] as IReactiveFieldMeta<JSONData>[];

// The grid's search and filters. The most useful ones show, and a button holds
// those that are secondary, in a popover on a wide screen. On a phone the search
// alone shows, and the button opens the others in a drawer.
const DataGridFilters = <
  TRow extends Record<string, any>,
  TFilterValues extends JSONData
>(
  props: IDataGridFiltersBar<TRow, TFilterValues>
) => {
  const { filters, rows } = props;
  const { meta, gap = 'sm' } = filters;
  const form = filters.form as unknown as FormProps<JSONData>;
  const theme = useMantineTheme();
  const isLaptop = useMediaQuery(
    `(min-width: ${theme.breakpoints.sm})`,
    undefined,
    { getInitialValueInEffect: false }
  );
  const [opened, { toggle, close }] = useDisclosure(false);
  const [button, setButton] = useState<HTMLElement | null>(null);
  const [panel, setPanel] = useState<HTMLElement | null>(null);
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
  const [shown, others] = useMemo(() => {
    const isShown = ({ type, isSecondary }: (typeof fields)[number]) =>
      isLaptop ? !isSecondary : type === 'text';
    return [
      fields.filter((field) => isShown(field)),
      fields.filter((field) => !isShown(field))
    ];
  }, [fields, isLaptop]);
  const shownMeta = useMemo(() => toMeta(shown), [shown]);
  const othersMeta = useMemo(() => toMeta(others), [others]);

  // A choice of a field in the popover opens in a portal of its own.
  useClickOutside(
    (event) => {
      const target = event.target as HTMLElement;
      if (isLaptop && !target.closest('[data-portal]')) close();
    },
    null,
    [button, panel]
  );

  const active = countActiveFilters(
    others,
    values,
    form.formState.defaultValues
  );
  const more = others.length > 0 && (
    <Button
      ref={setButton}
      className={styles.more}
      variant={active > 0 ? 'filled' : 'light'}
      leftSection={<IconAdjustmentsHorizontal size={16} />}
      aria-expanded={opened}
      onClick={toggle}>
      {active > 0 ? `Filters (${active})` : 'Filters'}
    </Button>
  );
  const otherFields = (
    <Box className={`${styles.root} ${styles.others}`}>
      <ReactiveForm meta={othersMeta} form={form} />
    </Box>
  );

  if (isLaptop) {
    return (
      <Flex
        className={styles.root}
        align="flex-end"
        gap={gap}
        data-testid="grid-filters">
        <ReactiveForm meta={shownMeta} form={form} layout="row" gap={gap} />
        {more && (
          <Popover
            opened={opened}
            onDismiss={close}
            closeOnClickOutside={false}
            position="bottom-end"
            radius="lg"
            shadow="md">
            <Popover.Target>{more}</Popover.Target>
            <Popover.Dropdown ref={setPanel} miw={280}>
              {otherFields}
            </Popover.Dropdown>
          </Popover>
        )}
      </Flex>
    );
  }

  return (
    <Box
      className={`${styles.root} ${styles.phone}`}
      data-testid="grid-filters">
      <Box className={styles.search}>
        <ReactiveForm meta={shownMeta} form={form} />
      </Box>
      {more}
      <BottomDrawer opened={opened} onClose={close} title="Filters">
        {otherFields}
      </BottomDrawer>
    </Box>
  );
};

export default DataGridFilters;
