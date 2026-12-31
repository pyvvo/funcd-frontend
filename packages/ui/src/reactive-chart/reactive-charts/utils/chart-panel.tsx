import { Anchor, Group, Text } from '@mantine/core';
import { FC, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import ChartContainer from './chart-container';

export interface IChartLink {
  label: string;
  /** A path of the app */
  to: string;
}

interface IChartPanel {
  chartKey: string;
  title: string;
  /** What its rows add up to, already written, on the right of the title */
  total?: string;
  /** Where the rest is */
  link?: IChartLink;
  withCard?: boolean;
  hidden?: boolean;
  loading?: boolean;
  isEmpty?: boolean;
  error?: string;
  children?: ReactNode;
}

// The card of a chart that is made of lines: a title, what they add up to, and a link to the page that has them all.
const ChartPanel: FC<IChartPanel> = (props) => {
  const { total, link, children, ...rest } = props;

  return (
    <ChartContainer
      {...rest}
      rightSection={
        (total ?? link) && (
          <Group gap="md" wrap="nowrap">
            {total && (
              <Text size="sm" fw={700}>
                {total}
              </Text>
            )}
            {link && (
              <Anchor component={Link} to={link.to} size="xs">
                {link.label}
              </Anchor>
            )}
          </Group>
        )
      }>
      {children}
    </ChartContainer>
  );
};

export default ChartPanel;
