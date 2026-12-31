import { Group, Text } from '@mantine/core';
import { IconTrendingDown, IconTrendingUp } from '@tabler/icons-react';
import { FC } from 'react';
import { getChartNumber, getValueFormatter } from './chart-option.util';

interface IValueChange {
  change: unknown;
  /** Which way is good news, which its color says: `up` by default */
  goodWhen?: 'up' | 'down';
  label?: string;
  format?: Intl.NumberFormatOptions;
}

// How much a value moved, its sign and its color saying which way. A value that did not move shows nothing.
const ValueChange: FC<IValueChange> = (props) => {
  const { change, goodWhen = 'up', label, format } = props;
  const number = getChartNumber(change);
  if (Number.isNaN(number) || number === 0) return null;
  const isUp = number > 0;
  const Icon = isUp ? IconTrendingUp : IconTrendingDown;

  return (
    <Group
      component="span"
      gap={4}
      wrap="nowrap"
      c={isUp === (goodWhen === 'up') ? 'green' : 'orange'}>
      <Icon size={14} />
      <Text span size="xs">
        {isUp && '+'}
        {getValueFormatter(format)(number)}
        {label && ` ${label}`}
      </Text>
    </Group>
  );
};

export default ValueChange;
