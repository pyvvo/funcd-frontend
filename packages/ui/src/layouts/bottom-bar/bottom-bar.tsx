/* eslint-disable react/require-default-props */
import { DropMark } from '@/motion';
import { Box, Group, Portal } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { FC, useCallback, useEffect } from 'react';
import useSwipe from '@/molecules/avatar-menu/use-swipe';
import { IModuleLink } from '../types';
import NavbarButton from './bottom-bar-button';
import styles from './bottom-bar.module.css';
import MoreButton from './more-button';

// how many buttons the bar has at most, the one that opens the others included
const maxButtons = 4;

const container = document.createElement('div');
const containerId = '#hm-overlay-bottom';
container.id = containerId;

interface IBottomBar {
  modules: IModuleLink[];
  visible: boolean;
}

const BottomBar: FC<IBottomBar> = (props) => {
  const { modules, visible } = props;

  // const isMobile = useMediaQuery('(min-width: 648px)');

  useEffect(() => {
    if (visible) {
      document.body.appendChild(container);
    }
    // eslint-disable-next-line consistent-return
    // eslint-disable-next-line consistent-return
    return () => document.getElementById(containerId)?.remove();
  }, [visible]);

  const menu = useCallback(
    (mainModules: IModuleLink[]) =>
      mainModules.filter((item) => !item.isBottom),
    // .sort((a, b) => a.label.localeCompare(b.label))
    // oxlint-disable-next-line react-hooks/exhaustive-deps
    [modules]
  );

  const bottomMenu = useCallback(
    (mainModules: IModuleLink[]) =>
      mainModules
        .filter((item) => item.isBottom)
        .sort((a, b) => a.label.localeCompare(b.label)),
    // oxlint-disable-next-line react-hooks/exhaustive-deps
    [modules]
  );

  const links = [...menu(modules), ...bottomMenu(modules)];
  const isFull = links.length > maxButtons;
  const shown = isFull ? links.slice(0, maxButtons - 1) : links;
  const [opened, { open, close }] = useDisclosure(false);
  // a swipe up on the bar opens the others, as its last button does
  const swipe = useSwipe('up', open);

  return (
    <Portal target={container}>
      <Box component="nav" className={styles.bottombar} {...(isFull && swipe)}>
        <DropMark />
        <Group
          component="section"
          wrap="nowrap"
          gap="var(--mantine-bottom-bar-gap)"
          className={styles.list}>
          {shown.map((link) => (
            <NavbarButton
              to={link.to ?? ''}
              color={link.color}
              label={link.label}
              icon={link.icon}
              key={link.label}
            />
          ))}
          {isFull && (
            <MoreButton
              modules={links.slice(shown.length)}
              opened={opened}
              onOpen={open}
              onClose={close}
            />
          )}
        </Group>
      </Box>
    </Portal>
  );
};

export default BottomBar;
