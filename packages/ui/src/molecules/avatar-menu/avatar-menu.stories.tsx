import { ReactRouterDecorator } from '@/story-utils';
import type { Meta, StoryObj } from '@storybook/react';
import { IconLogout, IconSettings, IconUser } from '@tabler/icons-react';
import Chance from 'chance';
import AvatarMenu from './avatar-menu';

type Story = StoryObj<typeof AvatarMenu>;

const meta: Meta<typeof AvatarMenu> = {
  title: 'Molecules/AvatarMenu',
  component: AvatarMenu,
  decorators: [ReactRouterDecorator]
};

export default meta;

const chance = new Chance();

// A menu below the avatar on a wide screen; pick the xs viewport to see the
// drawer of a phone.
export const _AvatarMenu: Story = {
  args: {
    imageSrc: chance.avatar({ protocol: 'https' }),
    items: [
      { label: 'Profile', icon: IconUser, to: '/profile' },
      { label: 'Settings', icon: IconSettings, to: '/settings' },
      {
        label: 'Sign out',
        icon: IconLogout,
        color: 'alert',
        onClick: () => console.log('Sign out')
      }
    ]
  }
};
