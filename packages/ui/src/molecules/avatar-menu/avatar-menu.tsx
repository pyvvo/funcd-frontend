import {
  Avatar,
  Divider,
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
import { TitleCell } from '../data-grid';
import styles from './avatar-menu.module.css';
import BottomDrawer from './bottom-drawer';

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
  // who is signed in, at the top of the menu; without an image, the avatar
  // shows the initials of the name
  name?: string;
  email?: string;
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
  const { imageSrc, name, email, items = [], ...rest } = props;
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
      name={name}
      color={name ? theme.primaryColor : undefined}
      style={(mantineTheme) => ({
        color: mantineTheme.primaryColor
      })}
    />
  );
  const title = name || email;
  const person = title && (
    <TitleCell title={title} subtitle={name && email} c="bright" />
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
          {person && (
            <>
              <Menu.Label>{person}</Menu.Label>
              <Menu.Divider />
            </>
          )}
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
      <BottomDrawer opened={opened} onClose={close} title={person}>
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
      </BottomDrawer>
    </>
  );
};

export default AvatarMenu;
