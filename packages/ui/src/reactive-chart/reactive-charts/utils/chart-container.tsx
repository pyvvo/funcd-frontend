import { Box, Text, Title } from '@mantine/core';
import { FC, ReactNode } from 'react';
import styles from './chart-container.module.css';

interface IChartContainer {
  chartKey: string;
  title: string;
  /** Shown on the right of the title */
  rightSection?: ReactNode;
  /** Draws the card and the title around the chart */
  withCard?: boolean;
  hidden?: boolean;
  loading?: boolean;
  isEmpty?: boolean;
  /** Replaces the chart, for a meta that can't be drawn */
  error?: string;
  children?: ReactNode;
}

const ChartContainer: FC<IChartContainer> = (props) => {
  const {
    chartKey,
    title,
    rightSection,
    withCard = true,
    hidden,
    loading,
    isEmpty,
    error,
    children
  } = props;
  const message =
    error ?? (isEmpty && !loading ? 'Nothing to show' : undefined);

  return (
    <Box
      className={styles.root}
      mod={{ hidden, 'with-card': withCard }}
      data-testid={withCard ? chartKey : undefined}>
      {withCard && (
        <Box className={styles.header}>
          <Title order={5}>{title}</Title>
          {rightSection}
        </Box>
      )}
      {message ? (
        <Text
          size="sm"
          c={error ? 'alert' : 'dimmed'}
          className={styles.message}>
          {message}
        </Text>
      ) : (
        <Box className={styles.chart}>{children}</Box>
      )}
    </Box>
  );
};

export default ChartContainer;
