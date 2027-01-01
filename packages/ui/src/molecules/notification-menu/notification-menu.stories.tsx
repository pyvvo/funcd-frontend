import { ReactRouterDecorator } from '@/story-utils';
import { Switch } from '@mantine/core';
import type { Meta, StoryObj } from '@storybook/react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import NM from './notification-menu';

type Story = StoryObj<typeof NM>;

const meta: Meta<typeof NM> = {
  title: 'Molecules/NotificationMenu',
  component: NM,
  decorators: [ReactRouterDecorator],
  args: { onOpen: fn() }
};

export default meta;

// A menu below the bell on a wide screen; pick the xs viewport to see the
// drawer of a phone. The bell counts what came since the last time, in red when
// it is serious.
export const NotificationMenu: Story = {
  play: async ({ canvasElement, args: { onOpen } }) => {
    const bell = within(canvasElement).getByRole('button', {
      name: 'Alerts, 2 new'
    });
    await expect(canvasElement).toHaveTextContent('2');
    await userEvent.click(bell);
    await expect(onOpen).toHaveBeenCalledOnce();
    const menu = within(
      await within(canvasElement.ownerDocument.body).findByRole(
        'dialog',
        undefined,
        { timeout: 5000 }
      )
    );
    await expect(menu.getByText(/The balance goes down/)).toBeInTheDocument();
    await expect(menu.getAllByRole('img', { name: 'New' })).toHaveLength(2);
    await expect(
      menu.getByRole('link', { name: /Late invoice/ })
    ).toHaveAttribute('href', expect.stringContaining('/invoices/INV-1'));
    await userEvent.keyboard('{Escape}');
    await waitFor(
      async () => {
        await expect(
          within(canvasElement.ownerDocument.body).queryByRole('dialog')
        ).toBeNull();
      },
      { timeout: 5000 }
    );
  },
  args: {
    title: 'Alerts',
    notifications: [
      {
        key: 'low-balance',
        title: 'Low balance',
        text: 'The balance goes down to -€160.00 on 7 Jan 2027',
        level: 'danger',
        to: '/overview',
        isNew: true
      },
      {
        key: 'late-invoice INV-1',
        title: 'Late invoice',
        text: 'Acme owes €1,200.00 since 15 Dec 2026',
        level: 'warning',
        to: '/invoices/INV-1',
        isNew: true
      },
      {
        key: 'missing-statement',
        title: 'Missing statement',
        text: 'No statement of Savings since 30 Nov 2026'
      }
    ]
  }
};

// Nothing new: the bell counts nothing.
export const Empty: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole('button', { name: 'Alerts' })
    );
    const menu = await within(canvasElement.ownerDocument.body).findByRole(
      'dialog',
      undefined,
      { timeout: 5000 }
    );
    await expect(menu).toHaveTextContent('Nothing to tell');
  },
  args: { title: 'Alerts', notifications: [] }
};

// Under what it tells, how else the app may tell it.
export const WithFooter: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole('button', { name: 'Alerts, 2 new' })
    );
    const menu = within(
      await within(canvasElement.ownerDocument.body).findByRole(
        'dialog',
        undefined,
        { timeout: 5000 }
      )
    );
    await expect(
      menu.getByRole('switch', { name: 'Notify me on this device' })
    ).not.toBeChecked();
  },
  args: {
    ...NotificationMenu.args,
    footer: <Switch label="Notify me on this device" />
  }
};
