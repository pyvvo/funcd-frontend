import { Box, Text } from '@mantine/core';
import { IconFileText } from '@tabler/icons-react';
import { FC, memo } from 'react';
import { StatusCell, TitleCell } from '../data-grid';
import styles from './source-picker.module.css';
import { ISourcePickerFile } from './types';

// A file by its name, over the folder it came from, with its state. A folder
// may hold thousands of them, and only the one that changes is drawn again.
const PickerFile: FC<ISourcePickerFile> = memo((props) => {
  const { path, status, color, detail } = props;
  const at = path.lastIndexOf('/');

  return (
    <Box component="li" className={styles.file}>
      <TitleCell
        title={path.slice(at + 1)}
        subtitle={at > 0 ? path.slice(0, at) : undefined}
        leftIcon={<IconFileText size={20} />}
      />
      <StatusCell label={status} color={color} />
      {detail && (
        <Text
          size="xs"
          c="dimmed"
          lineClamp={2}
          title={detail}
          className={styles.fileDetail}>
          {detail}
        </Text>
      )}
    </Box>
  );
});

PickerFile.displayName = 'PickerFile';

export default PickerFile;
