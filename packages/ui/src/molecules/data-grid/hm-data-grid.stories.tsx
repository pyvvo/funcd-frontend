import {
  FormBuilder,
  ReactivePeriod,
  ReactiveSelect,
  ReactiveTextField
} from '@/reactive-form';
import { action } from 'storybook/actions';
import type { Meta, StoryObj } from '@storybook/react';
import {
  ActionIcon,
  Box,
  Button,
  Group,
  MantineColor,
  Text
} from '@mantine/core';
import {
  IconBrandNodejs,
  IconBrandPython,
  IconBuildingStore,
  IconChevronLeft,
  IconChevronRight,
  IconCircleDashed,
  IconCode,
  IconSearch,
  IconTrash
} from '@tabler/icons-react';
import dayjs from 'dayjs';
import { ReactNode, useState } from 'react';
import { useForm } from 'react-hook-form';
import { expect, fireEvent, userEvent, waitFor, within } from 'storybook/test';
import HMDG from './hm-data-grid';
import IconLabelCell from './hm/icon-label-cell';
import ProgressCell from './hm/progress-cell';
import StatusCell from './hm/status-cell';
import TimeAgoCell from './hm/time-ago-cell';
import TitleCell from './hm/title-cell';
import { IColumn, IDataGridFilters, IHMDataGrid } from './hm/types';
import useFilteredRows from './hm/use-filtered-rows.hook';

FormBuilder.defineWidget({ name: 'text', component: ReactiveTextField });
FormBuilder.defineWidget({ name: 'select', component: ReactiveSelect });
FormBuilder.defineWidget({ name: 'period', component: ReactivePeriod });

type Story = StoryObj<IHMDataGrid<ICollector>>;

const _rows: ICollector[] = [
  {
    id: 'sdsds',
    name: 'Test1',
    operator: 'orange',
    subscriber: 'birdz1',
    email: 'test1@mail.coom',
    password: '',
    isActive: true
  },
  {
    id: 'sddsdgdds',
    name: 'Test2',
    operator: 'orange',
    subscriber: 'birdz2',
    email: 'test2@mail.coom',
    password: '',
    isActive: true
  },
  {
    id: 'sdsdsae',
    name: 'Test3',
    operator: 'orange',
    subscriber: 'birdz3',
    email: 'test3@mail.coom',
    password: '',
    isActive: false
  },
  {
    id: 'sdsdsz32',
    name: 'Test4',
    operator: 'orange',
    subscriber: 'birdz4',
    email: 'test3@mail.coom',
    password: '',
    isActive: false
  }
];

const meta: Meta<typeof HMDG> = {
  /* 👇 The title prop is optional.
   * See https://storybook.js.org/docs/7.0/react/configure/overview#configure-story-loading
   * to learn how to generate automatic titles
   */
  title: 'Features/DataGrid',
  component: HMDG
};

export default meta;

interface ICollector {
  id: string;
  name: string;
  operator: string;
  subscriber: string;
  email: string;
  password: string;
  isActive: boolean;
}

const columns: IColumn<ICollector>[] = [
  {
    key: 'id',
    name: 'ID'
  },
  {
    key: 'name',
    name: 'Name'
  },
  { key: 'operator', name: 'Operator' },
  { key: 'subscriber', name: 'Subscriber' },
  { key: 'isActive', name: 'Active' }
];

export const DataGrid: Story = {
  render: (args) => {
    const { onRowClick, ...rest } = args;
    const [rows, setRows] = useState(_rows);
    const [selectedRows, setSelectedRows] = useState<ReadonlySet<string>>(
      () => new Set()
    );

    return (
      <HMDG
        withRowSelection
        withSorting
        rowKeyGetter={(row) => row.id}
        columns={columns}
        rows={rows}
        onRowsChange={setRows}
        selectedRows={selectedRows}
        onSelectedRowsChange={setSelectedRows}
        onRowClick={onRowClick}
      />
    );
  },
  args: {
    onRowClick: (row) => action('row')(row)
  }
};

const manyRows: ICollector[] = Array.from({ length: 20 }, (_, index) => ({
  ..._rows[index % _rows.length],
  id: `collector-${index + 1}`,
  name: `Test${index + 1}`
}));

interface IFunction {
  id: string;
  name: string;
  trigger: string;
  runtime: 'Node.js' | 'Python';
  status: 'Ready' | 'Idle';
  successRate: number;
  lastDeployed: string;
}

const runtimeIcons: Record<IFunction['runtime'], ReactNode> = {
  'Node.js': <IconBrandNodejs size={22} color="var(--mantine-color-green-6)" />,
  Python: <IconBrandPython size={22} color="var(--mantine-color-blue-6)" />
};

const statusColors: Record<IFunction['status'], MantineColor> = {
  Ready: 'green',
  Idle: 'gray'
};

// Green from 99%, yellow from 95%, red below.
const successColor = (rate: number): MantineColor =>
  rate >= 99 ? 'green' : rate >= 95 ? 'yellow' : 'red';

const functionNames = [
  ['process-webhook', 'HTTP trigger', 'Node.js', 'Ready', 99.8, 12],
  ['summarize-document', 'Event trigger', 'Python', 'Ready', 97.2, 38],
  ['resize-image', 'HTTP trigger', 'Python', 'Ready', 100, 120],
  ['sync-customer', 'Schedule', 'Node.js', 'Idle', 88.5, 180],
  ['send-invoice', 'Event trigger', 'Node.js', 'Ready', 99.1, 240],
  ['score-lead', 'HTTP trigger', 'Python', 'Ready', 94.6, 300],
  ['archive-logs', 'Schedule', 'Python', 'Idle', 72.4, 420],
  ['notify-slack', 'Event trigger', 'Node.js', 'Ready', 99.9, 600],
  ['translate-text', 'HTTP trigger', 'Python', 'Ready', 96.3, 900],
  ['cleanup-uploads', 'Schedule', 'Node.js', 'Idle', 81, 1440],
  ['generate-report', 'Schedule', 'Python', 'Ready', 98.7, 2880],
  ['refresh-cache', 'Event trigger', 'Node.js', 'Idle', 91.2, 4320]
] as const;

const functions: IFunction[] = functionNames.map(
  ([name, trigger, runtime, status, successRate, minutesAgo]) => ({
    id: name,
    name,
    trigger,
    runtime,
    status,
    successRate,
    lastDeployed: dayjs().subtract(minutesAgo, 'minute').toISOString()
  })
);

const functionColumns: IColumn<IFunction>[] = [
  {
    key: 'name',
    name: 'Function',
    render: ({ row }) => (
      <TitleCell
        title={row.name}
        subtitle={row.trigger}
        leftIcon={<IconCode size={20} />}
      />
    )
  },
  {
    key: 'runtime',
    name: 'Runtime',
    render: ({ row }) => (
      <IconLabelCell icon={runtimeIcons[row.runtime]} label={row.runtime} />
    )
  },
  {
    key: 'status',
    name: 'Status',
    render: ({ row }) => (
      <StatusCell label={row.status} color={statusColors[row.status]} />
    )
  },
  {
    key: 'successRate',
    name: 'Success rate',
    render: ({ row }) => (
      <ProgressCell
        value={row.successRate}
        color={successColor(row.successRate)}
      />
    )
  },
  {
    key: 'lastDeployed',
    name: 'Last deployed',
    render: ({ row }) => <TimeAgoCell date={row.lastDeployed} />
  },
  {
    key: 'id',
    name: '',
    width: 56,
    sortable: false,
    render: () => (
      <IconChevronRight size={18} color="var(--mantine-color-dimmed)" />
    )
  }
];

// Rows come in batches, the way a server returns them from a cursor: the
// arrows load the previous or the next batch.
const FunctionsTable = () => {
  const batchSize = 4;
  const [start, setStart] = useState(0);
  const rows = functions.slice(start, start + batchSize);
  const isFirst = start === 0;
  const isLast = start + batchSize >= functions.length;

  return (
    <HMDG
      withSorting
      rowKeyGetter={(row) => row.id}
      columns={functionColumns}
      rows={rows}
      rowHeight={64}
      headerRowHeight={48}
      onRowClick={(row) => action('row')(row)}
      footer={
        <Group justify="space-between" w="100%">
          <Text size="sm" c="dimmed">
            Showing {start + 1}–{start + rows.length} of {functions.length}{' '}
            functions
          </Text>
          <Group gap="xs">
            <ActionIcon
              variant="default"
              radius="md"
              aria-label="Previous functions"
              disabled={isFirst}
              onClick={() => setStart(start - batchSize)}>
              <IconChevronLeft size={16} />
            </ActionIcon>
            <ActionIcon
              variant="default"
              radius="md"
              aria-label="Next functions"
              disabled={isLast}
              onClick={() => setStart(start + batchSize)}>
              <IconChevronRight size={16} />
            </ActionIcon>
          </Group>
        </Group>
      }
    />
  );
};

// The grid shows `maxRows` rows, then scrolls inside.
export const MaxRows: Story = {
  render: (args) => {
    const { onRowClick, maxRows } = args;

    return (
      <HMDG
        withSorting
        rowKeyGetter={(row) => row.id}
        columns={columns}
        rows={manyRows}
        maxRows={maxRows}
        onRowClick={onRowClick}
      />
    );
  },
  args: {
    maxRows: 5,
    onRowClick: (row) => action('row')(row)
  }
};

// The grid takes the height of its parent (400px here) and scrolls inside.
export const Fill: Story = {
  render: (args) => {
    const { onRowClick } = args;

    return (
      <Box h={400}>
        <HMDG
          withFill
          withSorting
          rowKeyGetter={(row) => row.id}
          columns={columns}
          rows={manyRows}
          onRowClick={onRowClick}
        />
      </Box>
    );
  },
  args: {
    onRowClick: (row) => action('row')(row)
  }
};

// One scroll for a page: the grid is no higher than its rows nor than its
// parent, its scrollbar is over the rows, and the edges fade where there is
// more to see. The footer says how far the reader is.
export const FillContent: Story = {
  render: () => (
    <Box h={400} style={{ display: 'flex', flexDirection: 'column' }}>
      <HMDG
        withFill="content"
        scrollbar="over"
        rowKeyGetter={(row) => row.id}
        columns={columns}
        rows={manyRows}
        footer={(rows, { lastRow }) => (
          <Text size="sm" data-testid="place">
            {lastRow} of {rows.length}
          </Text>
        )}
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const grid = canvas.getByRole('grid');
    const thumbTop = () =>
      canvas
        .getByTestId('grid-scrollbar')
        .firstElementChild!.getBoundingClientRect().top;
    const place = () => parseInt(canvas.getByTestId('place').textContent!, 10);
    await canvas.findByTestId('grid-scrollbar', {}, { timeout: 5000 });
    const start = { thumb: thumbTop(), place: place() };
    // the rows keep all the width
    await expect(grid.clientWidth).toBe(grid.offsetWidth);
    await expect(start.place).toBeLessThan(manyRows.length);

    grid.scrollTop = grid.scrollHeight;
    await waitFor(
      async () => {
        await expect(place()).toBe(manyRows.length);
      },
      { timeout: 5000 }
    );
    await expect(thumbTop()).toBeGreaterThan(start.thumb);
  }
};

// Few rows: the grid keeps their height, and nothing scrolls.
export const FillContentWithFewRows: Story = {
  render: () => (
    <Box h={400} style={{ display: 'flex', flexDirection: 'column' }}>
      <HMDG
        withFill="content"
        scrollbar="over"
        rowKeyGetter={(row) => row.id}
        columns={columns}
        rows={manyRows.slice(0, 3)}
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const grid = canvas.getByRole('grid');
    await expect(grid.scrollHeight).toBe(grid.clientHeight);
    await expect(grid.clientHeight).toBeLessThan(250);
    await expect(canvas.queryByTestId('grid-scrollbar')).toBeNull();
  }
};

// A parent that is too low: the grid keeps five rows and its footer, and the
// parent scrolls.
export const FillContentInALowParent: Story = {
  render: () => (
    <Box
      h={200}
      data-testid="parent"
      style={{ display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
      <HMDG
        withFill="content"
        scrollbar="over"
        rowKeyGetter={(row) => row.id}
        columns={columns}
        rows={manyRows}
        footer={(rows, { lastRow }) => (
          <Text size="sm" data-testid="place">
            {lastRow} of {rows.length}
          </Text>
        )}
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const parent = canvas.getByTestId('parent');
    await waitFor(
      async () => {
        await expect(canvas.getByTestId('place')).toHaveTextContent(
          `5 of ${manyRows.length}`
        );
      },
      { timeout: 5000 }
    );
    await expect(parent.scrollHeight).toBeGreaterThan(parent.clientHeight);
    // the footer is under the rows, not over them
    await expect(
      canvas.getByTestId('place').getBoundingClientRect().top
    ).toBeGreaterThanOrEqual(
      canvas.getByRole('grid').getBoundingClientRect().bottom
    );
  }
};

export const Empty: Story = {
  render: () => (
    <HMDG rowKeyGetter={(row) => row.id} columns={columns} rows={[]} />
  )
};

// A column that draws its own cells, here a button, takes a key of its own:
// `remove` names no field of the row.
const buttonColumns: IColumn<ICollector>[] = [
  ...columns,
  {
    key: 'remove',
    name: '',
    width: 140,
    render: ({ row }) => (
      <Button
        variant="subtle"
        size="compact-sm"
        mod={{ color: 'alert' }}
        leftSection={<IconTrash size={14} />}
        onClick={() => action('remove')(row.id)}>
        Remove
      </Button>
    )
  }
];

export const ButtonColumn: Story = {
  render: () => (
    <HMDG rowKeyGetter={(row) => row.id} columns={buttonColumns} rows={_rows} />
  )
};

// What the grid can build, one table per section.
interface IPayment {
  id: string;
  name: string;
  shop: string;
  paidOn: string;
  amount: number;
  state: 'paid' | 'refused';
}

type PaymentFilters = {
  search: string;
  shop: string | null;
  state: string | null;
  // a PeriodValueType, whose keys are no fields of the form
  period: unknown;
};

const payments: IPayment[] = [
  ['Café crème', 'Bakery', '2026-03-02', 4.5, 'paid'],
  ['Bread', 'Bakery', '2026-03-09', 1.2, 'paid'],
  ['Novel', 'Bookshop', '2026-04-11', 21.9, 'refused'],
  ['Atlas', 'Bookshop', '2026-04-12', 39, 'paid'],
  ['Cafetière', 'Hardware store', '2026-05-20', 34.5, 'paid']
].map(([name, shop, paidOn, amount, state], index) => ({
  id: `payment-${index + 1}`,
  name,
  shop,
  paidOn,
  amount,
  state
})) as IPayment[];

const paymentFilters: IDataGridFilters<IPayment, PaymentFilters>['meta'] = [
  {
    fields: [
      {
        type: 'text',
        fieldKey: 'search',
        label: 'Search',
        rowKey: ['name', 'shop', 'amount']
      },
      {
        type: 'select',
        fieldKey: 'shop',
        label: 'Shop',
        customProps: { leftSection: <IconBuildingStore size={16} /> }
      },
      {
        type: 'select',
        fieldKey: 'state',
        label: 'State',
        isSecondary: true,
        customProps: {
          leftSection: <IconCircleDashed size={16} />,
          data: [
            { value: 'paid', label: 'Paid' },
            { value: 'refused', label: 'Refused' }
          ]
        }
      },
      {
        type: 'period',
        fieldKey: 'period',
        label: 'Period',
        rowKey: 'paidOn',
        isSecondary: true,
        customProps: { presets: ['1M', '1Y', 'all'] }
      }
    ]
  }
];

const FilteredGrid = () => {
  const form = useForm<PaymentFilters>({
    defaultValues: {
      search: '',
      shop: null,
      state: null,
      period: { preset: 'all' }
    }
  });
  const filters = { meta: paymentFilters, form };
  const kept = useFilteredRows(payments, filters);

  return (
    <>
      <Text size="sm" c="dimmed" data-testid="kept-total">
        {kept.reduce((total, { amount }) => total + amount, 0).toFixed(2)}
      </Text>
      <HMDG
        columns={[
          { key: 'name', name: 'Name' },
          { key: 'shop', name: 'Shop' },
          { key: 'paidOn', name: 'Paid on' },
          { key: 'amount', name: 'Amount' },
          { key: 'state', name: 'State' }
        ]}
        rows={payments}
        filters={filters}
        action={{ label: 'Add a payment', onClick: action('onAdd') }}
        footer={(rows) => (
          <Text size="sm" data-testid="kept-count">
            {rows.length} payments
          </Text>
        )}
      />
      <Button
        variant="subtle"
        onClick={() =>
          form.setValue('period', { from: '2026-04-01', to: '2026-04-11' })
        }>
        Early April
      </Button>
    </>
  );
};

// The grid filters its rows itself: the search ignores case and accents, and
// the shops to choose from are those of the rows.
export const Filters: Story = {
  render: () => <FilteredGrid />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const expectKept = (count: number, total: string) =>
      waitFor(async () => {
        await expect(canvas.getByTestId('kept-count')).toHaveTextContent(
          `${count} payments`
        );
        await expect(canvas.getByTestId('kept-total')).toHaveTextContent(total);
      });

    const search = (text: string) =>
      fireEvent.change(canvas.getByTestId('search'), {
        target: { value: text }
      });

    await expectKept(5, '101.10');
    await search('CAFE');
    await expectKept(2, '39.00');
    await search('CAFE 34.50');
    await expectKept(1, '34.50');
    await userEvent.click(canvas.getByLabelText('Clear Search'));
    await expectKept(5, '101.10');
    await userEvent.click(canvas.getByTestId('shop'));
    await userEvent.click(
      await body.findByRole('option', { name: 'Bookshop' })
    );
    await expectKept(2, '60.90');
    await userEvent.click(canvas.getByText('Early April'));
    await expectKept(1, '21.90');
    await userEvent.click(canvas.getByRole('button', { name: 'Filters (1)' }));
    await userEvent.click(
      await body.findByTestId('state', {}, { timeout: 5000 })
    );
    await userEvent.click(
      await body.findByRole('option', { name: 'Paid' }, { timeout: 5000 })
    );
    await expectKept(0, '0.00');
    await expect(
      canvas.getByRole('button', { name: 'Filters (2)' })
    ).toHaveAttribute('aria-expanded', 'true');
  }
};

// The bar follows its slot, not the screen: in a narrow one, such as beside a
// panel, the search alone stays beside the button, on one line.
export const NarrowFilters: Story = {
  render: () => (
    <Box w={460}>
      <FilteredGrid />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    await waitFor(
      async () => {
        await expect(canvas.queryByTestId('shop')).not.toBeInTheDocument();
      },
      { timeout: 5000 }
    );
    const button = canvas.getByRole('button', { name: 'Filters' });
    const { top } = canvas.getByTestId('search').getBoundingClientRect();
    await expect(
      Math.abs(button.getBoundingClientRect().top - top)
    ).toBeLessThan(2);
    // the action keeps its icon alone, and its name for a screen reader
    await expect(
      canvas.getByRole('button', { name: 'Add a payment' })
    ).toHaveTextContent('');
    await userEvent.click(button);
    await expect(
      await body.findByTestId('shop', {}, { timeout: 5000 })
    ).toBeInTheDocument();
  }
};

export const Showcase: Story = {
  name: 'Showcase',
  parameters: { layout: 'padded' },
  render: () => {
    function Main() {
      const [selectedRows, setSelectedRows] = useState<ReadonlySet<string>>(
        () => new Set(['sdsds'])
      );

      return (
        <div className="flex h-full flex-col items-center justify-start space-y-10 rounded-xl bg-gray-100 p-6 text-gray-900">
          <div className="w-full">
            <h6 className="font-semibold">Functions</h6>
            <p className="mt-2 text-sm text-gray-600">
              The five built-in cells in 64px rows, with arrow navigation in the
              footer
            </p>
            <div className="mt-2">
              <FunctionsTable />
            </div>
          </div>

          <div className="w-full">
            <h6 className="font-semibold">Cells</h6>
            <p className="mt-2 text-sm text-gray-600">
              Built-in pieces for a column&apos;s render: TitleCell,
              IconLabelCell, StatusCell, ProgressCell and TimeAgoCell
            </p>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-10 rounded-xl bg-white p-6">
              <TitleCell
                title="process-webhook"
                subtitle="HTTP trigger"
                leftIcon={<IconCode size={20} />}
              />
              <IconLabelCell icon={runtimeIcons['Node.js']} label="Node.js" />
              <StatusCell label="Ready" color="green" />
              <StatusCell label="Failed" color="red" />
              <ProgressCell value={97.4} color="green" />
              <ProgressCell value={62} color="red" />
              <TimeAgoCell date={functions[0].lastDeployed} />
            </div>
          </div>

          <div className="w-full">
            <h6 className="font-semibold">Row selection</h6>
            <p className="mt-2 text-sm text-gray-600">
              Sorting and checkboxes; the selection bar counts the rows and
              holds bulk actions
            </p>
            <div className="mt-2">
              <HMDG
                withRowSelection
                withSorting
                rowKeyGetter={(row) => row.id}
                columns={columns}
                rows={_rows}
                selectedRows={selectedRows}
                onSelectedRowsChange={setSelectedRows}
                selectionActions={
                  <Button
                    variant="subtle"
                    size="xs"
                    mod={{ color: 'alert' }}
                    leftSection={<IconTrash size={14} />}
                    onClick={() => action('delete')([...selectedRows])}>
                    Delete
                  </Button>
                }
              />
            </div>
          </div>

          <div className="w-full">
            <h6 className="font-semibold">Max rows</h6>
            <p className="mt-2 text-sm text-gray-600">
              20 rows, 5 shown, the rest scrolls inside the grid
            </p>
            <div className="mt-2">
              <HMDG
                withSorting
                rowKeyGetter={(row) => row.id}
                columns={columns}
                rows={manyRows}
                maxRows={5}
              />
            </div>
          </div>

          <div className="w-full">
            <h6 className="font-semibold">Fill</h6>
            <p className="mt-2 text-sm text-gray-600">
              The grid takes its parent&apos;s height (280px) and scrolls inside
            </p>
            <div className="mt-2 h-[280px]">
              <HMDG
                withFill
                rowKeyGetter={(row) => row.id}
                columns={columns}
                rows={manyRows}
              />
            </div>
          </div>

          <div className="w-full">
            <h6 className="font-semibold">Empty</h6>
            <p className="mt-2 text-sm text-gray-600">
              The default icon and text, then your own with emptyIcon and
              emptyText
            </p>
            <div className="mt-2 grid gap-4 sm:grid-cols-2">
              <HMDG
                rowKeyGetter={(row) => row.id}
                columns={columns}
                rows={[]}
              />
              <HMDG
                rowKeyGetter={(row) => row.id}
                columns={columns}
                rows={[]}
                emptyIcon={<IconSearch size={24} />}
                emptyText="No collector matches your search"
              />
            </div>
          </div>
        </div>
      );
    }

    return <Main />;
  }
};
