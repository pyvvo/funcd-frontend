import {
  Anchor,
  Breadcrumbs,
  Button,
  Checkbox,
  Group,
  NavLink,
  Pill,
  Stack,
  Text
} from '@mantine/core';
import {
  IconChevronRight,
  IconFile,
  IconFileTypeCsv,
  IconFileTypePdf,
  IconFolder
} from '@tabler/icons-react';
import { FC, useEffect, useRef, useState } from 'react';
import SourceList from '../source-picker/source-list';
import styles from './drive-source.module.css';
import { IDriveFolder, IDriveItem } from './types';

interface IDriveFolders {
  /** The folders that are read already, with those inside them */
  folders: IDriveFolder[];
  /** The extensions of the files that are read; the others show dimmed */
  formats?: string[];
  loadItems: (folderId?: string) => Promise<IDriveItem[]>;
  onChoose: (folders: IDriveFolder[]) => void;
  onCancel?: () => void;
}

const countText = (count: number, name: string) =>
  count > 0 ? [`${count} ${name}${count === 1 ? '' : 's'}`] : [];

const extensionOf = (name: string) => name.split('.').pop()?.toLowerCase();

const fileIcons: Record<string, typeof IconFile> = {
  csv: IconFileTypeCsv,
  pdf: IconFileTypePdf
};

// one of the folders, or a folder inside one of them
const isWithin = (path: string, folders: IDriveFolder[]) =>
  folders.some((folder) => `${path}/`.startsWith(`${folder.path}/`));

// A drive's folders, opened one inside another, with their files. The ones to
// read are ticked, in one folder or in several, or the open one is taken.
const DriveFolders: FC<IDriveFolders> = (props) => {
  const { folders: known, formats, loadItems, onChoose, onCancel } = props;
  const [path, setPath] = useState<IDriveItem[]>([]);
  const [chosen, setChosen] = useState<IDriveFolder[]>([]);
  const [items, setItems] = useState<IDriveItem[]>();
  // what went wrong, or an empty text when nothing says it
  const [failure, setFailure] = useState<string>();
  const listRef = useRef<HTMLDivElement>(null);
  const current = path.at(-1);
  const currentPath = path.map(({ name }) => name).join('/');

  useEffect(() => {
    let isCurrent = true;
    setItems(undefined);
    setFailure(undefined);
    loadItems(path.at(-1)?.id).then(
      (loaded) => isCurrent && setItems(loaded),
      (error: unknown) =>
        isCurrent && setFailure(error instanceof Error ? error.message : '')
    );
    // an answer that comes once another folder is open is left
    return () => {
      isCurrent = false;
    };
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  const handleOpen = (opened: IDriveItem[]) => {
    setPath(opened);
    // the button that opened it goes away, and the focus with it
    listRef.current?.focus();
  };

  // a folder takes the place of those inside it
  const handleTick = (folder: IDriveFolder, isTicked: boolean) =>
    setChosen(
      isTicked
        ? [...chosen.filter((one) => !isWithin(one.path, [folder])), folder]
        : chosen.filter(({ id }) => id !== folder.id)
    );

  const folders = items?.filter((item) => item.isFolder) ?? [];
  const files = items?.filter((item) => !item.isFolder) ?? [];
  const counts = items && [
    ...countText(folders.length, 'folder'),
    ...countText(files.length, 'file')
  ];
  const isKnown = isWithin(currentPath, known);

  return (
    <Stack gap="xs">
      <Group justify="space-between" gap="xs">
        <Breadcrumbs separatorMargin={6} className={styles.path}>
          {['My files', ...path.map(({ name }) => name)].map((name, depth) =>
            depth === path.length ? (
              <Text key={depth} size="sm" fw={600}>
                {name}
              </Text>
            ) : (
              <Anchor
                key={depth}
                component="button"
                type="button"
                size="sm"
                onClick={() => handleOpen(path.slice(0, depth))}>
                {name}
              </Anchor>
            )
          )}
        </Breadcrumbs>
        {counts && (
          <Text size="xs" c="dimmed">
            {counts.join(', ') || 'Empty folder'}
          </Text>
        )}
      </Group>
      <SourceList
        ref={listRef}
        isLoading={!items}
        failure={failure}
        failureTitle="Could not open the folder"
        onRetry={() => setPath([...path])}>
        {folders.map((folder) => {
          const { id, name } = folder;
          const folderPath = [...path, folder].map((one) => one.name).join('/');
          const isTicked = chosen.some((one) => one.id === id);
          const isRead =
            !isTicked && isWithin(folderPath, [...known, ...chosen]);
          return (
            <Group key={id} gap={0} wrap="nowrap" pl="sm">
              <Checkbox
                aria-label={`Choose ${name}`}
                checked={isTicked || isRead}
                disabled={isRead}
                onChange={({ currentTarget }) =>
                  handleTick({ id, path: folderPath }, currentTarget.checked)
                }
              />
              <NavLink
                component="button"
                label={name}
                leftSection={<IconFolder size={18} stroke={1.5} />}
                rightSection={<IconChevronRight size={16} stroke={1.5} />}
                onClick={() => handleOpen([...path, folder])}
              />
            </Group>
          );
        })}
        {files.map(({ id, name }) => {
          const extension = extensionOf(name) ?? '';
          const FileIcon = fileIcons[extension] ?? IconFile;
          const isTaken = !formats || formats.includes(extension);
          return (
            <Group
              key={id}
              gap="sm"
              wrap="nowrap"
              className={styles.file}
              mod={{ left: !isTaken }}>
              <FileIcon size={18} stroke={1.5} className={styles.icon} />
              <Text size="sm" truncate>
                {name}
              </Text>
            </Group>
          );
        })}
        {items?.length === 0 && (
          <Text size="sm" c="dimmed" p="sm">
            Nothing inside
          </Text>
        )}
      </SourceList>
      {chosen.length > 0 && (
        <Pill.Group>
          {chosen.map((folder) => (
            <Pill
              key={folder.id}
              withRemoveButton
              removeButtonProps={{ 'aria-label': `Untick ${folder.path}` }}
              onRemove={() => handleTick(folder, false)}>
              {folder.path}
            </Pill>
          ))}
        </Pill.Group>
      )}
      <Group gap="xs" mih={30}>
        {chosen.length > 0 ? (
          <Button size="xs" onClick={() => onChoose(chosen)}>
            {chosen.length === 1
              ? 'Use 1 folder'
              : `Use ${chosen.length} folders`}
          </Button>
        ) : current ? (
          <Button
            size="xs"
            disabled={isKnown}
            onClick={() => onChoose([{ id: current.id, path: currentPath }])}>
            {isKnown ? 'Already read' : 'Use this folder'}
          </Button>
        ) : (
          <Text size="xs" c="dimmed">
            Tick the folders to read, or open one
          </Text>
        )}
        {onCancel && (
          <Button size="xs" variant="subtle" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </Group>
    </Stack>
  );
};

export default DriveFolders;
