import { JSONData } from '@/types';
import { getValuePath } from '@/utils';
import { ColorSwatch, Group, Progress, SimpleGrid, Text } from '@mantine/core';
import { FC } from 'react';
import { IReactiveChart } from '../types';
import {
  ChartPanel,
  getChartNumber,
  getFormatError,
  getValueFormatter,
  useChartRows
} from '../utils';
import { SplitCustomProps } from './types';

const defaultColors = ['teal.8', 'orange.7', 'blue.7', 'grape.7', 'yellow.7'];

const toNumber = (value: unknown) => {
  const number = getChartNumber(value);
  return Number.isNaN(number) ? 0 : number;
};

/** A whole in parts, on one bar, each with its value and its share under it. */
const ReactiveSplit: FC<IReactiveChart<SplitCustomProps>> = (props) => {
  const { chartKey, dataKey, title, data, loading, withCard, customProps } =
    props;
  const { hidden, nameKey, valueKey, colors, forecastKey, whole, format } =
    customProps;
  const { flatRows } = useChartRows({ data, dataKey });
  const error = getFormatError([format]);
  const container = { chartKey, title, withCard, hidden, loading };
  if (error) return <ChartPanel {...container} error={error} />;

  const write = getValueFormatter(format);
  const used = flatRows.reduce((sum, row) => sum + toNumber(row[valueKey]), 0);
  const wholeRows: unknown =
    whole && getValuePath(whole.dataKey.split('.'), data);
  const given = Array.isArray(wholeRows)
    ? toNumber((wholeRows as JSONData[])[0]?.[whole?.valueKey ?? ''])
    : used;
  // more may be taken than there was
  const total = Math.max(given, used);
  const share = (value: number) => (total ? (value / total) * 100 : 0);
  const parts = flatRows.map((row, index) => {
    const name = String(row[nameKey]);
    return {
      name,
      value: toNumber(row[valueKey]),
      color: colors?.[name] ?? defaultColors[index % defaultColors.length],
      isForecast: !!forecastKey && !!row[forecastKey]
    };
  });
  const legend = [
    ...parts,
    ...(whole
      ? [{ name: whole.restLabel, value: given - used, color: 'gray.6' }]
      : [])
  ];

  return (
    <ChartPanel
      {...container}
      total={write(given)}
      isEmpty={flatRows.length === 0}>
      <Progress.Root size={14} radius="xl">
        {parts.map(({ name, value, color, isForecast }) => (
          <Progress.Section
            key={name}
            aria-label={`${name}: ${write(value)}`}
            value={share(value)}
            color={color}
            striped={isForecast}
          />
        ))}
      </Progress.Root>
      <SimpleGrid
        type="container"
        cols={{ base: 2, '520px': Math.min(legend.length, 5) }}
        mt="md">
        {legend.map(({ name, value, color }) => (
          <Group key={name} gap="xs" wrap="nowrap" align="flex-start">
            <ColorSwatch
              size={10}
              mt={5}
              withShadow={false}
              color={`var(--mantine-color-${color.replace('.', '-')})`}
            />
            <div>
              <Text size="xs" c="dimmed">
                {name}
              </Text>
              <Text size="sm" fw={700} c={value < 0 ? 'red' : undefined}>
                {write(value)}
                <Text span size="xs" c="dimmed" ml={6}>
                  {Math.round(share(value))}%
                </Text>
              </Text>
            </div>
          </Group>
        ))}
      </SimpleGrid>
    </ChartPanel>
  );
};

export default ReactiveSplit;
