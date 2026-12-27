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
    onFoldersAdd: fn(),
    onFolderRemove: fn(),
    onSync: fn()
  }
};

export default meta;

const Drive = () => {
  const { props } = useDrive({
    drive: fakeDrive,
    notice: 'A simulated drive, with a few made-up files: no account needed.',
    formats: ['csv', 'pdf']
  });
  return <DriveSource {...props} />;
};

// The whole way on a simulated drive: sign in, choose folders, sync them again.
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

// Folders ticked in several places, added together; then another one beside
// them. A folder inside one that is read is read too.
export const SeveralFolders: Story = {
  render: () => <Drive />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const click = async (name: string) =>
      userEvent.click(
        await canvas.findByRole('button', { name }, { timeout: 3000 })
      );
    const tick = async (name: string) =>
      userEvent.click(
        await canvas.findByRole('checkbox', { name }, { timeout: 3000 })
      );
    await click('Connect');
    await tick('Choose Pictures');
    await click('Documents');
    await tick('Choose Lab results');
    await click('Statements');
    await expect(await canvas.findByText('notes.docx')).toBeVisible();
    await click('Use 2 folders');
    await expect(canvas.getByText('Documents/Lab results')).toBeVisible();
    await expect(canvas.getByText('Pictures')).toBeVisible();
    await click('Add folders');
    await expect(
      await canvas.findByRole('checkbox', { name: 'Choose Pictures' })
    ).toBeDisabled();
    await click('Documents');
    await click('Statements');
    await click('Use this folder');
    await click('Remove Pictures');
    await expect(canvas.queryByText('Pictures')).toBeNull();
    await expect(canvas.getByText('Documents/Statements')).toBeVisible();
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
    folders: [
      { id: 'receipts', path: 'Documents/Receipts' },
      {
        id: 'statements',
        path: 'Documents/Statements',
        error: 'No longer there'
      }
    ],
    lastSync: new Date(Date.now() - 2 * 3_600_000),
    newFiles: 0,
    error: 'A folder is no longer there'
  }
};
