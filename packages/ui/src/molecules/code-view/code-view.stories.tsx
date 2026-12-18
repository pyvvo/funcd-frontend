import type { Meta, StoryObj } from '@storybook/react';
import CodeView from './code-view';

type Story = StoryObj<typeof CodeView>;

const meta: Meta<typeof CodeView> = {
  title: 'Molecules/CodeView',
  component: CodeView,
  parameters: { layout: 'padded' }
};

export default meta;

const code = `// An order's total, in cents, before and after tax.
export const total = (items: Item[]) =>
  items.reduce((sum, item) => sum + item.price * item.quantity, 0);

export const withTax = (amount: number, rate: number) =>
  Math.round(amount * (1 + rate));
`;

export const _CodeView: Story = {
  args: { code }
};

export const WithMarks: Story = {
  args: {
    code,
    marks: [
      { line: 3, message: 'Unknown property quantity', color: 'red' },
      {
        line: 6,
        message: 'rate is a fraction, not a percentage',
        color: 'yellow'
      }
    ]
  }
};

export const Highlighted: Story = {
  args: { code, highlightedLine: 5 }
};

export const Scrolling: Story = {
  args: {
    code: Array.from(
      { length: 120 },
      (_, index) => `step ${index + 1}: read the next record and check it`
    ).join('\n'),
    maxHeight: 240,
    highlightedLine: 90,
    marks: [{ line: 90, message: 'The record has no id', color: 'red' }]
  }
};
