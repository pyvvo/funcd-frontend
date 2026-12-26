import { fakeDrive, useDrive } from '@/story-utils/drives';
import type { Meta, StoryObj } from '@storybook/react';
import { expect, fn, userEvent, within } from 'storybook/test';
import DriveSource from './drive-source';

type Story = StoryObj<typeof DriveSource>;

const meta: Meta<typeof DriveSource> = {
  title: 'Molecules/DriveSource',
  component: DriveSource,
  args: {
    label: 'OneDrive',
    loadItems: fakeDrive.loadItems,
    onConnect: fn(),
    onDisconnect: fn(),
    onFolderChange: fn(),
    onSync: fn()
  }
};

export default meta;

const Drive = () => {
  const { props } = useDrive({
    drive: fakeDrive,
    notice: 'A simulated drive, with a few made-up files: no account needed.'
  });
  return <DriveSource {...props} />;
};

// The whole way on a simulated drive: sign in, choose a folder, sync it again.
export const _DriveSource: Story = {
  render: () => <Drive />
};

export const ChosenFolder: Story = {
  render: () => <Drive />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const click = async (name: string) =>
      userEvent.click(
        await canvas.findByRole('button', { name }, { timeout: 3000 })
      );
    await click('Connect');
    await click('Documents');
    await click('Statements');
    await expect(await canvas.findByText('2 folders, 1 file')).toBeVisible();
    await click('Use this folder');
    await expect(canvas.getByText('Documents/Statements')).toBeVisible();
    await expect(
      await canvas.findByText('5', undefined, { timeout: 5000 })
    ).toBeVisible();
  }
};

export const Connecting: Story = {
  args: { status: 'connecting' }
};

// A drive that stops answering says so, and can be asked again.
export const Unreachable: Story = {
  args: {
    status: 'connected',
    loadItems: () => Promise.reject(new Error('Offline'))
  }
};

export const Failed: Story = {
  args: {
    status: 'connected',
    account: 'demo@example.com',
    folder: { id: 'statements', path: 'Documents/Statements' },
    lastSync: new Date(Date.now() - 2 * 3_600_000),
    newFiles: 0,
    error: 'The folder is no longer there'
  }
};
