import {
  ReactiveDashboardDecorator,
  ReactRouterDecorator
} from '@/story-utils';
import { budgetData } from '@/story-utils/payload/budget.payload';
import type { Meta, StoryObj } from '@storybook/react';
import { expect, within } from 'storybook/test';
import RD, { IReactiveDashboard } from '../../dashboard/reactive-dashboard';
import { IReactiveChartMeta } from '../../dashboard/types';

type Data = typeof budgetData;
type Story = StoryObj<Omit<IReactiveDashboard<Data>, 'data' | 'onChartClick'>>;

const meta: Meta<typeof RD> = {
  title: 'Reactive Chart/ReactiveSplit',
  component: RD,
  decorators: [ReactiveDashboardDecorator(budgetData), ReactRouterDecorator]
};

export default meta;

const euros: Intl.NumberFormatOptions = { style: 'currency', currency: 'EUR' };

const inGroup = (
  chart: IReactiveChartMeta<Data>['charts'][number]
): IReactiveChartMeta<Data>[] => [{ groupKey: 'split', charts: [chart] }];

// An income in parts: what is still to pay is striped, as it is no fact yet,
// and the end of the bar is what is left.
export const ReactiveSplit: Story = {
  play: async ({ canvasElement }) => {
    const split = await within(canvasElement).findByTestId('split');
    for (const text of [
      '€3,000.00',
      'Paid€300.00 10%',
      'Spending€1,200.00 40%',
      'Left€1,200.00 40%'
    ]) {
      await expect(split).toHaveTextContent(text.replace(/ (\d+%)/, '$1'));
    }
  },
  args: {
    meta: inGroup({
      chartKey: 'split',
      type: 'split',
      dataKey: 'parts',
      title: 'Income breakdown',
      layout: { x: 0, y: 0, w: 12, h: 'content' },
      customProps: {
        nameKey: 'name',
        valueKey: 'amount',
        forecastKey: 'isForecast',
        whole: { dataKey: 'income', valueKey: 'amount', restLabel: 'Left' },
        format: euros
      }
    })
  }
};

// Without a whole, the parts are all there is.
export const PartsAlone: Story = {
  play: async ({ canvasElement }) => {
    const split = await within(canvasElement).findByTestId('split');
    await expect(split).toHaveTextContent('€1,200.00');
    await expect(split).toHaveTextContent('Housing€600.0050%');
  },
  args: {
    meta: inGroup({
      chartKey: 'split',
      type: 'split',
      dataKey: 'categories',
      title: 'Spending',
      layout: { x: 0, y: 0, w: 12, h: 'content' },
      customProps: { nameKey: 'name', valueKey: 'amount', format: euros }
    })
  }
};

// One of the rows is what the others leave. The rows of one name add up, and
// more may be taken than there was.
export const WithRest: Story = {
  play: async ({ canvasElement }) => {
    const split = await within(canvasElement).findByTestId('split');
    await expect(split).toHaveTextContent('€1,600.00');
    await expect(split).toHaveTextContent('Paid€950.0051%');
    await expect(split).toHaveTextContent('Left-€250.00');
    await expect(within(split).queryByLabelText(/^Left/)).toBeNull();
  },
  args: {
    meta: inGroup({
      chartKey: 'split',
      type: 'split',
      dataKey: 'shares',
      title: 'Income breakdown',
      layout: { x: 0, y: 0, w: 12, h: 'content' },
      customProps: {
        nameKey: 'name',
        valueKey: 'amount',
        rest: 'Left',
        format: euros
      }
    })
  }
};
