import {
  DriveSource,
  DriveStatusType,
  IDriveFolder,
  IDriveSource,
  ISourcePickerFile,
  ISourcePickerSource
} from '@/molecules';
import { IconBrandOnedrive } from '@tabler/icons-react';
import { useRef, useState } from 'react';
import { IStoryDrive } from './types';

const states = {
  disconnected: { status: 'Not connected' },
  connecting: { status: 'Connecting', color: 'blue' },
  connected: { status: 'Connected', color: 'green' },
  syncing: { status: 'Syncing', color: 'blue' }
} satisfies Record<DriveStatusType, Partial<ISourcePickerSource>>;

const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

const label = 'OneDrive';

interface IUseDrive {
  drive: IStoryDrive;
  notice: string;
  formats?: string[];
  onFile?: (file: ISourcePickerFile) => void;
}

// An app's side of a drive: it holds the connection and the chosen folders, and
// each sync downloads the files that no sync before it could.
export const useDrive = (params: IUseDrive) => {
  const { drive, notice, formats = [], onFile } = params;
  const [status, setStatus] = useState<DriveStatusType>('disconnected');
  const [account, setAccount] = useState<string>();
  const [folders, setFolders] = useState<IDriveFolder[]>([]);
  const [lastSync, setLastSync] = useState<Date>();
  const [newFiles, setNewFiles] = useState<number>();
  const [error, setError] = useState<string>();
  const known = useRef(new Set<string>());
  // what still runs once the drive is disconnected changes nothing
  const turn = useRef(0);

  const handleConnect = async () => {
    turn.current += 1;
    const mine = turn.current;
    setError(undefined);
    setStatus('connecting');
    try {
      const connected = await drive.connect();
      if (mine !== turn.current) return;
      setAccount(connected);
      setStatus('connected');
    } catch (reason) {
      if (mine !== turn.current) return;
      setError(messageOf(reason));
      setStatus('disconnected');
    }
  };

  const handleDisconnect = () => {
    turn.current += 1;
    drive.disconnect();
    known.current.clear();
    setError(undefined);
    setAccount(undefined);
    setFolders([]);
    setLastSync(undefined);
    setNewFiles(undefined);
    setStatus('disconnected');
  };

  const sync = async (chosen: IDriveFolder[]) => {
    turn.current += 1;
    const mine = turn.current;
    setError(undefined);
    setStatus('syncing');
    try {
      const found = await Promise.all(
        chosen.map(async ({ id, path: folderPath }) =>
          (await drive.loadFiles(id)).map((file) => ({
            ...file,
            path: `${label}/${folderPath}/${file.path}`
          }))
        )
      );
      const unknown = found
        .flat()
        .filter(({ path }) => !known.current.has(path));
      const isTaken = (path: string) =>
        formats.length === 0 ||
        formats.some((format) => path.toLowerCase().endsWith(`.${format}`));
      for (const { path } of unknown) {
        onFile?.({
          path,
          status: isTaken(path) ? 'Waiting' : 'Format not taken',
          color: 'gray'
        });
      }
      for (const { path, download } of unknown) {
        if (mine !== turn.current) return;
        if (!isTaken(path)) {
          known.current.add(path);
          continue;
        }
        onFile?.({ path, status: 'Downloading', color: 'blue' });
        try {
          const { size } = await download();
          known.current.add(path);
          onFile?.({
            path,
            status: 'Downloaded',
            color: 'green',
            detail: `${size.toLocaleString('en')} bytes`
          });
        } catch (reason) {
          onFile?.({
            path,
            status: 'Failed',
            color: 'red',
            detail: messageOf(reason)
          });
        }
      }
      if (mine !== turn.current) return;
      setNewFiles(unknown.length);
      setLastSync(new Date());
    } catch (reason) {
      if (mine !== turn.current) return;
      setError(messageOf(reason));
    }
    setStatus('connected');
  };

  const props: IDriveSource = {
    label,
    notice,
    status,
    account,
    folders,
    formats: formats.length > 0 ? formats : undefined,
    lastSync,
    newFiles,
    error,
    loadItems: drive.loadItems,
    onConnect: () => void handleConnect(),
    onDisconnect: handleDisconnect,
    onFoldersAdd: (added) => {
      const chosen = [...folders, ...added];
      setFolders(chosen);
      void sync(chosen);
    },
    onFolderRemove: ({ id }) =>
      setFolders(folders.filter((folder) => folder.id !== id)),
    onSync: () => void sync(folders)
  };

  const source: ISourcePickerSource = {
    key: 'drive',
    label,
    icon: IconBrandOnedrive,
    ...states[status],
    content: <DriveSource {...props} />
  };

  return { props, source };
};
