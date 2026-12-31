import { JSONData } from '@/types';
import {
  Box,
  rem,
  useComputedColorScheme,
  useMantineTheme
} from '@mantine/core';
import DataGrid from 'react-data-grid';
import 'react-data-grid/lib/styles.css';
import styles from './hm-data-grid.module.css';
import DataGridBar from './hm/data-grid-bar';
import DataGridContainer from './hm/data-grid-container';
import EmptyRows from './hm/empty-rows';
import RenderCheckbox from './hm/render-checkbox';
import { IHMDataGrid, RowHeight } from './hm/types';
import useRGDParser from './hm/use-data-gri-parser.hook';
import useFilteredRows from './hm/use-filtered-rows.hook';
import useRenderRow from './hm/use-render-row.hook';

const HMDataGrid = <
  TRow extends Record<string, any>,
  TFilterValues extends JSONData = JSONData
>(
  props: IHMDataGrid<TRow, TFilterValues>
) => {
  const theme = useMantineTheme();
  const {
    columns,
    components = { DGSelectComponent: RenderCheckbox },
    onRowsChange,
    rows,
    selectedRows,
    headerRowHeight,
    rowHeight = RowHeight.standard,
    maxRows,
    onRowClick,
    onSelectedRowsChange,
    onSort,
    rowKeyGetter = (row: TRow) => row.id,
    withColumnResizing = false,
    withRowSelection = false,
    withSorting = false,
    withFill = false,
    filters,
    action,
    footer,
    emptyIcon,
    emptyText,
    withCellOutline = false,
    selectionActions,
    selectedText,
    clearText
  } = props;
  const computedColorScheme = useComputedColorScheme('light');

  const shownRows = useFilteredRows(rows, filters);

  const params = {
    components,
    columns,
    rows: shownRows,
    onRowsChange,
    selectedRows,
    headerRowHeight,
    rowHeight,
    onRowClick,
    onSelectedRowsChange,
    onSort,
    rowKeyGetter,
    withColumnResizing,
    withRowSelection,
    withSorting
  };

  // this hook is required for flattering row and row render
  const data = useRenderRow<TRow>(params);

  const parsedData = useRGDParser<TRow>(data);

  const grid = (
    <>
      <DataGridContainer
        theme={theme}
        className={styles.root}
        selectedRowCount={selectedRows?.size ?? 0}
        selectionActions={selectionActions}
        selectedText={selectedText}
        clearText={clearText}
        onClearSelection={
          onSelectedRowsChange
            ? () => onSelectedRowsChange(new Set())
            : undefined
        }
        footer={typeof footer === 'function' ? footer(shownRows) : footer}
        mod={{
          fill: withFill,
          clickable: !!onRowClick,
          'cell-outline': withCellOutline
        }}
        style={{
          '--data-grid-row-height': rem(rowHeight),
          '--data-grid-max-rows': maxRows
        }}>
        {/* The CSS turns the row height and `maxRows` into the grid's maximum
            height; without `maxRows` the grid shows every row. */}
        <DataGrid
          {...parsedData}
          className={computedColorScheme === 'dark' ? 'rdg-dark' : 'rdg-light'}
          renderers={{
            ...parsedData.renderers,
            noRowsFallback: <EmptyRows icon={emptyIcon} text={emptyText} />
          }}
        />
      </DataGridContainer>
      {/* <Pagination total={10} /> */}
    </>
  );

  if (!filters && !action) return grid;

  return (
    <Box className={styles.filtered} mod={{ fill: withFill }}>
      <DataGridBar filters={filters} action={action} rows={rows} />
      {grid}
    </Box>
  );
};

export default HMDataGrid;
