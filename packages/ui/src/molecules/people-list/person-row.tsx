import { Avatar, Box, Text } from '@mantine/core';
import { FC, ReactNode } from 'react';
import styles from './people-list.module.css';

interface IPersonRow {
  /** Their picture, their initials, or an icon in their place */
  avatar: ReactNode;
  title: string;
  /** Said after the title, such as "you" */
  mark?: string;
  detail?: ReactNode;
  role?: string;
  /** What can be done with them */
  children?: ReactNode;
}

// A person on one line: who they are, their role, and what can be done.
const PersonRow: FC<IPersonRow> = (props) => {
  const { avatar, title, mark, detail, role, children } = props;

  return (
    <Box component="li" className={styles.row}>
      {avatar}
      <Box flex={1} miw={0}>
        <Text size="sm" fw={600} lh={1.3} truncate>
          {title}
          {mark && (
            <Text span size="xs" c="dimmed" fw={400}>
              {` ${mark}`}
            </Text>
          )}
        </Text>
        {detail && (
          <Text component="div" size="xs" c="dimmed" lh={1.3} truncate>
            {detail}
          </Text>
        )}
      </Box>
      {role && (
        <Text size="sm" c="dimmed" flex="none">
          {role}
        </Text>
      )}
      {children}
    </Box>
  );
};

interface IPersonAvatar {
  name?: string;
  imageSrc?: string;
  /** For someone who has no access: not yet, or no more */
  isAway?: boolean;
  /** An icon, for someone whose name is not known */
  children?: ReactNode;
}

export const PersonAvatar: FC<IPersonAvatar> = (props) => {
  const { name, imageSrc, isAway, children } = props;

  return (
    <Avatar
      size={36}
      radius="xl"
      src={imageSrc}
      name={name}
      color={isAway ? undefined : 'primary'}
      className={isAway ? styles.away : undefined}
      // who it is comes beside it
      alt="">
      {children}
    </Avatar>
  );
};

export default PersonRow;
