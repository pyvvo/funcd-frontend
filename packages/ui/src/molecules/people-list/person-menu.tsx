import {
  ActionIcon,
  Box,
  Divider,
  Menu,
  NavLink,
  Text,
  useMantineTheme
} from '@mantine/core';
import { useDisclosure, useMediaQuery } from '@mantine/hooks';
import { IconCheck, IconDots, IconUserMinus } from '@tabler/icons-react';
import { FC } from 'react';
import BottomDrawer from '../avatar-menu/bottom-drawer';
import { TitleCell } from '../data-grid';
import { IPersonRole } from './types';

interface IPersonMenu {
  name: string;
  email?: string;
  role?: string;
  roles: IPersonRole[];
  onRoleChange?: (role: string) => void;
  onRemove?: () => void;
}

// What an admin does with a person: a menu below the dots on a wide screen, and
// a drawer from the bottom on a phone, as the avatar's.
const PersonMenu: FC<IPersonMenu> = (props) => {
  const { name, email, role, roles, onRoleChange, onRemove } = props;
  const theme = useMantineTheme();
  const isLaptop = useMediaQuery(`(min-width: ${theme.breakpoints.sm})`);
  const [opened, { open, close }] = useDisclosure(false);

  const handleRole = (value: string) => {
    close();
    if (value !== role) onRoleChange?.(value);
  };

  const handleRemove = () => {
    close();
    onRemove?.();
  };

  if (isLaptop) {
    return (
      <Menu position="bottom-end" width={200} shadow="md">
        <Menu.Target>
          <ActionIcon variant="subtle" aria-label={`Manage ${name}`}>
            <IconDots size={18} />
          </ActionIcon>
        </Menu.Target>
        <Menu.Dropdown>
          {onRoleChange && (
            <Menu.RadioGroup value={role} onChange={handleRole}>
              <Menu.Label>Role</Menu.Label>
              {roles.map(({ value, label }) => (
                <Menu.RadioItem key={value} value={value} closeMenuOnClick>
                  {label}
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          )}
          {onRoleChange && onRemove && <Menu.Divider />}
          {onRemove && (
            <Menu.Item
              color="alert"
              leftSection={<IconUserMinus size={18} />}
              onClick={handleRemove}>
              Remove
            </Menu.Item>
          )}
        </Menu.Dropdown>
      </Menu>
    );
  }

  return (
    <>
      <ActionIcon variant="subtle" aria-label={`Manage ${name}`} onClick={open}>
        <IconDots size={18} />
      </ActionIcon>
      <BottomDrawer
        opened={opened}
        onClose={close}
        title={<TitleCell title={name} subtitle={email} />}>
        {onRoleChange && (
          <Box role="radiogroup" aria-label="Role">
            <Text size="xs" c="dimmed" px="sm">
              Role
            </Text>
            {roles.map(({ value, label, description }) => (
              <NavLink
                key={value}
                component="button"
                role="radio"
                aria-checked={value === role}
                label={label}
                description={description}
                rightSection={value === role && <IconCheck size={18} />}
                onClick={() => handleRole(value)}
              />
            ))}
          </Box>
        )}
        {onRoleChange && onRemove && <Divider my={4} />}
        {onRemove && (
          <NavLink
            component="button"
            label="Remove"
            c="alert"
            leftSection={<IconUserMinus size={18} />}
            onClick={handleRemove}
          />
        )}
      </BottomDrawer>
    </>
  );
};

export default PersonMenu;
