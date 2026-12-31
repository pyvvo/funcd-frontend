import { ScrollThumb } from '@/molecules/scroll-thumb';
import { Box } from '@mantine/core';
import {
  FC,
  ReactNode,
  RefObject,
  useCallback,
  useEffect,
  useRef
} from 'react';
import styles from './scroll-box.module.css';

interface IScrollBox {
  className?: string;
  /** The element that scrolls */
  contentRef?: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}

// how much of an edge fades, in pixels: less when less is hidden
const fadeSize = 32;

// What scrolls in an AppLayout with `withContentScroll`, which says how its
// scrollbar looks. Elsewhere, and on a phone, a plain box.
const ScrollBox: FC<IScrollBox> = (props) => {
  const { className, contentRef, children } = props;
  const boxRef = useRef<HTMLDivElement>(null);
  const ownRef = useRef<HTMLDivElement>(null);
  const ref = contentRef ?? ownRef;

  // written on the box, so a scroll does not draw the page again
  const measure = useCallback(() => {
    const box = boxRef.current;
    const element = ref.current;
    if (!box || !element) return;
    const { scrollTop, clientHeight, scrollHeight } = element;
    const below = scrollHeight - clientHeight - scrollTop;
    const values = {
      '--scroll-thumb-top': `${scrollTop / scrollHeight}`,
      '--scroll-thumb-size': `${clientHeight / scrollHeight}`,
      '--scroll-fade-top': `${Math.min(scrollTop, fadeSize)}px`,
      '--scroll-fade-bottom': `${Math.max(0, Math.min(below, fadeSize))}px`
    };
    Object.entries(values).forEach(([name, value]) =>
      box.style.setProperty(name, value)
    );
    box.toggleAttribute('data-scrolls', scrollHeight > clientHeight + 1);
  }, [ref]);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(element);
    // the content can grow while the element keeps its size
    const changes = new MutationObserver(measure);
    changes.observe(element, {
      childList: true,
      subtree: true,
      attributeFilter: ['class', 'style']
    });
    return () => {
      sizes.disconnect();
      changes.disconnect();
    };
  }, [measure, ref]);

  return (
    <Box
      ref={boxRef}
      className={className ? `${styles.box} ${className}` : styles.box}>
      <Box
        ref={ref}
        className={styles.content}
        mod="scroll-content"
        onScroll={measure}>
        {children}
      </Box>
      <Box className={styles.thumb}>
        <ScrollThumb getElement={() => ref.current} />
      </Box>
    </Box>
  );
};

export default ScrollBox;
