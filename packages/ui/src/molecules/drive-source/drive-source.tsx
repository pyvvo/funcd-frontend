import {
  ActionIcon,
  Button,
  Group,
  Stack,
  StackProps,
  Text
} from '@mantine/core';
import {
  IconFolder,
  IconFolderPlus,
  IconRefresh,
  IconX
} from '@tabler/icons-react';
import { FC, useState } from 'react';
import { TimeAgoCell } from '../data-grid';
import DriveFolders from './drive-folders';
import styles from './drive-source.module.css';
import { DriveStatusType, IDriveFolder, IDriveItem } from './types';

export interface IDriveSource extends StackProps {
  /** The drive's name, such as OneDrive */
  label: string;
  status: DriveStatusType;
  /** Said before the connection, such as what the drive lets the app read */
  notice?: string;
  /** The account it is connected to */
  account?: string;
  /** The folders it reads; once connected, it asks for one when it has none */
  folders?: IDriveFolder[];
  /** The extensions of the files that it reads, such as `csv`: the choice of
   * folders shows the others dimmed */
  formats?: string[];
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
  /** Called with one folder or several, chosen together */
  onFoldersAdd: (folders: IDriveFolder[]) => void;
  /** Called to read a folder no more; what came from it stays */
  onFolderRemove: (folder: IDriveFolder) => void;
  onSync: () => void;
}

// The folders of a drive that a person connects: they sign in, choose the
// folders, and see how their sync goes. The app holds the connection.
const DriveSource: FC<IDriveSource> = (props) => {
  const {
    label,
    status,
    notice,
    account,
    folders = [],
    formats,
    lastSync,
    newFiles,
    error,
    loadItems,
    onConnect,
    onDisconnect,
    onFoldersAdd,
    onFolderRemove,
    onSync,
    ...rest
  } = props;
  const [isAdding, setIsAdding] = useState(false);

  const handleChoose = (chosen: IDriveFolder[]) => {
    setIsAdding(false);
    onFoldersAdd(chosen);
  };

  const isConnecting = status === 'connecting';
  const isSyncing = status === 'syncing';
  const rows = [
    { label: 'Account', value: account },
    {
      label: 'Last sync',
      value: isSyncing
        ? 'Syncing…'
        : lastSync && <TimeAgoCell date={lastSync} ff="text" />
    },
    { label: 'New files', value: newFiles }
  ].filter(({ value }) => value !== undefined);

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
      ) : folders.length === 0 || isAdding ? (
        <DriveFolders
          folders={folders}
          formats={formats}
          loadItems={loadItems}
          onChoose={handleChoose}
          onCancel={folders.length > 0 ? () => setIsAdding(false) : undefined}
        />
      ) : (
        <>
          <Stack gap="xs">
            {folders.map((folder) => (
              <Group key={folder.id} gap="xs" wrap="nowrap">
                <IconFolder size={18} stroke={1.5} className={styles.icon} />
                <Stack gap={0} flex={1} miw={0}>
                  <Text size="sm" className={styles.folder}>
                    {folder.path}
                  </Text>
                  {folder.error && (
                    <Text size="xs" c="red">
                      {folder.error}
                    </Text>
                  )}
                </Stack>
                <ActionIcon
                  size="sm"
                  variant="subtle"
                  aria-label={`Remove ${folder.path}`}
                  onClick={() => onFolderRemove(folder)}>
                  <IconX size={16} stroke={1.5} />
                </ActionIcon>
              </Group>
            ))}
            <Text size="xs" c="dimmed">
              Read with the folders inside. The files received from a folder
              that you remove stay.
            </Text>
            {rows.map((row) => (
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
              leftSection={<IconFolderPlus size={16} />}
              onClick={() => setIsAdding(true)}>
              Add folders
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
