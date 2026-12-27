import {
  getChartInstance,
  getChartRef,
  ReactiveChartDecorator
} from '@/story-utils';
import { chartData } from '@/story-utils/payload/chart.payload';
import type { Meta, StoryObj } from '@storybook/react';
import { ECElementEvent } from 'echarts/core';
import { expect } from 'storybook/test';
import { waitFor, within } from 'storybook/test';
import { ReactiveChartStoryType } from '../types';
import RBC from './reactive-bar-chart';
import { BarChartCustomProps } from './types';

type Story = StoryObj<ReactiveChartStoryType<BarChartCustomProps>>;

const meta: Meta<typeof RBC> = {
  title: 'Reactive Chart/ReactiveBarChart',
  component: RBC,
  decorators: [ReactiveChartDecorator(chartData)]
};

export default meta;

export const ReactiveBarChart: Story = {
  play: async ({ canvasElement, args: { chartKey, title } }) => {
    const { chartRef } = getChartRef(canvasElement, chartKey);

    await expect(within(chartRef).getByText(title)).toBeInTheDocument();
    await waitFor(async () => {
      await expect(chartRef.querySelector('canvas')).not.toBeNull();
    });
  },
  args: {
    chartKey: 'runs-per-day',
    dataKey: 'dailyRuns',
    title: 'Runs per day',
    customProps: {
      xKey: 'day',
      series: [{ key: 'runs.success', name: 'Success' }]
    }
  }
};

export const Stacked: Story = {
  args: {
    chartKey: 'runs-per-day-stacked',
    dataKey: 'dailyRuns',
    title: 'Runs per day',
    customProps: {
      xKey: 'day',
      stacked: true,
      series: [
        { key: 'runs.success', name: 'Success' },
        { key: 'runs.failed', name: 'Failed', color: 'alert' }
      ]
    }
  }
};

export const Horizontal: Story = {
  args: {
    chartKey: 'runs-per-day-horizontal',
    dataKey: 'dailyRuns',
    title: 'Runs per day',
    customProps: {
      xKey: 'day',
      horizontal: true,
      series: [{ key: 'runs.success', name: 'Success', color: 'secondary' }]
    }
  }
};

export const Currency: Story = {
  args: {
    chartKey: 'sales-per-day',
    dataKey: 'dailySales',
    title: 'Sales per day',
    customProps: {
      xKey: 'day',
      series: [
        {
          key: 'revenue',
          name: 'Revenue',
          format: { style: 'currency', currency: 'EUR' }
        }
      ]
    }
  }
};

const months = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec'
];

// Rows in long form, one per month and category, draw one series per
// category. March keeps its slot without a row, and the expenses without a
// category draw the "Other" series.
export const SplitBy: Story = {
  args: {
    chartKey: 'expenses-per-month',
    dataKey: 'monthlyExpenses',
    title: 'Expenses per month',
    customProps: {
      xKey: 'month',
      splitBy: 'category',
      xValues: months,
      stacked: true,
      series: [
        {
          key: 'amount',
          name: 'Other',
          format: { style: 'currency', currency: 'EUR' }
        }
      ]
    }
  }
};

// The two largest categories of the year, and the rest as one. A click on a bar
// gives all its rows.
export const Top: Story = {
  play: async ({ canvasElement, args: { chartKey } }) => {
    const { chartRef, resultRef } = getChartRef(canvasElement, chartKey);

    await waitFor(async () => {
      await expect(getChartInstance(chartRef).getOption().series).toMatchObject(
        [{ name: 'Rent' }, { name: 'Groceries' }, { name: 'Others' }]
      );
    });
    // January's bar of `Others`
    getChartInstance(chartRef).trigger('click', {
      seriesIndex: 2,
      dataIndex: 0
    } as ECElementEvent);
    await waitFor(async () => {
      await expect(JSON.parse(resultRef.value)).toEqual({
        chartKey,
        row: { month: 'Jan', category: 'Transport', amount: 86.4 },
        rows: [
          { month: 'Jan', category: 'Transport', amount: 86.4 },
          { month: 'Jan', category: null, amount: 45.9 }
        ]
      });
    });
  },
  args: {
    chartKey: 'largest-expenses-per-month',
    dataKey: 'monthlyExpenses',
    title: 'Expenses per month',
    customProps: {
      xKey: 'month',
      splitBy: 'category',
      xValues: months,
      stacked: true,
      top: 2,
      series: [
        {
          key: 'amount',
          name: 'Other',
          format: { style: 'currency', currency: 'EUR' }
        }
      ]
    }
  }
};

// A slider under the bars keeps some of the months: drag its ends, or the part
// between them. The range is in the form, as a field's value is.
export const Range: Story = {
  play: async ({ canvasElement, args: { chartKey } }) => {
    const { chartRef } = getChartRef(canvasElement, chartKey);
    const values = () =>
      JSON.parse(
        within(canvasElement).getByTestId<HTMLTextAreaElement>('chart-values')
          .value
      );

    await waitFor(async () => {
      await expect(chartRef.querySelector('canvas')).not.toBeNull();
    });
    // From the 15th month to the 18th, as a reader drags the slider
    getChartInstance(chartRef).dispatchAction({
      type: 'dataZoom',
      startValue: 14,
      endValue: 17
    });
    await waitFor(async () => {
      await expect(values()).toEqual({
        period: { from: '2026-03', to: '2026-06' }
      });
    });
    // The whole axis is no range.
    getChartInstance(chartRef).dispatchAction({
      type: 'dataZoom',
      startValue: 0,
      endValue: 23
    });
    await waitFor(async () => {
      await expect(values()).toEqual({ period: null });
    });
  },
  args: {
    chartKey: 'income-and-spending',
    dataKey: 'monthlyBalance',
    title: 'Income and spending',
    customProps: {
      xKey: 'month',
      range: { fieldKey: 'period' },
      series: [
        {
          key: 'income',
          name: 'Income',
          format: { style: 'currency', currency: 'EUR' }
        },
        {
          key: 'spent',
          name: 'Spent',
          format: { style: 'currency', currency: 'EUR' }
        }
      ]
    }
  }
};

export const Empty: Story = {
  play: async ({ canvasElement, args: { chartKey } }) => {
    const { chartRef } = getChartRef(canvasElement, chartKey);

    await expect(
      within(chartRef).getByText('Nothing to show')
    ).toBeInTheDocument();
    await expect(chartRef.querySelector('canvas')).toBeNull();
  },
  args: {
    chartKey: 'no-runs',
    dataKey: 'noRuns',
    title: 'Runs per day',
    customProps: {
      xKey: 'day',
      series: [{ key: 'runs.success', name: 'Success' }]
    }
  }
};
