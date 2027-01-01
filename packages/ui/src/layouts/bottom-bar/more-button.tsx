import { NavLink, UnstyledButton } from '@mantine/core';
import { IconDots } from '@tabler/icons-react';
import { FC } from 'react';
import { Link, matchPath, useLocation } from 'react-router-dom';
import BottomDrawer from '@/molecules/avatar-menu/bottom-drawer';
import { IModuleLink } from '../types';
import styles from './bottom-bar.module.css';

interface IMoreButton {
  modules: IModuleLink[];
  opened: boolean;
  onOpen: () => void;
  onClose: () => void;
}

// The bar's last button: the modules that have no place in it, in a drawer.
// It is the active one while the page is of one of them.
const MoreButton: FC<IMoreButton> = (props) => {
  const { modules, opened, onOpen, onClose } = props;
  const { pathname } = useLocation();
  // as a link of the bar: active on its sub-pages, a home link only on itself
  const isActive = ({ to = '' }: IModuleLink) =>
    Boolean(matchPath({ path: to, end: to === '/' }, pathname));

  return (
    <>
      <UnstyledButton
        aria-label="More"
        aria-haspopup="dialog"
        aria-expanded={opened}
        onClick={onOpen}
        mod={{ active: modules.some(isActive) }}
        className={styles.link}>
        <IconDots stroke={1.5} />
      </UnstyledButton>
      <BottomDrawer opened={opened} onClose={onClose} title="More">
        {modules.map((module) => (
          <NavLink
            key={module.label}
            component={Link}
            to={module.to ?? ''}
            label={module.label}
            leftSection={<module.icon size={20} stroke={1.5} />}
            active={isActive(module)}
            onClick={onClose}
          />
        ))}
      </BottomDrawer>
    </>
  );
};

export default MoreButton;
