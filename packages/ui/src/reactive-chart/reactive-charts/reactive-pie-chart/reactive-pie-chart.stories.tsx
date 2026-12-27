import {
  getChartInstance,
  getChartRef,
  ReactiveChartDecorator
} from '@/story-utils';
import { chartData } from '@/story-utils/payload/chart.payload';
import { Box } from '@mantine/core';
import type { Meta, StoryObj } from '@storybook/react';
import { ECElementEvent } from 'echarts/core';
import { expect } from 'storybook/test';
import { waitFor, within } from 'storybook/test';
import { ReactiveChartStoryType } from '../types';
import RPC from './reactive-pie-chart';
import { PieChartCustomProps } from './types';

type Story = StoryObj<ReactiveChartStoryType<PieChartCustomProps>>;

const meta: Meta<typeof RPC> = {
  title: 'Reactive Chart/ReactivePieChart',
  component: RPC,
  decorators: [
    ReactiveChartDecorator(chartData, { categories: { hidden: ['Transfers'] } })
  ]
};

export default meta;

export const ReactivePieChart: Story = {
  play: async ({ canvasElement, args: { chartKey, title } }) => {
    const { chartRef } = getChartRef(canvasElement, chartKey);

    await expect(within(chartRef).getByText(title)).toBeInTheDocument();
    await waitFor(async () => {
      await expect(chartRef.querySelector('canvas')).not.toBeNull();
    });
  },
  args: {
    chartKey: 'status',
    dataKey: 'statusCounts',
    title: 'Status',
    customProps: {
      nameKey: 'status',
      valueKey: 'count',
      colors: { Failed: 'alert', Running: 'warning' }
    }
  }
};

export const Donut: Story = {
  args: {
    chartKey: 'status-donut',
    dataKey: 'statusCounts',
    title: 'Status',
    customProps: {
      nameKey: 'status',
      valueKey: 'count',
      donut: true,
      colors: { Failed: 'alert', Running: 'warning' }
    }
  }
};

export const Currency: Story = {
  args: {
    chartKey: 'expenses-donut',
    dataKey: 'expensesByCategory',
    title: 'Expenses by category',
    customProps: {
      nameKey: 'category',
      valueKey: 'amount',
      donut: true,
      format: { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }
    }
  }
};

// The five largest categories, and the rest as one. A click on a name in the
// legend hides it or shows it again, and changes no other one: the total counts
// what the ring shows. The form holds the hidden names, of which one at first. A
// click on a slice gives all its rows.
export const TopAndHide: Story = {
  play: async ({ canvasElement, args: { chartKey } }) => {
    const { chartRef, resultRef } = getChartRef(canvasElement, chartKey);
    const values = () =>
      JSON.parse(
        within(canvasElement).getByTestId<HTMLTextAreaElement>('chart-values')
          .value
      );
    const expectTotal = async (total: number) => {
      const { dataset, title } = getChartInstance(chartRef).getOption();
      await expect(dataset).toMatchObject([
        {
          source: [
            { category: 'Transfers' },
            { category: 'Housing' },
            { category: 'Groceries' },
            { category: 'Travel' },
            { category: 'Eating out' },
            { category: 'Others', amount: 4765 }
          ]
        }
      ]);
      await expect(title).toMatchObject([
        {
          text: new Intl.NumberFormat(undefined, {
            style: 'currency',
            currency: 'EUR',
            maximumFractionDigits: 0
          }).format(total)
        }
      ]);
    };

    await waitFor(() => expectTotal(27035));
    getChartInstance(chartRef).dispatchAction({
      type: 'legendToggleSelect',
      name: 'Housing'
    });
    await waitFor(async () => {
      await expect(values()).toEqual({
        categories: { hidden: ['Transfers', 'Housing'] }
      });
      await expectTotal(15635);
    });
    // The third name is still the third slice: its tooltip names it.
    getChartInstance(chartRef).dispatchAction({
      type: 'showTip',
      seriesIndex: 0,
      dataIndex: 2
    });
    await waitFor(() =>
      expect(within(chartRef).getByText('Groceries')).toBeVisible()
    );
    getChartInstance(chartRef).trigger('click', {
      seriesIndex: 0,
      dataIndex: 5
    } as ECElementEvent);
    await waitFor(async () => {
      await expect(JSON.parse(resultRef.value)).toEqual({
        chartKey,
        row: { category: 'Shopping', amount: 2120 },
        rows: [
          { category: 'Shopping', amount: 2120 },
          { category: 'Transport', amount: 1530 },
          { category: 'Subscriptions', amount: 655 },
          { category: 'Health', amount: 460 }
        ]
      });
    });
  },
  args: {
    chartKey: 'largest-categories',
    dataKey: 'spendingByCategory',
    title: 'Spending by category',
    customProps: {
      nameKey: 'category',
      valueKey: 'amount',
      donut: true,
      top: 5,
      hide: { fieldKey: 'categories' },
      format: { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }
    }
  }
};

// In a narrow card the legend takes several lines, and the ring goes under them.
export const Narrow: Story = {
  decorators: [
    (Story) => (
      <Box w={240} h="100%">
        <Story />
      </Box>
    )
  ],
  play: async ({ canvasElement, args: { chartKey } }) => {
    const { chartRef } = getChartRef(canvasElement, chartKey);
    await waitFor(async () => {
      const { series } = getChartInstance(chartRef).getOption() as {
        series: { center: number[]; radius: number[] }[];
      };
      const [{ center, radius }] = series;
      // Three lines of names, of 20px each
      await expect(center[1] - radius[1]).toBeGreaterThan(60);
    });
  },
  args: TopAndHide.args
};
