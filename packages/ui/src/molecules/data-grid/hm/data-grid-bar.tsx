import { JSONData } from '@/types';
import {
  ActionIcon,
  Box,
  Button,
  Flex,
  Tooltip,
  useMantineTheme
} from '@mantine/core';
import { useElementSize, useMediaQuery } from '@mantine/hooks';
import { IconPlus } from '@tabler/icons-react';
import styles from './data-grid-bar.module.css';
import { getLineWidth } from './data-grid-filter.util';
import DataGridFilters from './data-grid-filters';
import { IDataGridAction, IDataGridFilters } from './types';

interface IDataGridBar<
  TRow extends Record<string, any>,
  TFilterValues extends JSONData
> {
  filters?: IDataGridFilters<TRow, TFilterValues>;
  action?: IDataGridAction;
  rows: TRow[];
}

// The line above the grid's card: its filters, then its main action on the
// right. It follows its slot's width: in a narrow one the search alone shows,
// and the action beside it keeps its icon alone.
const DataGridBar = <
  TRow extends Record<string, any>,
  TFilterValues extends JSONData
>(
  props: IDataGridBar<TRow, TFilterValues>
) => {
  const { filters, action, rows } = props;
  const theme = useMantineTheme();
  const isLaptop = useMediaQuery(
    `(min-width: ${theme.breakpoints.sm})`,
    undefined,
    { getInitialValueInEffect: false }
  );
  const { ref, width } = useElementSize();
  const lineWidth = getLineWidth(
    (filters?.meta ?? []).flatMap((group) => group.fields) as never[],
    !!action
  );
  // unknown until it is measured, before the first paint
  const isWide = isLaptop && (width === 0 || width >= lineWidth);
  const { label, icon = <IconPlus size={16} />, onClick } = action ?? {};

  return (
    <Flex ref={ref} align="flex-end" gap={isWide ? 'sm' : 'xs'}>
      {filters && (
        <Box className={styles.filters}>
          <DataGridFilters
            filters={filters}
            rows={rows}
            isLaptop={isLaptop}
            isWide={isWide}
          />
        </Box>
      )}
      {action &&
        (isWide || !filters ? (
          <Button
            className={styles.action}
            leftSection={icon}
            onClick={onClick}>
            {label}
          </Button>
        ) : (
          <Tooltip label={label}>
            <ActionIcon
              className={styles.action}
              variant="filled"
              size={36}
              aria-label={label}
              onClick={onClick}>
              {icon}
            </ActionIcon>
          </Tooltip>
        ))}
    </Flex>
  );
};

export default DataGridBar;
