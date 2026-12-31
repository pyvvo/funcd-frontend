import { Box } from '@mantine/core';
import { Children, FC, ReactNode } from 'react';
import styles from './layout-row.module.css';

const LayoutRow: FC<{ children?: ReactNode }> = (props) => {
  const { children, ...rest } = props;

  return (
    <Box className={styles.fields} {...rest}>
      {Children.map(children, (child) => (
        <Box>{child}</Box>
      ))}
    </Box>
  );
};

export default LayoutRow;
