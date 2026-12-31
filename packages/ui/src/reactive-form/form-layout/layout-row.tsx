import { Box, Flex, MantineSpacing } from '@mantine/core';
import { Children, FC, ReactNode } from 'react';
import styles from './layout-row.module.css';

interface ILayoutRow {
  children?: ReactNode;
  gap?: MantineSpacing;
}

const LayoutRow: FC<ILayoutRow> = (props) => {
  const { children, gap = 'sm', ...rest } = props;

  return (
    <Flex className={styles.fields} gap={gap} {...rest}>
      {Children.map(children, (child) => (
        <Box>{child}</Box>
      ))}
    </Flex>
  );
};

export default LayoutRow;
