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

// One list, whose options say what its rows are: each story places it in a
// dashboard, as high as what it holds.
const meta: Meta<typeof RD> = {
  title: 'Reactive Chart/ReactiveList',
  component: RD,
  decorators: [ReactiveDashboardDecorator(budgetData), ReactRouterDecorator]
};

export default meta;

const euros: Intl.NumberFormatOptions = { style: 'currency', currency: 'EUR' };

const inGroup = (
  chart: IReactiveChartMeta<Data>['charts'][number]
): IReactiveChartMeta<Data>[] => [{ groupKey: 'list', charts: [chart] }];

const layout = { x: 0, y: 0, w: 6, h: 'content' as const };

// Checks that a list shows these texts, in this order.
const expectInOrder = async (canvasElement: HTMLElement, texts: string[]) => {
  const list = await within(canvasElement).findByTestId('list');
  const shown = list.textContent ?? '';
  const places = texts.map((text) => shown.indexOf(text));
  await expect(places).not.toContain(-1);
  await expect(places).toEqual([...places].sort((a, b) => a - b));
  return list;
};

// The rows as they come, with their first letter, and what they add up to.
export const ReactiveList: Story = {
  play: async ({ canvasElement }) => {
    await expectInOrder(canvasElement, ['€3,000.00', 'Salary', 'Refund']);
  },
  args: {
    meta: inGroup({
      chartKey: 'list',
      type: 'list',
      dataKey: 'received',
      title: 'Income',
      layout,
      customProps: {
        nameKey: 'name',
        hintKey: 'hint',
        valueKey: 'amount',
        withInitial: true,
        format: euros,
        link: { label: 'See all', to: '/income' }
      }
    })
  }
};

// What a row says under its name, and where it leads, as callbacks write them.
export const WithCallbacks: Story = {
  play: async ({ canvasElement }) => {
    const list = await expectInOrder(canvasElement, [
      'Everyday',
      'As of 2026-12-28',
      'Savings'
    ]);
    await expect(
      within(list).getByRole('link', { name: /Savings/ })
    ).toHaveAttribute('href', expect.stringContaining('/accounts/Savings'));
  },
  args: {
    meta: inGroup({
      chartKey: 'list',
      type: 'list',
      dataKey: 'accounts',
      title: 'Accounts',
      layout,
      customProps: {
        nameKey: 'name',
        hintKey: ({ knownOn }) => `As of ${knownOn}`,
        valueKey: 'amount',
        toKey: ({ name }) => `/accounts/${name}`,
        withInitial: true,
        format: euros
      }
    })
  }
};

// The largest values first, each with a bar and how much it moved: spending
// more is no good news. The sixth is only in the total.
export const WithBar: Story = {
  play: async ({ canvasElement }) => {
    const list = await expectInOrder(canvasElement, [
      '€1,200.00',
      'Housing',
      'Groceries',
      '+€46.20',
      'Leisure',
      '-€31.50',
      'Transport',
      'Health'
    ]);
    await expect(list).not.toHaveTextContent('Gifts');
  },
  args: {
    meta: inGroup({
      chartKey: 'list',
      type: 'list',
      dataKey: 'categories',
      title: 'Spending',
      layout,
      customProps: {
        nameKey: 'name',
        valueKey: 'amount',
        withBar: true,
        changeKey: 'change',
        goodWhen: 'down',
        format: euros
      }
    })
  }
};

// What comes next, by day. The refund is late, so it pays nothing yet, and the
// tax comes before the invoice that would cover it.
export const WithDay: Story = {
  play: async ({ canvasElement }) => {
    await expectInOrder(canvasElement, [
      'Late refund',
      '5 days late',
      '+€380.00',
      'Phone',
      'Not on a statement yet',
      'Rent',
      'Tomorrow',
      'Tax',
      'In 19 days',
      'Not covered',
      'Invoice 23',
      '+€1,848.00'
    ]);
  },
  args: {
    meta: inGroup({
      chartKey: 'list',
      type: 'list',
      dataKey: 'upcoming',
      title: 'Upcoming',
      layout,
      customProps: {
        nameKey: 'name',
        dateKey: 'on',
        hintKey: 'note',
        valueKey: 'amount',
        funds: { dataKey: 'account', valueKey: 'amount' },
        format: euros
      }
    })
  }
};

// The same rows, whose days are dates, as some clients give them.
export const WithDateObjects: Story = {
  play: async ({ canvasElement }) => {
    await expectInOrder(canvasElement, [
      'Late refund',
      '5 days late',
      '+€380.00',
      'Rent',
      'Tomorrow',
      'Tax',
      'In 19 days',
      'Not covered',
      'Invoice 23',
      '+€1,848.00'
    ]);
  },
  args: {
    meta: inGroup({
      chartKey: 'list',
      type: 'list',
      dataKey: 'upcomingDates',
      title: 'Upcoming',
      layout,
      customProps: {
        nameKey: 'name',
        dateKey: 'on',
        valueKey: 'amount',
        funds: { dataKey: 'account', valueKey: 'amount' },
        format: euros
      }
    })
  }
};

// What waits for the reader, the most serious first. A row with a path opens
// it.
export const WithLevel: Story = {
  play: async ({ canvasElement }) => {
    const list = await expectInOrder(canvasElement, [
      '1 invoice is late',
      'The bank asks for a new sign-in',
      '2 bills to confirm'
    ]);
    const links = within(list).getAllByRole('link');
    await expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/invoices',
      '/bills'
    ]);
  },
  args: {
    meta: inGroup({
      chartKey: 'list',
      type: 'list',
      dataKey: 'notices',
      title: 'Alerts',
      layout,
      customProps: {
        nameKey: 'text',
        countKey: 'count',
        levelKey: 'level',
        toKey: 'to'
      }
    })
  }
};

export const Empty: Story = {
  play: async ({ canvasElement }) => {
    await expectInOrder(canvasElement, ['Upcoming', 'Nothing left to pay']);
  },
  args: {
    meta: inGroup({
      chartKey: 'list',
      type: 'list',
      dataKey: 'nothing',
      title: 'Upcoming',
      layout,
      customProps: {
        nameKey: 'name',
        valueKey: 'amount',
        emptyText: 'Nothing left to pay'
      }
    })
  }
};
