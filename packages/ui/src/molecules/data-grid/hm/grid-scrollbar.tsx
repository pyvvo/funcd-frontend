import { Box } from '@mantine/core';
import { FC, PointerEvent, RefObject, useRef } from 'react';
import { DataGridHandle } from 'react-data-grid';
import styles from './grid-scrollbar.module.css';

interface IGridScrollbar {
  gridRef: RefObject<DataGridHandle | null>;
}

// A thin scrollbar over the rows, which takes no room from them. The grid scrolls by itself; its hook places the thumb
// with CSS variables, and this only lets the pointer drag it.
const GridScrollbar: FC<IGridScrollbar> = (props) => {
  const { gridRef } = props;
  const start = useRef<{ y: number; top: number } | null>(null);

  const handleDown = (event: PointerEvent<HTMLDivElement>) => {
    const element = gridRef.current?.element;
    if (!element) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    start.current = { y: event.clientY, top: element.scrollTop };
  };
  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    const element = gridRef.current?.element;
    const track = event.currentTarget.parentElement;
    if (!start.current || !element || !track) return;
    const moved = (event.clientY - start.current.y) / track.clientHeight;
    element.scrollTop = start.current.top + moved * element.scrollHeight;
  };
  const handleUp = () => {
    start.current = null;
  };

  return (
    <Box className={styles.track} aria-hidden data-testid="grid-scrollbar">
      <Box
        className={styles.thumb}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
      />
    </Box>
  );
};

export default GridScrollbar;
