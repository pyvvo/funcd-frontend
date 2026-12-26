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
    name: 'Alex Martin',
    email: 'alex@example.com',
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

// Without an image, the avatar shows the initials of the name.
export const Initials: Story = {
  args: { ..._AvatarMenu.args, imageSrc: undefined }
};

// An app without a sign-in names nobody.
export const Nobody: Story = {
  args: { items: _AvatarMenu.args?.items }
};
