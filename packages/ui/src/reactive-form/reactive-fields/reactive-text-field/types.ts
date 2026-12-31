/* oxlint-disable import/extensions */
/* oxlint-disable import/no-cycle */
import { MantineSize } from '@mantine/core';
import { ReactNode } from 'react';

export type TextFieldCustomProps = {
  size?: MantineSize;
  placeholder?: string;
  leftSection?: ReactNode;
  /** A cross that empties the field once it holds a text */
  clearable?: boolean;
};
