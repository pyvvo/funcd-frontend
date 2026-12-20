import {
  Avatar,
  Divider,
  Drawer,
  MantineColor,
  Menu,
  NavLink,
  UnstyledButton,
  UnstyledButtonProps,
  useComputedColorScheme,
  useMantineColorScheme,
  useMantineTheme
} from '@mantine/core';
import { useDisclosure, useMediaQuery } from '@mantine/hooks';
import { IconMoonStars, IconSun, TablerIcon } from '@tabler/icons-react';
import { FC } from 'react';
import { Link } from 'react-router-dom';
import styles from './avatar-menu.module.css';

export interface IAvatarMenuItem {
  label: string;
  icon?: TablerIcon;
  color?: MantineColor;
  // a route of the app
  to?: string;
  // an address outside the app's routes, such as its sign-out
  href?: string;
  onClick?: () => void;
}

export interface IAvatarMenu extends UnstyledButtonProps {
  imageSrc?: string;
  // the app's entries, after the light/dark switch
  items?: IAvatarMenuItem[];
}

// An entry is a link to a route of the app, a link to an address outside it,
// or a button.
const linkProps = (item: IAvatarMenuItem): any => {
  if (item.to) {
    return { component: Link, to: item.to };
  }
  if (item.href) {
    return { component: 'a', href: item.href };
  }
  return { component: 'button' };
};

// The avatar opens a menu below it on a wide screen, and a drawer from the
// bottom on a phone.
const AvatarMenu: FC<IAvatarMenu> = (props) => {
  const { imageSrc, items = [], ...rest } = props;
  const theme = useMantineTheme();
  const isLaptop = useMediaQuery(`(min-width: ${theme.breakpoints.sm})`);
  const [opened, { open, close }] = useDisclosure(false);
  const { setColorScheme } = useMantineColorScheme();
  // the theme on screen, also when the app follows the system's
  const computedColorScheme = useComputedColorScheme('light', {
    getInitialValueInEffect: true
  });

  const isDark = computedColorScheme === 'dark';
  const ThemeModeIcon = isDark ? IconSun : IconMoonStars;
  const themeModeLabel = isDark ? 'Light mode' : 'Dark mode';
  const handleThemeMode = () => setColorScheme(isDark ? 'light' : 'dark');
  const avatar = (
    <Avatar
      radius="xl"
      src={imageSrc}
      style={(mantineTheme) => ({
        color: mantineTheme.primaryColor
      })}
    />
  );

  if (isLaptop) {
    return (
      <Menu position="bottom-end" width={200} shadow="md">
        <Menu.Target>
          <UnstyledButton
            aria-label="Open the user menu"
            mx="xs"
            className={styles.root}
            {...rest}>
            {avatar}
          </UnstyledButton>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Item
            leftSection={<ThemeModeIcon size={18} />}
            closeMenuOnClick={false}
            onClick={handleThemeMode}>
            {themeModeLabel}
          </Menu.Item>
          {items.length > 0 && <Menu.Divider />}
          {items.map((item) => (
            <Menu.Item
              key={item.label}
              color={item.color}
              leftSection={item.icon && <item.icon size={18} />}
              onClick={item.onClick}
              {...linkProps(item)}>
              {item.label}
            </Menu.Item>
          ))}
        </Menu.Dropdown>
      </Menu>
    );
  }

  return (
    <>
      <UnstyledButton
        aria-label="Open the user menu"
        mx="xs"
        className={styles.root}
        onClick={open}
        {...rest}>
        {avatar}
      </UnstyledButton>
      <Drawer
        opened={opened}
        onClose={close}
        position="bottom"
        closeButtonProps={{ 'aria-label': 'Close the menu' }}
        // above the bottom bar, whose z-index is 200
        zIndex={300}
        classNames={{ inner: styles.drawerInner, content: styles.drawer }}>
        <NavLink
          component="button"
          label={themeModeLabel}
          leftSection={<ThemeModeIcon size={18} />}
          onClick={handleThemeMode}
        />
        {items.length > 0 && <Divider my={4} />}
        {items.map((item) => (
          <NavLink
            key={item.label}
            label={item.label}
            c={item.color}
            leftSection={item.icon && <item.icon size={18} />}
            onClick={() => {
              item.onClick?.();
              close();
            }}
            {...linkProps(item)}
          />
        ))}
      </Drawer>
    </>
  );
};

export default AvatarMenu;
