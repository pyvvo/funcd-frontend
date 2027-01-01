import { ScrollThumb } from '@/molecules/scroll-thumb';
import { Box } from '@mantine/core';
import { FC, useEffect, useRef } from 'react';
import styles from './window-scrollbar.module.css';

interface IWindowScrollbar {
  /** `over`: thin, over the page's margin. `none`: none */
  scrollbar: 'over' | 'none';
}

// The window's scrollbar, on a phone, where the page scrolls in the window: as
// that of a ScrollBox, in place of the browser's.
const WindowScrollbar: FC<IWindowScrollbar> = ({ scrollbar }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const measure = () => {
      const box = ref.current;
      if (!box) return;
      const { scrollTop, clientHeight, scrollHeight } = root;
      const values = {
        '--scroll-thumb-top': `${scrollTop / scrollHeight}`,
        '--scroll-thumb-size': `${clientHeight / scrollHeight}`
      };
      Object.entries(values).forEach(([name, value]) =>
        box.style.setProperty(name, value)
      );
      box.toggleAttribute('data-scrolls', scrollHeight > clientHeight + 1);
    };
    root.toggleAttribute('data-own-scrollbar', true);
    measure();
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    const sizes = new ResizeObserver(measure);
    sizes.observe(document.body);
    return () => {
      root.toggleAttribute('data-own-scrollbar', false);
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
      sizes.disconnect();
    };
  }, []);

  return (
    <Box ref={ref} className={styles.root} mod={{ scrollbar }}>
      <ScrollThumb getElement={() => document.documentElement} />
    </Box>
  );
};

export default WindowScrollbar;
