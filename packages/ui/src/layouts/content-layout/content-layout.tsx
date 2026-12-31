import { Box, BoxProps, rem, SimpleGrid } from '@mantine/core';
import { FC, ReactNode, useEffect, useRef } from 'react';
import { ScrollBox } from '../scroll-box';
import styles from './content-layout.module.css';

interface IContentLayout extends BoxProps {
  /** A bar that stays while the content scrolls under it, such as tabs. In an
   * AppLayout with `withContentScroll`, only what is under it scrolls: a wrapper between the two takes the
   * whole height */
  bar?: ReactNode;
  /** What the content is of, such as the page of the active tab: another one
   * starts at its top */
  scrollKey?: string;
  /** Shown above the content, such as stat cards; its items take as many
   * columns as fit */
  header?: ReactNode;
  /** A side panel at a third of the width, under the content when narrow */
  aside?: ReactNode;
  /** The narrowest a header item gets before the header wraps, in pixels */
  headerItemMinWidth?: number;
  /** Holds in the height of an AppLayout with `withContentScroll`: a grid with
   * `withFill="content"` scrolls inside, not the page. Not on a phone */
  withFill?: boolean;
  children?: ReactNode;
}

// Arranges a page's content under the app header: its header, then the main
// content and its aside. It follows its own width, not the screen's.
const ContentLayout: FC<IContentLayout> = (props) => {
  const {
    bar,
    scrollKey,
    header,
    aside,
    headerItemMinWidth = 220,
    withFill,
    children,
    ...rest
  } = props;
  const ref = useRef<HTMLDivElement>(null);

  // the content scrolls, or the window on a phone
  useEffect(() => {
    if (scrollKey === undefined) return;
    ref.current?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  }, [scrollKey]);

  const content = (
    <>
      {header && (
        <SimpleGrid
          minColWidth={rem(headerItemMinWidth)}
          autoFlow="auto-fit"
          spacing="md">
          {header}
        </SimpleGrid>
      )}
      <Box className={styles.body} mod={{ 'with-aside': !!aside }}>
        <Box className={styles.main}>{children}</Box>
        {aside && (
          <Box component="aside" className={styles.aside}>
            {aside}
          </Box>
        )}
      </Box>
    </>
  );

  if (!bar) {
    return (
      <Box className={styles.root} mod={{ fill: withFill }} {...rest}>
        {content}
      </Box>
    );
  }

  return (
    <Box className={styles.withBar}>
      <Box className={styles.bar}>{bar}</Box>
      <ScrollBox contentRef={ref} className={styles.scroll}>
        <Box className={styles.root} mod={{ fill: withFill }} {...rest}>
          {content}
        </Box>
      </ScrollBox>
    </Box>
  );
};

export default ContentLayout;
