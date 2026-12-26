import {
  createPrimaryPalette,
  createPyTheme,
  cssVarResolver
} from '@/mantine.theme';
import {
  IStoryRoutes,
  MantineSpotlightDecorator,
  ReactRouterDecoratorWithOutlet,
  ReactRouterLoggerDecorator
} from '@/story-utils';
import { Simplify } from '@/types';
import { MantineProvider, ThemeIcon } from '@mantine/core';
import { SpotlightActionData } from '@mantine/spotlight';
import type { Meta, StoryObj } from '@storybook/react';
import {
  IconAffiliate,
  IconAssembly,
  IconBrandSafari,
  IconCloudComputing,
  IconDashboard,
  IconDots,
  IconFileText,
  IconHome,
  IconLeaf,
  IconLogout,
  IconSettings,
  IconShieldHalfFilled,
  IconUser
} from '@tabler/icons-react';
import Chance from 'chance';
import AL from './app-layout';

type ComponentProps = Simplify<
  Parameters<typeof AL>[0] & {
    routes: IStoryRoutes[];
    location?: undefined;
    actions: SpotlightActionData[];
    primary?: string;
  }
>;

type Story = StoryObj<ComponentProps>;

const meta: Meta<typeof AL> = {
  /* 👇 The title prop is optional.
   * See https://storybook.js.org/docs/7.0/react/configure/overview#configure-story-loading
   * to learn how to generate automatic titles
   */
  title: 'Layouts/AppLayout',
  component: AL,
  decorators: [
    ReactRouterLoggerDecorator,
    ReactRouterDecoratorWithOutlet,
    MantineSpotlightDecorator
  ]
};

export default meta;

const chance = new Chance();

const RandomTextComponent = () => {
  const text = chance.paragraph({ sentences: 1000 });
  return (
    <div>
      <p>{text}</p>
    </div>
  );
};

const actions: SpotlightActionData[] = [
  {
    id: 'home',
    title: 'Home',
    description: 'Get to home page',
    onClick: () => console.log('Home'),
    leftSection: <IconHome size={18} />
  },
  {
    id: 'dashboard',
    title: 'Dashboard',
    description: 'Get full information about current system status',
    onClick: () => console.log('Dashboard'),
    leftSection: <IconDashboard size={18} />
  },
  {
    id: 'documentation',
    title: 'Documentation',
    description: 'Visit documentation to lean more about all features',
    onClick: () => console.log('Documentation'),
    leftSection: <IconFileText size={18} />
  }
];

export const AppLayout: Story = {
  args: {
    modules: [
      {
        icon: IconBrandSafari,
        label: 'Dashboard',
        color: 'indigo',
        isBottom: false,
        to: '/dashboard'
      },
      {
        icon: IconCloudComputing,
        label: 'Collector',
        color: 'indigo',
        to: '/collector'
      },
      {
        icon: IconAffiliate,
        label: 'Dispatcher',
        color: 'grape',
        to: '/dispatcher'
      },
      {
        icon: IconShieldHalfFilled,
        label: 'IAM',
        to: '/iam'
      },
      {
        icon: IconDots,
        label: 'More',
        to: '/'
      },
      {
        icon: IconAssembly,
        label: 'Settings',
        isBottom: true,
        to: '/settings'
      }
    ],
    routes: [
      {
        to: '/dashboard',
        element: <div>dashboard</div>
      },
      {
        to: '/collector',
        element: <div>Collector</div>
      },
      {
        to: '/dispatcher',
        element: <RandomTextComponent />
      }
    ],
    imageSrc: chance.avatar({ protocol: 'https' }),
    offset: 12,
    actions
  },
  argTypes: {
    withHeader: {
      control: {
        type: 'boolean'
      }
    }
  }
};

export const SubPage: Story = {
  args: {
    ...AppLayout.args,
    headerMatches: [{ matchPath: '/dashboard', label: 'Dashboard' }],
    routes: [
      {
        to: '/dashboard/overview',
        element: <div>Dashboard overview</div>
      },
      {
        to: '/dashboard',
        element: <div>dashboard</div>
      }
    ]
  },
  argTypes: AppLayout.argTypes
};

const appLogo = (
  <ThemeIcon size={36} radius="md">
    <IconLeaf size={22} />
  </ThemeIcon>
);

export const WithLogo: Story = {
  args: {
    ...AppLayout.args,
    logo: appLogo
  },
  argTypes: AppLayout.argTypes
};

// The avatar opens the user's menu: who is signed in, the light/dark switch,
// then the app's entries; a drawer from the bottom on a phone.
export const WithAvatarMenu: Story = {
  args: {
    ...WithLogo.args,
    imageSrc: '',
    userName: 'Alex Martin',
    userEmail: 'alex@example.com',
    avatarMenu: [
      { label: 'Profile', icon: IconUser, to: '/profile' },
      { label: 'Settings', icon: IconSettings, to: '/settings' },
      {
        label: 'Sign out',
        icon: IconLogout,
        color: 'alert',
        onClick: () => console.log('Sign out')
      }
    ]
  },
  argTypes: AppLayout.argTypes
};

// The theme built from one color: the controls, the title, and the gray and
// dark shades all follow it.
export const CustomTheme: Story = {
  args: {
    ...WithLogo.args,
    primary: '#1f6b45'
  },
  argTypes: {
    ...AppLayout.argTypes,
    primary: { control: { type: 'color' } }
  },
  render: ({ primary, ...args }) => (
    <MantineProvider
      theme={createPyTheme(
        createPrimaryPalette(
          /^#[0-9a-f]{6}$/i.test(primary ?? '')
            ? (primary as string)
            : '#1f6b45'
        )
      )}
      cssVariablesResolver={cssVarResolver}>
      <AL {...args} />
    </MantineProvider>
  )
};
