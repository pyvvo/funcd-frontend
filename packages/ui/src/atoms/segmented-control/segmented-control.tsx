import { DropMark } from '@/motion';
import { SegmentedControl, SegmentedControlProps } from '@mantine/core';
import { FC, useState } from 'react';
import { createPortal } from 'react-dom';

// Mantine's control, whose mark follows the theme's motion. Mantine gives its
// root no place for a child: the mark goes in by a portal.
const HMSegmentedControl: FC<SegmentedControlProps> = (props) => {
  const [root, setRoot] = useState<HTMLDivElement | null>(null);

  return (
    <>
      <SegmentedControl ref={setRoot} {...props} />
      {root && createPortal(<DropMark />, root)}
    </>
  );
};

export default HMSegmentedControl;
