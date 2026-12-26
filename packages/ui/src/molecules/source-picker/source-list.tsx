import {
  Box,
  Button,
  Center,
  Loader,
  ScrollArea,
  Stack,
  Text
} from '@mantine/core';
import { FC, ReactNode, Ref } from 'react';
import styles from './source-picker.module.css';

interface ISourceList {
  isLoading: boolean;
  /** Why it did not load, or an empty text when nothing says it */
  failure?: string;
  failureTitle: string;
  onRetry: () => void;
  children: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

// What a source has to choose from, in a box that scrolls: its folders, the
// banks. It says when it still loads, and why it could not.
const SourceList: FC<ISourceList> = (props) => {
  const { isLoading, failure, failureTitle, onRetry, children, ref } = props;

  return (
    <Box ref={ref} tabIndex={-1} className={styles.list}>
      {failure !== undefined ? (
        <Stack align="center" justify="center" gap="xs" mih={120} p="sm">
          <Text size="sm" c="red">
            {failureTitle}
          </Text>
          {failure && (
            <Text size="xs" c="dimmed" ta="center">
              {failure}
            </Text>
          )}
          <Button size="xs" variant="subtle" onClick={onRetry}>
            Try again
          </Button>
        </Stack>
      ) : isLoading ? (
        <Center mih={120}>
          <Loader size="sm" />
        </Center>
      ) : (
        <ScrollArea.Autosize mah={360} type="auto" offsetScrollbars="present">
          {children}
        </ScrollArea.Autosize>
      )}
    </Box>
  );
};

export default SourceList;
