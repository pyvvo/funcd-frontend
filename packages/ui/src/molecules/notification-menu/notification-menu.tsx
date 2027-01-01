import { LevelIcon, LevelType } from '@/atoms';
import {
  ActionIcon,
  Box,
  Group,
  Indicator,
  Popover,
  ScrollArea,
  Text,
  useMantineTheme
} from '@mantine/core';
import { useDisclosure, useMediaQuery } from '@mantine/hooks';
import { IconBell } from '@tabler/icons-react';
import { FC, ReactNode, useState } from 'react';
import { Link } from 'react-router-dom';
import BottomDrawer from '../avatar-menu/bottom-drawer';
import styles from './notification-menu.module.css';

export interface INotification {
  key: string;
  title: string;
  /** What it says, under its title */
  text?: string;
  /** How serious it is, `info` by default */
  level?: LevelType;
  /** The route of the app that it opens */
  to?: string;
  /** It came since the last time that the menu was opened */
  isNew?: boolean;
}

export interface INotificationMenu {
  notifications: INotification[];
  /** Above them, and the button's name: `Notifications` by default */
  title?: string;
  /** Shown when there is none */
  emptyText?: string;
  /** Under them, such as how else the app may tell them */
  footer?: ReactNode;
  /** The menu opens: what it shows is no longer new */
  onOpen?: () => void;
}

interface INotificationRow {
  notification: INotification;
  isNew: boolean;
  onClick: () => void;
}

const NotificationRow: FC<INotificationRow> = (props) => {
  const { notification, isNew, onClick } = props;
  const { title, text, level = 'info', to } = notification;
  const content = (
    <Group gap="sm" wrap="nowrap" align="flex-start">
      <LevelIcon level={level} />
      <Box flex={1} miw={0}>
        <Text size="sm" fw={600} lh={1.3}>
          {title}
        </Text>
        {text && (
          <Text size="xs" c="dimmed">
            {text}
          </Text>
        )}
      </Box>
      {isNew && <Box className={styles.new} role="img" aria-label="New" />}
    </Group>
  );

  return to ? (
    <Link className={styles.row} to={to} onClick={onClick}>
      {content}
    </Link>
  ) : (
    <div className={styles.row}>{content}</div>
  );
};

/**
 * What the app has to tell, behind a bell that counts what is new: a menu below
 * it on a wide screen, and a drawer from the bottom on a phone.
 */
const NotificationMenu: FC<INotificationMenu> = (props) => {
  const {
    notifications,
    title = 'Notifications',
    emptyText = 'Nothing to tell',
    footer,
    onOpen
  } = props;
  const theme = useMantineTheme();
  const isLaptop = useMediaQuery(`(min-width: ${theme.breakpoints.sm})`);
  const [opened, { open, close }] = useDisclosure(false);
  // what was new when it opened stays marked while it is read
  const [read, setRead] = useState<string[]>([]);

  const fresh = notifications.filter(({ isNew }) => isNew);
  const isSerious = fresh.some(({ level }) => level === 'danger');
  const handleOpen = () => {
    setRead(fresh.map(({ key }) => key));
    open();
    onOpen?.();
  };

  const bell = (
    <Indicator
      inline
      label={fresh.length}
      size={18}
      offset={6}
      color={isSerious ? 'red' : undefined}
      disabled={fresh.length === 0}>
      <ActionIcon
        variant="subtle"
        color="gray"
        size="lg"
        radius="xl"
        aria-label={fresh.length ? `${title}, ${fresh.length} new` : title}
        onClick={opened ? close : handleOpen}>
        <IconBell size={20} stroke={1.5} />
      </ActionIcon>
    </Indicator>
  );
  const rows =
    notifications.length > 0 ? (
      notifications.map((notification) => (
        <NotificationRow
          key={notification.key}
          notification={notification}
          isNew={!!notification.isNew || read.includes(notification.key)}
          onClick={close}
        />
      ))
    ) : (
      <Text size="sm" c="dimmed" p="sm">
        {emptyText}
      </Text>
    );
  const foot = footer && <Box className={styles.footer}>{footer}</Box>;

  if (isLaptop) {
    return (
      <Popover
        opened={opened}
        onDismiss={close}
        position="bottom-end"
        width={340}
        shadow="md"
        trapFocus
        returnFocus>
        <Popover.Target>{bell}</Popover.Target>
        <Popover.Dropdown p="xs" aria-label={title}>
          <Text size="sm" fw={700} px={10} py={6}>
            {title}
          </Text>
          <ScrollArea.Autosize mah={420} type="scroll">
            {rows}
          </ScrollArea.Autosize>
          {foot}
        </Popover.Dropdown>
      </Popover>
    );
  }

  return (
    <>
      {bell}
      <BottomDrawer opened={opened} onClose={close} title={title}>
        {rows}
        {foot}
      </BottomDrawer>
    </>
  );
};

export default NotificationMenu;
