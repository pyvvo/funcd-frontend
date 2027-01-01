import { getReactiveRef, ReactiveFieldDecorator } from '@/story-utils';
import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { ReactiveFieldStoryType } from '../types';
import RM from './reactive-month';
import { MonthCustomProps } from './types';

type Story = StoryObj<ReactiveFieldStoryType<MonthCustomProps>>;

const meta: Meta<typeof RM> = {
  title: 'Reactive Field/ReactiveMonth',
  component: RM,
  decorators: [ReactiveFieldDecorator({ value: '2026-12' })]
};

export default meta;

export const ReactiveMonth: Story = {
  play: async ({ canvasElement, args: { fieldKey } }) => {
    const { fieldRef, submitRef, resultRef } = getReactiveRef(
      canvasElement,
      fieldKey
    );
    const field = within(fieldRef);
    await userEvent.click(field.getByRole('button', { name: 'Next month' }));
    await expect(field.getByText('January 2027')).toBeVisible();
    await userEvent.click(submitRef);
    await waitFor(async () => {
      await expect(JSON.parse(resultRef.value)).toEqual({ value: '2027-01' });
    });
  },
  args: {
    fieldKey: 'value',
    label: 'Month',
    customProps: {}
  }
};

// The arrows stop at the first month and at the last one.
export const WithBounds: Story = {
  play: async ({ canvasElement, args: { fieldKey } }) => {
    const { fieldRef } = getReactiveRef(canvasElement, fieldKey);
    const field = within(fieldRef);
    const next = field.getByRole('button', { name: 'Next month' });
    const previous = field.getByRole('button', { name: 'Previous month' });
    await expect(next).toBeDisabled();
    await userEvent.click(previous);
    await userEvent.click(previous);
    await expect(field.getByText('October 2026')).toBeVisible();
    await expect(previous).toBeDisabled();
    await expect(next).toBeEnabled();
  },
  args: {
    fieldKey: 'value',
    label: 'Month',
    customProps: { min: '2026-10', max: '2026-12' }
  }
};
