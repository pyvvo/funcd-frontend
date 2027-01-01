import { Drawer, DrawerProps } from '@mantine/core';
import { FC } from 'react';
import styles from './avatar-menu.module.css';
import useSwipe from './use-swipe';

// A menu on a phone: a drawer from the bottom of the screen, within reach of
// the thumb, which a swipe down closes.
const BottomDrawer: FC<DrawerProps> = (props) => {
  const { onClose } = props;
  const swipe = useSwipe('down', onClose);

  return (
    <Drawer
      position="bottom"
      closeButtonProps={{ 'aria-label': 'Close the menu' }}
      // above the bottom bar, whose z-index is 200
      zIndex={300}
      classNames={{ inner: styles.drawerInner, content: styles.drawer }}
      {...swipe}
      {...props}
    />
  );
};

export default BottomDrawer;
