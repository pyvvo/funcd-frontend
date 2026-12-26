import {
  Box,
  Group,
  Paper,
  PaperProps,
  ScrollArea,
  Stack,
  Text
} from '@mantine/core';
import { useFileDialog, useMediaQuery } from '@mantine/hooks';
import { IconFiles, IconFolder } from '@tabler/icons-react';
import { DragEvent, FC, useState } from 'react';
import PickerFile from './picker-file';
import PickerHeader from './picker-header';
import PickerTile from './picker-tile';
import styles from './source-picker.module.css';
import {
  checkedFiles,
  chosenFiles,
  droppedFiles,
  invitationText,
  limitsText
} from './source-picker.util';
import { IPickedFile, ISourcePickerFile, ISourcePickerSource } from './types';

export interface ISourcePicker extends PaperProps {
  /** The extensions it takes, such as `csv`; any file by default */
  formats?: string[];
  /** The largest file it takes, in bytes */
  maxSize?: number;
  /** Takes folders too, for the files they hold */
  withFolders?: boolean;
  /** The sources other than this computer */
  sources?: ISourcePickerSource[];
  /** The files given so far, shown in place of the sources */
  files?: ISourcePickerFile[];
  /** Takes no file for now, for example while the app sends the last ones */
  disabled?: boolean;
  /** Gets the files of this computer; without it the picker only has `sources` */
  onPick?: (files: IPickedFile[]) => void;
}

const hasFiles = (event: DragEvent) =>
  event.dataTransfer.types.includes('Files');

// Where data comes from: files and folders dropped or picked on this computer,
// and the other sources, each opening its own view in the same panel. Once the
// app has files, the panel lists them with their state.
const SourcePicker: FC<ISourcePicker> = (props) => {
  const {
    formats = [],
    maxSize,
    withFolders = false,
    sources = [],
    files = [],
    disabled = false,
    onPick,
    ...rest
  } = props;
  const [sourceKey, setSourceKey] = useState<string>();
  const [isOpen, setIsOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isOver, setIsOver] = useState(false);
  const [message, setMessage] = useState<string>();
  const isTouch = useMediaQuery('(pointer: coarse)');

  const handleFiles = (found: IPickedFile[]) => {
    const picked = checkedFiles(found, formats, maxSize);
    setMessage(picked.length > 0 ? undefined : 'No file to add');
    if (picked.length === 0) return;
    setIsAdding(false);
    onPick?.(picked);
  };

  const filesDialog = useFileDialog({
    accept: formats.map((format) => `.${format}`).join(','),
    onChange: (list) => list && handleFiles(chosenFiles(list))
  });
  const folderDialog = useFileDialog({
    directory: true,
    onChange: (list) => list && handleFiles(chosenFiles(list))
  });

  // with nothing else to pick, the source is open from the start
  const only = !onPick && sources.length === 1 ? sources[0] : undefined;
  const opened =
    only ?? (isOpen ? sources.find((one) => one.key === sourceKey) : undefined);
  const isSource = opened?.content !== undefined;
  const isList = !isSource && files.length > 0 && !isAdding;
  const canDrop = !!onPick && !disabled && !isSource;

  const handleOpen = (source: ISourcePickerSource) => {
    source.onClick?.();
    if (source.content === undefined) return;
    setMessage(undefined);
    setSourceKey(source.key);
    setIsOpen(true);
  };

  const handleDragOver = (event: DragEvent) => {
    if (!hasFiles(event)) return;
    // or the browser would open the dropped file in place of the page
    event.preventDefault();
    event.dataTransfer.dropEffect = canDrop ? 'copy' : 'none';
    setIsOver(canDrop);
  };

  const handleDragLeave = (event: DragEvent) => {
    // still over the panel, on another of its elements
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
      return;
    }
    setIsOver(false);
  };

  const handleDrop = async (event: DragEvent) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    setIsOver(false);
    if (!canDrop) return;
    const found = await droppedFiles(
      event.dataTransfer.items,
      withFolders
    ).catch(() => undefined);
    if (found) handleFiles(found);
    else setMessage('Could not read the files');
  };

  const invitation = onPick
    ? invitationText(!!isTouch, withFolders, sources.length > 0)
    : 'Pick a source';
  const limits = onPick ? limitsText(formats, maxSize) : '';

  return (
    <Paper
      className={styles.root}
      mod={{ choice: !isSource && !isList, over: isOver }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={(event) => void handleDrop(event)}
      {...rest}>
      {isSource ? (
        <Stack gap="md">
          <PickerHeader
            title={opened.label}
            icon={opened.icon}
            onBack={only ? undefined : () => setIsOpen(false)}
          />
          {opened.content}
        </Stack>
      ) : isList ? (
        <Stack gap="sm">
          <PickerHeader
            title={`${files.length} ${files.length === 1 ? 'file' : 'files'}`}
            onAdd={() => setIsAdding(true)}
          />
          <ScrollArea.Autosize mah={360} type="auto" offsetScrollbars="present">
            <Box component="ul" className={styles.files}>
              {files.map((file) => (
                <PickerFile key={file.path} {...file} />
              ))}
            </Box>
          </ScrollArea.Autosize>
        </Stack>
      ) : (
        <Stack align="center" gap="lg">
          {files.length > 0 && (
            <PickerHeader title="Add files" onBack={() => setIsAdding(false)} />
          )}
          <Text ta="center">{invitation}</Text>
          <Group justify="center" align="flex-start" gap="md">
            {onPick && (
              <PickerTile
                label="Files"
                icon={IconFiles}
                disabled={disabled}
                onClick={filesDialog.open}
              />
            )}
            {onPick && withFolders && (
              <PickerTile
                label="Folder"
                icon={IconFolder}
                disabled={disabled}
                onClick={folderDialog.open}
              />
            )}
            {sources.map((source) => (
              <PickerTile
                key={source.key}
                label={source.label}
                icon={source.icon}
                status={source.status}
                color={source.color}
                // back from its view
                autoFocus={source.key === sourceKey}
                onClick={() => handleOpen(source)}
              />
            ))}
          </Group>
          {limits && (
            <Text size="xs" c="dimmed">
              {limits}
            </Text>
          )}
        </Stack>
      )}
      {message && (
        <Text role="alert" size="sm" c="red" ta="center" mt="sm">
          {message}
        </Text>
      )}
    </Paper>
  );
};

export default SourcePicker;
