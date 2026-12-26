import {
  createEnableBanking,
  fakeBank,
  IStoryBank,
  useBank
} from '@/story-utils/banks';
import {
  createOneDrive,
  fakeDrive,
  IStoryDrive,
  useDrive
} from '@/story-utils/drives';
import { Button, Code, Stack, Text } from '@mantine/core';
import type { Meta, StoryObj } from '@storybook/react';
import { IconBuildingBank } from '@tabler/icons-react';
import { FC, useState } from 'react';
import { expect, fireEvent, fn, userEvent, within } from 'storybook/test';
import SourcePicker, { ISourcePicker } from './source-picker';
import {
  FileRefusalType,
  IPickedFile,
  ISourcePickerFile,
  ISourcePickerSource
} from './types';

type Story = StoryObj<typeof SourcePicker>;

const meta: Meta<typeof SourcePicker> = {
  title: 'Molecules/SourcePicker',
  component: SourcePicker,
  args: {
    formats: ['csv', 'pdf'],
    maxSize: 50_000_000,
    withFolders: true,
    onPick: fn()
  }
};

export default meta;

// a source whose view is only a text
const bankPage: ISourcePickerSource = {
  key: 'bank',
  label: 'My bank',
  icon: IconBuildingBank,
  status: 'Not connected',
  content: (
    <Stack align="flex-start" gap="md">
      <Text size="sm">Your accounts and their transactions, read only.</Text>
      <Button size="xs">Connect</Button>
    </Stack>
  )
};

const refusals: Record<FileRefusalType, string> = {
  format: 'Format not taken',
  size: 'Too large'
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface IApp extends ISourcePicker {
  drive?: IStoryDrive;
  driveNotice?: string;
  bank?: IStoryBank;
  bankNotice?: string;
}

// An app's side: it lists the files it gets, sends those of this computer one
// after another, which is simulated here, and reads the drive and the bank.
const App: FC<IApp> = (props) => {
  const {
    drive,
    driveNotice = '',
    bank,
    bankNotice = '',
    onPick,
    ...rest
  } = props;
  const [files, setFiles] = useState<ISourcePickerFile[]>([]);

  // a file given again keeps its place
  const putFile = (file: ISourcePickerFile) =>
    setFiles((all) => [
      ...new Map([...all, file].map((one) => [one.path, one])).values()
    ]);

  const { source: driveSource } = useDrive({
    drive: drive ?? fakeDrive,
    notice: driveNotice,
    formats: props.formats,
    onFile: putFile
  });
  const { source: bankSource } = useBank({
    bank: bank ?? fakeBank,
    notice: bankNotice,
    onFile: putFile
  });

  const handlePick = async (picked: IPickedFile[]) => {
    onPick?.(picked);
    for (const { path, refused } of picked) {
      putFile({
        path,
        status: refused ? refusals[refused] : 'Waiting',
        color: 'gray'
      });
    }
    for (const { path, refused } of picked) {
      if (refused) continue;
      await wait(300);
      putFile({ path, status: 'Sent', color: 'green' });
    }
  };

  return (
    <SourcePicker
      files={files}
      sources={[...(drive ? [driveSource] : []), ...(bank ? [bankSource] : [])]}
      onPick={(picked) => void handlePick(picked)}
      {...rest}
    />
  );
};

// Drop or pick files or a folder, or open another source. The drive and the
// bank are simulated here: the next stories connect real ones.
export const _SourcePicker: Story = {
  render: (args) => (
    <App
      {...args}
      drive={fakeDrive}
      driveNotice="A simulated drive, with a few made-up files: no account needed."
      bank={fakeBank}
      bankNotice="A simulated bank: no account needed, whichever you choose."
    />
  )
};

const clientId: string | undefined = import.meta.env
  .STORYBOOK_ONE_DRIVE_CLIENT_ID;
const oneDrive = clientId ? createOneDrive(clientId) : undefined;

// Your own OneDrive: sign in at Microsoft, choose a folder, and its files are
// downloaded to this page and nowhere else.
export const OneDrive: Story = {
  render: (args) =>
    oneDrive ? (
      <App
        {...args}
        drive={oneDrive}
        driveNotice="Microsoft lets this page read all your files. It only opens the folder you choose, and keeps nothing."
      />
    ) : (
      <Text size="sm">
        Set <Code>STORYBOOK_ONE_DRIVE_CLIENT_ID</Code> in{' '}
        <Code>packages/ui/.env.local</Code>, then start Storybook again.{' '}
        <Code>src/story-utils/drives/one-drive.ts</Code> tells which app it is
        the ID of.
      </Text>
    )
};

const readOnly = 'Read only: your accounts and their transactions, no payment.';

const testBanks = createEnableBanking('sandbox', 'FR');

// The banks that Enable Banking makes up for tests: Mock ASPSP asks no code.
// .storybook/enable-banking.ts tells what to set first.
export const TestBank: Story = {
  render: (args) => <App {...args} bank={testBanks} bankNotice={readOnly} />
};

const myBanks = createEnableBanking('production', 'FR');

// Your own bank: only the accounts linked to the app at Enable Banking answer.
// This page gets the number of transactions and their dates, and keeps nothing.
export const MyBank: Story = {
  render: (args) => <App {...args} bank={myBanks} bankNotice={readOnly} />
};

// The view of an opened source is the app's; Back returns to the choice.
export const OpenedSource: Story = {
  args: { sources: [bankPage] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const open = async () =>
      userEvent.click(await canvas.findByRole('button', { name: /My bank/ }));
    await open();
    await expect(canvas.getByText(/^Your accounts/)).toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'Files' })).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Back' }));
    await expect(canvas.getByRole('button', { name: /My bank/ })).toHaveFocus();
    await open();
  }
};

const fileEntry = (path: string) => ({
  isFile: true,
  fullPath: `/${path}`,
  file: (resolve: (file: File) => void) =>
    resolve(new File(['date;amount'], path.split('/').pop() ?? ''))
});

// A folder answers its entries in several times, and none at the end.
const folderEntry = (path: string, entries: unknown[]) => ({
  isFile: false,
  fullPath: `/${path}`,
  createReader: () => {
    const answers = [...entries.map((entry) => [entry]), []];
    return {
      readEntries: (resolve: (entries: unknown) => void) =>
        resolve(answers.shift())
    };
  }
});

// A dropped folder gives the files of its folders too, but no hidden file, and
// marks those of another format.
export const DroppedFolder: Story = {
  render: (args) => <App {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const folder = folderEntry('Statements', [
      fileEntry('Statements/.DS_Store'),
      fileEntry('Statements/notes.docx'),
      folderEntry('Statements/2025', [fileEntry('Statements/2025/export.csv')]),
      folderEntry('Statements/2026', [fileEntry('Statements/2026/export.csv')])
    ]);
    // a script cannot build the browser's own DataTransfer with a folder in it
    const drop = Object.assign(new Event('drop', { bubbles: true }), {
      dataTransfer: {
        types: ['Files'],
        items: [{ webkitGetAsEntry: () => folder }]
      }
    });
    await fireEvent(await canvas.findByText(/^Drop files/), drop);
    await expect(await canvas.findByText('3 files')).toBeVisible();
    await expect(canvas.getByText('Statements/2025')).toBeVisible();
    await expect(canvas.getByText('Statements/2026')).toBeVisible();
    await expect(canvas.getByText('Format not taken')).toBeVisible();
    await expect(args.onPick).toHaveBeenCalledOnce();
  }
};

// The files with their state, and what completes it.
export const WithFiles: Story = {
  args: {
    sources: [bankPage],
    files: [
      { path: 'Statements/2026/export.csv', status: 'Read', color: 'green' },
      {
        path: 'Statements/2025/export.csv',
        status: 'Duplicate',
        color: 'gray',
        detail: 'Same rows as Statements/2026/export.csv'
      },
      {
        path: 'Statements/2026/february.csv',
        status: 'Failed',
        color: 'red',
        detail: 'Line 2, amount: "twelve" is not a number'
      },
      { path: 'january.pdf', status: 'Sending', color: 'blue' },
      { path: 'march.pdf', status: 'Waiting', color: 'gray' }
    ]
  }
};

// Without other sources nor folders, a plain place to drop files.
export const FilesOnly: Story = {
  args: { formats: ['csv'], maxSize: undefined, withFolders: false },
  render: (args) => <App {...args} />
};

// Without files of this computer, a single source is open from the start.
export const OneSource: Story = {
  args: { onPick: undefined, sources: [bankPage] }
};
