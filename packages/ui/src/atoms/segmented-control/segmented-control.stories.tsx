import type { Meta, StoryObj } from '@storybook/react';
import HMSegmentedControl from './segmented-control';

type Story = StoryObj<typeof HMSegmentedControl>;

const meta: Meta<typeof HMSegmentedControl> = {
  title: 'Atoms/SegmentedControl',
  component: HMSegmentedControl,
  argTypes: {
    size: {
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      control: { type: 'select' }
    },
    disabled: {
      control: { type: 'boolean' }
    }
  }
};

export default meta;

export const _HMSegmentedControl: Story = {
  args: {
    data: ['7d', '1M', '3M', 'YTD', '1Y', 'All'],
    defaultValue: '3M'
  }
};
