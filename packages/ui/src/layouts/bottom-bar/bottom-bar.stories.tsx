/* oxlint-disable @typescript-eslint/no-shadow */
/* oxlint-disable react/button-has-type */
import type { Meta, StoryObj } from '@storybook/react';
import { expect, fireEvent, userEvent, waitFor, within } from 'storybook/test';
import {
  IconAffiliate,
  IconAssembly,
  IconBrandSafari,
  IconCloudComputing,
  IconHome,
  IconShieldHalfFilled
} from '@tabler/icons-react';
import {
  ReactRouterDecorator,
  ReactRouterLoggerDecorator
} from '@/story-utils';
import BB from './bottom-bar';

type Story = StoryObj<typeof BB>;

const meta: Meta<typeof BB> = {
  /* 👇 The title prop is optional.
   * See https://storybook.js.org/docs/7.0/react/configure/overview#configure-story-loading
   * to learn how to generate automatic titles
   */
  title: 'Layouts/BottomBar',
  component: BB,
  decorators: [ReactRouterLoggerDecorator, ReactRouterDecorator]
};

export default meta;

// Four buttons at most: past four modules, the last one opens the others, and so
// does a swipe up on the bar.
export const BottomBar: Story = {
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
        icon: IconHome,
        label: 'Home',
        to: '/'
      },
      {
        icon: IconAssembly,
        label: 'Settings',
        isBottom: true,
        to: '/settings'
      }
    ],
    visible: true
  },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    // the drawer takes its time to open and to close
    const wait = { timeout: 8000 };
    const bar = body.getByRole('navigation');
    await expect(within(bar).getAllByRole('button')).toHaveLength(4);

    const more = within(bar).getByRole('button', { name: 'More' });
    await userEvent.click(more);
    await userEvent.click(
      await body.findByRole('link', { name: 'Settings' }, wait)
    );
    await waitFor(async () => {
      await expect(body.queryByRole('dialog')).not.toBeInTheDocument();
    }, wait);
    await expect(more).toHaveAttribute('data-active');

    const touch = (clientY: number) => {
      const touches = [
        new Touch({ identifier: 0, target: bar, clientX: 100, clientY })
      ];
      return { touches, changedTouches: touches };
    };
    await fireEvent.touchStart(bar, touch(700));
    await fireEvent.touchEnd(bar, touch(600));
    const drawer = await body.findByRole('dialog', {}, wait);
    await fireEvent.touchStart(drawer, touch(600));
    await fireEvent.touchEnd(drawer, touch(700));
    await waitFor(async () => {
      await expect(body.queryByRole('dialog')).not.toBeInTheDocument();
    }, wait);
  }
};

// Four modules fit: each one has its button.
export const FourModules: Story = {
  args: { ...BottomBar.args, modules: BottomBar.args?.modules?.slice(0, 4) }
};
