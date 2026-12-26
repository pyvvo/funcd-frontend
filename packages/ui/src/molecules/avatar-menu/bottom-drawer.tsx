import { Drawer, DrawerProps } from '@mantine/core';
import { FC } from 'react';
import styles from './avatar-menu.module.css';

// A menu on a phone: a drawer from the bottom of the screen, within reach of
// the thumb.
const BottomDrawer: FC<DrawerProps> = (props) => (
  <Drawer
    position="bottom"
    closeButtonProps={{ 'aria-label': 'Close the menu' }}
    // above the bottom bar, whose z-index is 200
    zIndex={300}
    classNames={{ inner: styles.drawerInner, content: styles.drawer }}
    {...props}
  />
);

export default BottomDrawer;
