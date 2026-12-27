import {
  IReactiveFieldMeta,
  PeriodPresetType,
  PeriodValueType,
  resolvePeriod
} from '@/reactive-form';
import {
  getChartInstance,
  getChartRef,
  ReactiveDashboardDecorator
} from '@/story-utils';
import { chartData } from '@/story-utils/payload/chart.payload';
import { Text } from '@mantine/core';
import type { Meta, StoryObj } from '@storybook/react';
import dayjs from 'dayjs';
import { ECElementEvent } from 'echarts/core';
import { FC, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import {
  ChartHiddenType,
  ChartRangeType,
  ICardContext
} from '../reactive-charts';
import RD, { IReactiveDashboard } from './reactive-dashboard';
import { IReactiveChartMeta } from './types';

type Data = typeof chartData;
type Story = StoryObj<Omit<IReactiveDashboard<Data>, 'data' | 'onChartClick'>>;

// What the decorator adds to a story's args: it shows the clicked rows
type ClickProps = Pick<IReactiveDashboard<Data>, 'onChartClick'>;

const meta: Meta<typeof RD> = {
  title: 'Reactive Dashboard/ReactiveDashboard',
  component: RD,
  decorators: [ReactiveDashboardDecorator(chartData)]
};

export default meta;

const dashboardMeta: IReactiveChartMeta<Data>[] = [
  {
    groupKey: 'executions',
    name: 'Executions',
    charts: [
      {
        chartKey: 'runs-per-day',
        type: 'bar',
        dataKey: 'dailyRuns',
        title: 'Runs per day',
        layout: { x: 0, y: 0, w: 8, h: 2 },
        customProps: {
          xKey: 'day',
          stacked: true,
          series: [
            { key: 'runs.success', name: 'Success' },
            { key: 'runs.failed', name: 'Failed', color: 'alert' }
          ]
        }
      },
      {
        chartKey: 'status',
        type: 'pie',
        dataKey: 'statusCounts',
        title: 'Status',
        layout: { x: 8, y: 0, w: 4, h: 2 },
        customProps: {
          nameKey: 'status',
          valueKey: 'count',
          donut: true,
          colors: { Failed: 'alert', Running: 'warning' }
        }
      },
      {
        chartKey: 'duration',
        type: 'line',
        dataKey: 'dailyRuns',
        title: 'Average duration (s)',
        layout: { x: 0, y: 2, w: 12, h: 2 },
        customProps: {
          xKey: 'day',
          smooth: true,
          area: true,
          series: [{ key: 'duration', name: 'Average duration' }]
        }
      }
    ]
  }
];

export const ReactiveDashboard: Story = {
  args: {
    meta: dashboardMeta
  }
};

// Charts without `h` follow their width, between `minRows` and `maxRows`;
// `maxWidth` stops a chart from stretching on wide screens.
export const AutoHeight: Story = {
  args: {
    meta: [
      {
        groupKey: 'auto-height',
        name: 'Auto height',
        charts: [
          {
            chartKey: 'fixed-height',
            type: 'bar',
            dataKey: 'dailyRuns',
            title: 'Fixed height (h: 2)',
            layout: { x: 0, y: 0, w: 6, h: 2 },
            customProps: {
              xKey: 'day',
              series: [{ key: 'runs.success', name: 'Success' }]
            }
          },
          {
            chartKey: 'auto-height',
            type: 'line',
            dataKey: 'dailyRuns',
            title: 'Auto height (2 to 3 rows)',
            layout: { x: 6, y: 0, w: 6, minRows: 2, maxRows: 3 },
            customProps: {
              xKey: 'day',
              area: true,
              series: [{ key: 'duration', name: 'Average duration' }]
            }
          },
          {
            chartKey: 'max-width',
            type: 'pie',
            dataKey: 'statusCounts',
            title: 'Max width (480px)',
            layout: { x: 0, y: 1, w: 12, minRows: 2, maxWidth: 480 },
            customProps: {
              nameKey: 'status',
              valueKey: 'count',
              donut: true,
              colors: { Failed: 'alert', Running: 'warning' }
            }
          }
        ]
      }
    ]
  }
};

// A meta saved to a store and loaded back, with two stale charts: a chart
// type the app doesn't register, and a dataset that no longer exists.
const savedMeta = JSON.stringify([
  ...dashboardMeta,
  {
    groupKey: 'stale',
    name: 'Stale charts',
    charts: [
      {
        chartKey: 'unknown-type',
        type: 'scatter',
        dataKey: 'dailyRuns',
        title: 'Unregistered chart type',
        layout: { x: 0, y: 0, w: 6, h: 1 },
        customProps: {}
      },
      {
        chartKey: 'missing-rows',
        type: 'bar',
        dataKey: 'weeklyRuns',
        title: 'Dataset that no longer exists',
        layout: { x: 6, y: 0, w: 6, h: 1 },
        customProps: { xKey: 'week', series: [] }
      }
    ]
  }
]);

export const SavedMeta: Story = {
  args: {
    meta: JSON.parse(savedMeta)
  }
};

// A year of daily runs in two environments, up to the latest day, which the
// period's presets count back from.
const latestDay = '2026-06-30';
const environments = ['prod', 'staging'];
const dailyRuns = Array.from({ length: 365 }, (_, i) =>
  dayjs(latestDay)
    .subtract(364 - i, 'day')
    .format('YYYY-MM-DD')
).flatMap((day, i) =>
  environments.map((env, j) => ({
    day,
    env,
    runs: 20 + ((i * 7 + j * 11) % 30)
  }))
);

type FilterValues = { period: PeriodValueType | null; env: string | null };
type FilteredData = {
  runs: typeof dailyRuns;
  byEnv: { env: string; runs: number }[];
};

const filterMeta: IReactiveFieldMeta<FilterValues>[] = [
  {
    fields: [
      {
        type: 'period',
        fieldKey: 'period',
        label: 'Period',
        customProps: {
          presets: ['7d', '1M', '3M', 'YTD', '1Y', 'all'],
          defaultDate: latestDay
        }
      },
      {
        type: 'select',
        fieldKey: 'env',
        label: 'Environment',
        customProps: { data: environments }
      }
    ]
  }
];

// The period's words, which the cards' hints take from the filter bar.
const presetLabels = {
  '7d': 'Last 7 days',
  '1M': 'Last month',
  '3M': 'Last 3 months',
  '6M': 'Last 6 months',
  YTD: 'Year to date',
  '1Y': 'Last year',
  all: 'All time'
} satisfies Record<PeriodPresetType, string>;

const periodLabel = (period?: PeriodValueType | null) => {
  if (!period) return 'All time';
  return 'preset' in period
    ? presetLabels[period.preset]
    : `${period.from} – ${period.to}`;
};

const filteredMeta: IReactiveChartMeta<FilteredData>[] = [
  {
    groupKey: 'runs',
    charts: [
      {
        chartKey: 'runs-total',
        type: 'card',
        dataKey: 'runs',
        title: 'Runs',
        layout: { x: 0, y: 0, w: 6, h: 1 },
        customProps: {
          value: ({ rows }) => rows.reduce((sum, row) => sum + row.runs, 0),
          hint: ({ filters }) =>
            periodLabel(filters.period as PeriodValueType | null)
        }
      },
      {
        chartKey: 'runs-days',
        type: 'card',
        dataKey: 'runs',
        title: 'Days',
        layout: { x: 6, y: 0, w: 6, h: 1 },
        customProps: {
          value: ({ rows }) => new Set(rows.map((row) => row.day)).size,
          hint: ({ filters }) =>
            filters.env ? `in ${String(filters.env)}` : 'in every environment'
        }
      },
      {
        chartKey: 'runs-per-day',
        type: 'bar',
        dataKey: 'runs',
        title: 'Runs per day',
        layout: { x: 0, y: 1, w: 8, h: 2 },
        customProps: {
          xKey: 'day',
          splitBy: 'env',
          stacked: true,
          series: [{ key: 'runs', name: 'Runs' }]
        }
      },
      {
        chartKey: 'runs-by-env',
        type: 'pie',
        dataKey: 'byEnv',
        title: 'Runs by environment',
        layout: { x: 8, y: 1, w: 4, h: 2 },
        customProps: { nameKey: 'env', valueKey: 'runs', donut: true }
      }
    ]
  }
];

// The caller owns the filters' form, and passes the rows that its values keep.
const FilteredDashboard: FC<ClickProps> = (props) => {
  const { onChartClick } = props;
  const form = useForm<FilterValues>({
    defaultValues: { period: { preset: '3M' }, env: null }
  });
  const { period, env } = useWatch({ control: form.control });
  const bounds = period
    ? resolvePeriod(period as PeriodValueType, latestDay)
    : undefined;
  const kept = dailyRuns.filter(
    (row) =>
      (!bounds || (row.day >= bounds.from && row.day <= bounds.to)) &&
      (!env || row.env === env)
  );
  const byEnv = environments.map((name) => ({
    env: name,
    runs: kept
      .filter((row) => row.env === name)
      .reduce((sum, row) => sum + row.runs, 0)
  }));

  return (
    <>
      <RD
        meta={filteredMeta}
        data={{ runs: kept, byEnv }}
        filters={{ meta: filterMeta, form }}
        onChartClick={onChartClick}
      />
      <Text size="sm" c="dimmed" data-testid="filter-result">
        {JSON.stringify({
          ...bounds,
          days: new Set(kept.map((row) => row.day)).size
        })}
      </Text>
    </>
  );
};

// A bar of filters above the charts: every chart follows the period and the
// environment that the bar holds, and the cards' hints read the bar's values.
export const WithFilters: Story = {
  render: (args) => <FilteredDashboard {...(args as ClickProps)} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const result = () =>
      JSON.parse(canvas.getByTestId('filter-result').textContent ?? '{}');
    await expect(result()).toEqual({
      from: '2026-03-31',
      to: latestDay,
      days: 92
    });
    await expect(canvas.getByTestId('runs-total')).toHaveTextContent(
      'Last 3 months'
    );
    await expect(canvas.getByTestId('runs-days')).toHaveTextContent('92');
    await userEvent.click(canvas.getByText('7d'));
    await waitFor(async () => {
      await expect(result()).toEqual({
        from: '2026-06-24',
        to: latestDay,
        days: 7
      });
      await expect(canvas.getByTestId('runs-total')).toHaveTextContent(
        'Last 7 days'
      );
      await expect(canvas.getByTestId('runs-days')).toHaveTextContent('7');
    });
  }
};

type YearValues = {
  year: string | null;
  months: ChartRangeType | null;
  categories: ChartHiddenType | null;
  view: string | null;
};

// The same spending by category, in several rows for each: a pie adds them up.
// The two years don't have the same largest categories.
const shares: Record<string, Record<string, number>> = {
  2025: { Housing: 0.3, Groceries: 0.2, Transport: 0.4, Health: 0.1 },
  2026: { Housing: 0.4, Groceries: 0.3, Transport: 0.2, Health: 0.1 }
};
const monthlySpending = chartData.monthlyBalance.flatMap(({ month, spent }) =>
  Object.entries(shares[month.slice(0, 4)]).map(([category, share]) => ({
    month,
    category,
    amount: Math.round(spent * share)
  }))
);

type BalanceData = {
  balance: typeof chartData.monthlyBalance;
  spending: typeof monthlySpending;
};

const yearMeta: IReactiveFieldMeta<YearValues>[] = [
  {
    fields: [
      {
        type: 'select',
        fieldKey: 'year',
        label: 'Year',
        customProps: { data: ['2026', '2025'] }
      }
    ]
  }
];

const euros = { style: 'currency', currency: 'EUR' } as const;
const wholeEuros = { ...euros, maximumFractionDigits: 0 };
const getSpent = ({ rows }: ICardContext<BalanceData['balance'][number]>) =>
  rows.reduce((sum, row) => sum + row.spent, 0);

const rangeMeta: IReactiveChartMeta<BalanceData>[] = [
  {
    groupKey: 'balance',
    charts: [
      {
        chartKey: 'spent-in-year',
        type: 'card',
        dataKey: 'balance',
        title: 'Spent in the year',
        layout: { x: 0, y: 0, w: 6, h: 1 },
        customProps: { value: getSpent, format: euros }
      },
      {
        chartKey: 'spent-in-range',
        type: 'card',
        dataKey: 'balance',
        title: 'Spent in these months',
        layout: { x: 6, y: 0, w: 6, h: 1 },
        filteredBy: [{ fieldKey: 'months', rowKey: 'month' }],
        customProps: { value: getSpent, format: euros }
      },
      {
        chartKey: 'income-and-spending',
        type: 'bar',
        dataKey: 'balance',
        title: 'Income and spending',
        layout: { x: 0, y: 1, w: 8, h: 3 },
        customProps: {
          xKey: 'month',
          range: { fieldKey: 'months' },
          series: [
            { key: 'income', name: 'Income', format: euros },
            { key: 'spent', name: 'Spent', format: euros }
          ]
        }
      },
      {
        chartKey: 'categories-in-range',
        type: 'pie',
        dataKey: 'spending',
        title: 'By category',
        layout: { x: 8, y: 1, w: 4, h: 3 },
        filteredBy: [{ fieldKey: 'months', rowKey: 'month' }],
        customProps: {
          nameKey: 'category',
          valueKey: 'amount',
          donut: true,
          format: wholeEuros
        }
      }
    ]
  }
];

interface IYearDashboard extends ClickProps {
  meta: IReactiveChartMeta<BalanceData>[];
  months?: ChartRangeType;
}

// The caller passes the rows of the filter's year. The form also holds the
// values of the charts' own controls.
const YearDashboard: FC<IYearDashboard> = (props) => {
  const { meta: chartMeta, months = null, onChartClick } = props;
  const form = useForm<YearValues>({
    defaultValues: { year: '2026', months, categories: null, view: null }
  });
  const values = useWatch({ control: form.control });
  const { year } = values;
  const data = useMemo(() => {
    const isInYear = ({ month }: { month: string }) =>
      !year || month.startsWith(year);
    return {
      balance: chartData.monthlyBalance.filter(isInYear),
      spending: monthlySpending.filter(isInYear)
    };
  }, [year]);

  return (
    <>
      <RD
        meta={chartMeta}
        data={data}
        filters={{ meta: yearMeta, form }}
        onChartClick={onChartClick}
      />
      <Text size="sm" c="dimmed" data-testid="year-result">
        {JSON.stringify(values)}
      </Text>
    </>
  );
};

// A chart's own slider beside the page's filter: the same form holds the year
// and the months. The slider starts on the form's months, and another year,
// which has none of them, starts it again from the whole axis. The second card
// and the pie follow the slider, as their `filteredBy` says; the first card
// doesn't.
export const WithRange: Story = {
  render: (args) => (
    <YearDashboard
      {...(args as ClickProps)}
      meta={rangeMeta}
      months={{ from: '2026-03', to: '2026-06' }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const { chartRef, resultRef } = getChartRef(
      canvasElement,
      'income-and-spending'
    );
    const result = () =>
      JSON.parse(canvas.getByTestId('year-result').textContent ?? '{}');
    // Where the slider stands, in positions of months
    const slider = () => getChartInstance(chartRef).getOption().dataZoom;
    const expectSpent = async (inYear: number, inRange: number) => {
      const inEuros = new Intl.NumberFormat(undefined, euros);
      await expect(canvas.getByTestId('spent-in-year')).toHaveTextContent(
        inEuros.format(inYear)
      );
      await expect(canvas.getByTestId('spent-in-range')).toHaveTextContent(
        inEuros.format(inRange)
      );
    };
    const categories = () => {
      const pieRef = canvas.getByTestId('categories-in-range');
      return getChartInstance(pieRef).getOption().dataset;
    };

    await waitFor(async () => {
      await expect(slider()).toMatchObject([{ startValue: 2, endValue: 5 }]);
      await expectSpent(51367, 16170);
    });
    getChartInstance(chartRef).dispatchAction({
      type: 'dataZoom',
      startValue: 0,
      endValue: 1
    });
    await waitFor(() => expectSpent(51367, 9077));
    // January's 4,747 and February's 4,330, by category
    await waitFor(async () => {
      await expect(categories()).toMatchObject([
        {
          source: [
            { category: 'Housing', amount: 3631 },
            { category: 'Groceries', amount: 2723 },
            { category: 'Transport', amount: 1815 },
            { category: 'Health', amount: 908 }
          ]
        }
      ]);
    });
    await userEvent.click(canvas.getByTestId('year'));
    // Mantine renders the options in a portal, outside the canvas.
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(await body.findByRole('option', { name: '2025' }));
    await waitFor(async () => {
      await expect(result()).toMatchObject({ year: '2025', months: null });
      await expect(slider()).toMatchObject([{ startValue: 0, endValue: 11 }]);
      await expectSpent(50400, 50400);
    });
    // A click on February's bar gives its row.
    getChartInstance(chartRef).trigger('click', {
      seriesIndex: 0,
      dataIndex: 1
    } as ECElementEvent);
    await waitFor(async () => {
      await expect(JSON.parse(resultRef.value)).toEqual({
        chartKey: 'income-and-spending',
        row: { month: '2025-02', income: 4460, spent: 4750 },
        rows: [{ month: '2025-02', income: 4460, spent: 4750 }]
      });
    });
  }
};

const hideMeta: IReactiveChartMeta<BalanceData>[] = [
  {
    groupKey: 'spending',
    charts: [
      {
        chartKey: 'spent',
        type: 'card',
        dataKey: 'spending',
        title: 'Spent',
        layout: { x: 0, y: 0, w: 12, h: 1 },
        filteredBy: [
          { fieldKey: 'months', rowKey: 'month' },
          { fieldKey: 'categories', rowKey: 'category' }
        ],
        customProps: {
          value: ({ rows }) => rows.reduce((sum, row) => sum + row.amount, 0),
          format: wholeEuros
        }
      },
      {
        chartKey: 'spending-per-month',
        type: 'bar',
        dataKey: 'spending',
        title: 'Spending per month',
        layout: { x: 0, y: 1, w: 8, h: 3 },
        customProps: {
          xKey: 'month',
          splitBy: 'category',
          stacked: true,
          top: 2,
          hide: { fieldKey: 'categories' },
          range: { fieldKey: 'months' },
          series: [{ key: 'amount', name: 'No category', format: wholeEuros }]
        }
      },
      {
        chartKey: 'spending-by-category',
        type: 'pie',
        dataKey: 'spending',
        title: 'By category',
        layout: { x: 8, y: 1, w: 4, h: 3 },
        filteredBy: [{ fieldKey: 'months', rowKey: 'month' }],
        customProps: {
          nameKey: 'category',
          valueKey: 'amount',
          donut: true,
          top: 2,
          hide: { fieldKey: 'categories' },
          format: wholeEuros
        }
      }
    ]
  }
];

// The bars and the pie share the names that the reader hides in a legend, and
// the card follows them. `Others` stands for the smallest categories of the
// year: the form names them while it is hidden, so the card leaves them out too.
export const WithHide: Story = {
  render: (args) => <YearDashboard {...(args as ClickProps)} meta={hideMeta} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const result = () =>
      JSON.parse(canvas.getByTestId('year-result').textContent ?? '{}');
    const bars = () =>
      getChartInstance(canvas.getByTestId('spending-per-month'));
    const pie = () =>
      getChartInstance(canvas.getByTestId('spending-by-category'));
    // The card and the pie's ring show the same total.
    const expectSpent = async (total: number) => {
      const text = new Intl.NumberFormat(undefined, wholeEuros).format(total);
      await expect(canvas.getByTestId('spent')).toHaveTextContent(text);
      await expect(pie().getOption().title).toMatchObject([{ text }]);
    };
    const expectNames = async (names: string[]) => {
      await expect(bars().getOption().series).toMatchObject(
        names.map((name) => ({ name }))
      );
    };

    await waitFor(async () => {
      await expectNames(['Housing', 'Groceries', 'Others']);
      await expectSpent(51367);
    });
    pie().dispatchAction({ type: 'legendToggleSelect', name: 'Others' });
    await waitFor(async () => {
      await expect(result().categories).toEqual({
        hidden: ['Others'],
        others: ['Transport', 'Health']
      });
      await expectSpent(35957);
    });
    bars().dispatchAction({ type: 'dataZoom', startValue: 0, endValue: 1 });
    await waitFor(() => expectSpent(6354));
    await userEvent.click(canvas.getByTestId('year'));
    // Mantine renders the options in a portal, outside the canvas.
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(await body.findByRole('option', { name: '2025' }));
    await waitFor(async () => {
      await expectNames(['Transport', 'Housing', 'Others']);
      await expect(result().categories).toEqual({
        hidden: ['Others'],
        others: ['Groceries', 'Health']
      });
      await expectSpent(35280);
    });
  }
};

const viewsMeta: IReactiveChartMeta<BalanceData>[] = [
  {
    groupKey: 'views',
    charts: [
      {
        chartKey: 'income-and-spending',
        title: 'Income and spending',
        layout: { x: 0, y: 0, w: 12, h: 3 },
        fieldKey: 'view',
        views: [
          {
            viewKey: 'total',
            label: 'Total',
            type: 'bar',
            dataKey: 'balance',
            customProps: {
              xKey: 'month',
              range: { fieldKey: 'months' },
              series: [
                { key: 'income', name: 'Income', format: euros },
                { key: 'spent', name: 'Spent', format: euros }
              ]
            }
          },
          {
            viewKey: 'by-category',
            label: 'By category',
            title: 'Spending by category',
            type: 'bar',
            dataKey: 'spending',
            customProps: {
              xKey: 'month',
              splitBy: 'category',
              stacked: true,
              range: { fieldKey: 'months' },
              series: [{ key: 'amount', name: 'No category', format: euros }]
            }
          },
          {
            viewKey: 'share',
            label: 'Share',
            title: 'Share of each category',
            type: 'pie',
            dataKey: 'spending',
            filteredBy: [{ fieldKey: 'months', rowKey: 'month' }],
            customProps: {
              nameKey: 'category',
              valueKey: 'amount',
              donut: true,
              format: wholeEuros
            }
          }
        ]
      }
    ]
  }
];

// One chart with three views, over other rows or in another type of chart: the
// switch on the right of the title picks one, and the form holds its key. The
// slider keeps its months from one view to the other.
export const WithViews: Story = {
  render: (args) => (
    <YearDashboard
      {...(args as ClickProps)}
      meta={viewsMeta}
      months={{ from: '2026-03', to: '2026-06' }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const result = () =>
      JSON.parse(canvas.getByTestId('year-result').textContent ?? '{}');
    const chart = () =>
      getChartInstance(canvas.getByTestId('income-and-spending')).getOption();
    const getView = (name: string) => canvas.getByRole('radio', { name });
    const slider = [{ startValue: 2, endValue: 5 }];

    await waitFor(async () => {
      await expect(getView('Total')).toBeChecked();
      await expect(canvas.getByText('Income and spending')).toBeVisible();
      await expect(chart()).toMatchObject({
        series: [{ name: 'Income' }, { name: 'Spent' }],
        dataZoom: slider
      });
    });
    const control = canvas.getByTestId('view');
    await userEvent.click(getView('Share'));
    await waitFor(async () => {
      await expect(result().view).toBe('share');
      const text = new Intl.NumberFormat(undefined, wholeEuros).format(16170);
      await expect(chart()).toMatchObject({ title: [{ text }] });
    });
    await userEvent.click(getView('By category'));
    await waitFor(async () => {
      await expect(result().view).toBe('by-category');
      await expect(canvas.getByText('Spending by category')).toBeVisible();
      await expect(chart()).toMatchObject({
        series: [
          { name: 'Housing' },
          { name: 'Groceries' },
          { name: 'Transport' },
          { name: 'Health' }
        ],
        dataZoom: slider
      });
    });
    // The switch is the same one from view to view, so it keeps the focus.
    await expect(canvas.getByTestId('view')).toBe(control);
  }
};
