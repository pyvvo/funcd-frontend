import type { Meta, StoryObj } from '@storybook/react';
import LI from './level-icon';

type Story = StoryObj<typeof LI>;

const meta: Meta<typeof LI> = {
  title: 'Atoms/LevelIcon',
  component: LI
};

export default meta;

export const LevelIcon: Story = {
  args: { level: 'warning' }
};
