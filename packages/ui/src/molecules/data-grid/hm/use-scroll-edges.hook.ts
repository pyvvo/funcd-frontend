import { useCallback, useEffect, useRef, useState } from 'react';
import { DataGridHandle } from 'react-data-grid';

export interface IScrollEdges {
  /** Whether rows are hidden above, or below */
  isAbove: boolean;
  isBelow: boolean;
  /** Whether columns are hidden after the last one that shows */
  isAfter: boolean;
  /** The last row that shows whole, from 1 */
  lastRow: number;
}

const none: IScrollEdges = {
  isAbove: false,
  isBelow: false,
  isAfter: false,
  lastRow: 0
};

/** What a grid that scrolls hides, on each side: it follows its scroll, its size and its rows. */
export default function useScrollEdges(rowCount: number, rowHeight: number) {
  const ref = useRef<DataGridHandle>(null);
  const [edges, setEdges] = useState(none);

  const measure = useCallback(() => {
    const element = ref.current?.element;
    if (!element) return;
    const { scrollTop, scrollLeft, clientHeight, clientWidth } = element;
    // a row is no box of its own: its cells are
    const header =
      element.querySelector<HTMLElement>('.rdg-header-row > .rdg-cell')
        ?.offsetHeight ?? 0;
    // the thumb follows each pixel, without drawing the grid again
    const place = element.parentElement?.style;
    const { scrollHeight } = element;
    place?.setProperty('--grid-header-height', `${header}px`);
    place?.setProperty('--grid-thumb-top', `${scrollTop / scrollHeight}`);
    place?.setProperty('--grid-thumb-size', `${clientHeight / scrollHeight}`);
    const lastRow = Math.min(
      rowCount,
      // a row is whole to the pixel
      Math.floor((scrollTop + clientHeight - header + 1) / rowHeight)
    );
    const next = {
      isAbove: scrollTop > 1,
      isBelow: scrollTop + clientHeight < scrollHeight - 1,
      isAfter: scrollLeft + clientWidth < element.scrollWidth - 1,
      lastRow
    };
    setEdges((edge) =>
      Object.entries(next).every(
        ([key, value]) => edge[key as keyof IScrollEdges] === value
      )
        ? edge
        : next
    );
  }, [rowCount, rowHeight]);

  useEffect(() => {
    const element = ref.current?.element;
    if (!element) return undefined;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [measure]);

  return { ref, edges, measure };
}
