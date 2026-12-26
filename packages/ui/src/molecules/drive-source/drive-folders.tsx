import {
  Anchor,
  Breadcrumbs,
  Button,
  Group,
  NavLink,
  Stack,
  Text
} from '@mantine/core';
import { IconChevronRight, IconFolder } from '@tabler/icons-react';
import { FC, useEffect, useRef, useState } from 'react';
import SourceList from '../source-picker/source-list';
import styles from './drive-source.module.css';
import { IDriveFolder, IDriveItem } from './types';

interface IDriveFolders {
  loadItems: (folderId?: string) => Promise<IDriveItem[]>;
  onChoose: (folder: IDriveFolder) => void;
  onCancel?: () => void;
}

const countText = (count: number, name: string) =>
  count > 0 ? [`${count} ${name}${count === 1 ? '' : 's'}`] : [];

// A drive's folders, opened one inside another down to the one to choose. Its
// files are only counted.
const DriveFolders: FC<IDriveFolders> = (props) => {
  const { loadItems, onChoose, onCancel } = props;
  const [path, setPath] = useState<IDriveItem[]>([]);
  const [items, setItems] = useState<IDriveItem[]>();
  // what went wrong, or an empty text when nothing says it
  const [failure, setFailure] = useState<string>();
  const listRef = useRef<HTMLDivElement>(null);
  const current = path.at(-1);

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

  const folders = items?.filter((item) => item.isFolder) ?? [];
  const counts = items && [
    ...countText(folders.length, 'folder'),
    ...countText(items.length - folders.length, 'file')
  ];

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
        {folders.map((folder) => (
          <NavLink
            key={folder.id}
            component="button"
            label={folder.name}
            leftSection={<IconFolder size={18} stroke={1.5} />}
            rightSection={<IconChevronRight size={16} stroke={1.5} />}
            onClick={() => handleOpen([...path, folder])}
          />
        ))}
        {folders.length === 0 && (
          <Text size="sm" c="dimmed" p="sm">
            No folder inside
          </Text>
        )}
      </SourceList>
      <Group gap="xs" mih={30}>
        {current ? (
          <Button
            size="xs"
            onClick={() =>
              onChoose({
                id: current.id,
                path: path.map(({ name }) => name).join('/')
              })
            }>
            Use this folder
          </Button>
        ) : (
          <Text size="xs" c="dimmed">
            Open a folder to use it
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
