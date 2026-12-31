/* oxlint-disable import/extensions */
/* oxlint-disable import/no-cycle */
import { ComboboxData, MantineSize } from '@mantine/core';
import { ReactNode } from 'react';

export type SelectCustomProps = {
  data?: ComboboxData;
  size?: MantineSize;
  /** Shown without a choice, Pick value by default */
  placeholder?: string;
  leftSection?: ReactNode;
  onDropdownOpen?: () => void;
};
