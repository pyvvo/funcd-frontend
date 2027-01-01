import {
  createPrimaryPalette,
  createPyTheme,
  cssVarResolver
} from '@/mantine.theme';
import { NotificationMenu } from '@/molecules';
import {
  IStoryRoutes,
  MantineSpotlightDecorator,
  ReactRouterDecoratorWithOutlet,
  ReactRouterLoggerDecorator
} from '@/story-utils';
import { Simplify } from '@/types';
import { Card, MantineProvider, Tabs, ThemeIcon } from '@mantine/core';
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
import { FC } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { ContentLayout } from '../content-layout';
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

// What the app has to tell, behind a bell before the avatar.
export const WithNotifications: Story = {
  args: {
    ...WithAvatarMenu.args,
    headerActions: (
      <NotificationMenu
        notifications={[
          {
            key: 'deploy',
            title: 'A deploy failed',
            text: 'The function api did not start',
            level: 'danger',
            to: '/dashboard',
            isNew: true
          },
          { key: 'quota', title: 'The store is almost full', level: 'warning' }
        ]}
      />
    )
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

const TabbedPages: FC<{ cards: number }> = ({ cards }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  return (
    <ContentLayout
      scrollKey={pathname}
      bar={
        <Tabs
          value={pathname}
          onChange={(to) => to && void navigate(to)}
          data-testid="tabs">
          <Tabs.List>
            <Tabs.Tab value="/long">Long</Tabs.Tab>
            <Tabs.Tab value="/short">Short</Tabs.Tab>
          </Tabs.List>
        </Tabs>
      }>
      {Array.from({ length: cards }, (_, index) => (
        <Card key={index} h={160} data-testid={`card-${index}`}>
          {index + 1}
        </Card>
      ))}
      <Outlet />
    </ContentLayout>
  );
};

// The page scrolls inside its content, under its tabs: the window never does,
// and a page too short to scroll keeps the tabs at the same width. Another page
// starts at its top.
export const WithContentScroll: Story = {
  parameters: { layout: 'fullscreen' },
  args: {
    ...WithLogo.args,
    withContentScroll: true,
    offset: 60,
    routes: [
      { to: '/long', element: <TabbedPages cards={12} /> },
      { to: '/short', element: <TabbedPages cards={1} /> }
    ]
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const { documentElement } = canvasElement.ownerDocument;
    const placeOf = (testId: string) =>
      canvas.getByTestId(testId).getBoundingClientRect();
    const start = placeOf('tabs');

    canvas.getByTestId('card-11').scrollIntoView();
    await waitFor(async () => {
      await expect(placeOf('card-0').top).toBeLessThan(0);
    });
    await expect(placeOf('tabs').top).toBe(start.top);
    await expect(documentElement.scrollHeight).toBe(
      documentElement.clientHeight
    );
    // the content is as wide as the tabs
    await expect(placeOf('card-0').right).toBe(start.right);

    await userEvent.click(canvas.getByRole('tab', { name: 'Short' }));
    await waitFor(async () => {
      await expect(canvas.queryByTestId('card-11')).not.toBeInTheDocument();
    });
    await expect(placeOf('tabs').width).toBe(start.width);

    await userEvent.click(canvas.getByRole('tab', { name: 'Long' }));
    await canvas.findByTestId('card-11');
    await expect(placeOf('card-0').top).toBeGreaterThan(start.bottom);
  }
};

// The same page, with a thin scrollbar over the margin: it takes no column, and
// the content fades under the tabs and at the bottom where there is more of it.
export const WithThinContentScrollbar: Story = {
  ...WithContentScroll,
  args: { ...WithContentScroll.args, contentScrollbar: 'over' },
  play: async (context) => {
    const canvas = within(context.canvasElement);
    const shownThumbs = () =>
      canvas
        .getAllByTestId('scroll-thumb')
        .filter((thumb) => thumb.offsetParent !== null);
    await waitFor(async () => {
      await expect(shownThumbs()).toHaveLength(1);
    });
    await WithContentScroll.play?.(context);

    // nothing to scroll: no scrollbar
    await userEvent.click(canvas.getByRole('tab', { name: 'Short' }));
    await waitFor(async () => {
      await expect(shownThumbs()).toHaveLength(0);
    });
    await userEvent.click(canvas.getByRole('tab', { name: 'Long' }));
  }
};

// On a phone the window scrolls: its thin scrollbar is over the page, and shows
// only while it does. Pick the xs viewport.
export const WithThinScrollbarOnPhone: Story = {
  ...WithThinContentScrollbar,
  globals: { viewport: { value: 'xs' } },
  play: async ({ canvasElement }) => {
    const { documentElement, defaultView } = canvasElement.ownerDocument;
    const bar = () =>
      canvasElement.ownerDocument.querySelector('[data-scrollbar="over"]')!;
    await waitFor(async () => {
      await expect(bar()).toHaveAttribute('data-scrolls');
    });
    await expect(bar()).not.toHaveAttribute('data-scrolling');
    // the page has all the width
    await expect(documentElement.clientWidth).toBe(defaultView?.innerWidth);

    defaultView?.scrollTo({ top: 300 });
    await waitFor(
      async () => {
        await expect(bar()).toHaveAttribute('data-scrolling');
      },
      { timeout: 4000 }
    );
    await waitFor(
      async () => {
        await expect(bar()).not.toHaveAttribute('data-scrolling');
      },
      { timeout: 4000 }
    );
  }
};

// On a phone, the page has the same margin on both sides, below the logo and the
// avatar, and it ends above the bottom bar. Pick the xs viewport.
export const PageOnPhone: Story = {
  ...WithThinScrollbarOnPhone,
  play: async ({ canvasElement }) => {
    const { body, documentElement, defaultView } = canvasElement.ownerDocument;
    const margins = (element: Element) => {
      const { left, right } = element.getBoundingClientRect();
      return [left, documentElement.clientWidth - right].map(Math.round);
    };
    const bar = await within(body).findByRole('navigation');
    const cards = canvasElement.querySelectorAll('main .mantine-Card-root');
    await expect(margins(cards[0])).toEqual([18, 18]);
    await expect(
      margins(within(body).getByLabelText('Open the user menu'))[1]
    ).toBe(18);

    defaultView?.scrollTo({ top: documentElement.scrollHeight });
    await waitFor(async () => {
      await expect(
        cards[cards.length - 1].getBoundingClientRect().bottom
      ).toBeLessThan(bar.getBoundingClientRect().top);
    });
  }
};
