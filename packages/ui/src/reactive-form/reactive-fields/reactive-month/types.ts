import { MantineSize } from '@mantine/core';

// A month field's value is a month, as YYYY-MM.
export type MonthCustomProps = {
  /** The first month that the arrows reach, as YYYY-MM */
  min?: string;
  /** The last one */
  max?: string;
  /** Of the arrows, `md` by default */
  size?: MantineSize;
};
