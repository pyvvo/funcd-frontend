import { Button, Group, Stack, StackProps, Text } from '@mantine/core';
import { IconRefresh } from '@tabler/icons-react';
import { FC, useState } from 'react';
import { TimeAgoCell } from '../data-grid';
import DriveFolders from './drive-folders';
import { DriveStatusType, IDriveFolder, IDriveItem } from './types';

export interface IDriveSource extends StackProps {
  /** The drive's name, such as OneDrive */
  label: string;
  status: DriveStatusType;
  /** Said before the connection, such as what the drive lets the app read */
  notice?: string;
  /** The account it is connected to */
  account?: string;
  /** The folder it reads; once connected, it asks for one that is not set */
  folder?: IDriveFolder;
  lastSync?: Date;
  /** How many files the last sync found that it did not know */
  newFiles?: number;
  /** Why the connection or the last sync failed */
  error?: string;
  /** Gives what a folder holds, or the top of the drive without one */
  loadItems: (folderId?: string) => Promise<IDriveItem[]>;
  onConnect: () => void;
  /** Also called to give up a sign-in that is not over */
  onDisconnect: () => void;
  onFolderChange: (folder: IDriveFolder) => void;
  onSync: () => void;
}

// A folder of a drive that a person connects: they sign in, choose the folder,
// and see how its sync goes. The app holds the connection.
const DriveSource: FC<IDriveSource> = (props) => {
  const {
    label,
    status,
    notice,
    account,
    folder,
    lastSync,
    newFiles,
    error,
    loadItems,
    onConnect,
    onDisconnect,
    onFolderChange,
    onSync,
    ...rest
  } = props;
  const [isChanging, setIsChanging] = useState(false);

  const handleChoose = (chosen: IDriveFolder) => {
    setIsChanging(false);
    onFolderChange(chosen);
  };

  const isConnecting = status === 'connecting';
  const isSyncing = status === 'syncing';
  const rows = folder && [
    { label: 'Account', value: account },
    { label: 'Folder', value: folder.path },
    {
      label: 'Last sync',
      value: isSyncing
        ? 'Syncing…'
        : lastSync && <TimeAgoCell date={lastSync} ff="text" />
    },
    { label: 'New files', value: newFiles }
  ];

  return (
    <Stack gap="md" {...rest}>
      {status === 'disconnected' || isConnecting ? (
        <>
          <Text size="sm">
            {isConnecting
              ? `Sign in to ${label} in the window that opened`
              : notice}
          </Text>
          <Group gap="xs">
            <Button size="xs" loading={isConnecting} onClick={onConnect}>
              Connect
            </Button>
            {isConnecting && (
              <Button size="xs" variant="subtle" onClick={onDisconnect}>
                Cancel
              </Button>
            )}
          </Group>
        </>
      ) : !rows || isChanging ? (
        <DriveFolders
          loadItems={loadItems}
          onChoose={handleChoose}
          onCancel={folder ? () => setIsChanging(false) : undefined}
        />
      ) : (
        <>
          <Stack gap="xs">
            {rows
              .filter(({ value }) => value !== undefined)
              .map((row) => (
                <Group key={row.label} justify="space-between" wrap="nowrap">
                  <Text size="sm" c="dimmed" flex="none">
                    {row.label}
                  </Text>
                  <Text component="div" size="sm" truncate>
                    {row.value}
                  </Text>
                </Group>
              ))}
          </Stack>
          <Group gap="xs">
            <Button
              size="xs"
              leftSection={<IconRefresh size={16} />}
              loading={isSyncing}
              onClick={onSync}>
              Sync now
            </Button>
            <Button
              size="xs"
              variant="subtle"
              onClick={() => setIsChanging(true)}>
              Change folder
            </Button>
            <Button
              size="xs"
              variant="subtle"
              mod={{ color: 'alert' }}
              onClick={onDisconnect}>
              Disconnect
            </Button>
          </Group>
        </>
      )}
      {error && (
        <Text role="alert" size="sm" c="red">
          {error}
        </Text>
      )}
    </Stack>
  );
};

export default DriveSource;
