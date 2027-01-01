import { StatCard } from '@/molecules';
import { FormProps, JSONData } from '@/types';
import { Badge, Box, Group, Text, Tooltip } from '@mantine/core';
import {
  IconAlertTriangle,
  IconCircleCheck,
  IconCrystalBall
} from '@tabler/icons-react';
import { getValuePath } from '@/utils';
import { FC, ReactNode, useMemo } from 'react';
import { useWatch } from 'react-hook-form';
import { IReactiveChart } from '../types';
import {
  ChartContainer,
  getChartNumber,
  getFormatError,
  getRunningFunds,
  getValueFormatter,
  useChartRows,
  ValueChange
} from '../utils';
import styles from './reactive-card.module.css';
import { CardCustomProps, CardValueType, ICardContext } from './types';

type ReactiveCardProps = IReactiveChart<CardCustomProps>;

interface ICardBody extends Omit<ReactiveCardProps, 'filtersForm'> {
  filters: JSONData;
}

interface IFilteredCard extends Omit<ReactiveCardProps, 'filtersForm'> {
  filtersForm: FormProps<JSONData>;
}

const noFilters: JSONData = {};
// What a card shows without a value, as its tile does elsewhere
const noValue = '–';

const isMissing = (value: unknown) =>
  value === null || value === undefined || value === '';

// The value at a row key, as the charts read it from a flattened row
const getKeyValue = (row: JSONData | undefined, key: string): CardValueType => {
  const found: unknown = row?.[key];
  return typeof found === 'number' || typeof found === 'string' ? found : null;
};

// A value written with Intl options: a number, or a numeric text such as a SQL
// decimal, in the browser's locale; any other text as it is.
const formatValue = (
  value: CardValueType,
  format?: Intl.NumberFormatOptions
) => {
  if (isMissing(value)) return noValue;
  if (typeof value === 'string' && Number.isNaN(getChartNumber(value))) {
    return value;
  }
  return getValueFormatter(format)(value);
};

interface IOutlook {
  value: CardValueType;
  outlook: NonNullable<CardCustomProps['outlook']>;
  data: JSONData;
  format?: Intl.NumberFormatOptions;
}

// What the value becomes: its lowest when it goes below zero on the way, else
// what stays at the end.
const Outlook: FC<IOutlook> = (props) => {
  const { value, outlook, data, format } = props;
  const { dataKey, label } = outlook;
  const rows: unknown = getValuePath(dataKey.split('.'), data);
  const lines = getRunningFunds(
    getChartNumber(value),
    Array.isArray(rows) ? (rows as JSONData[]) : [],
    outlook
  );
  const lowest = Math.min(...lines.map(({ held }) => held));
  const isShort = lowest < 0;
  const Icon = isShort ? IconAlertTriangle : IconCircleCheck;
  const write = getValueFormatter(format);

  return (
    <Group component="span" gap={4} wrap="nowrap" c={isShort ? 'red' : 'green'}>
      <Icon size={14} />
      <Text span size="xs">
        {isShort
          ? `${write(-lowest)} missing`
          : `${write(lines[lines.length - 1]?.held ?? value)} ${label}`}
      </Text>
    </Group>
  );
};

const CardBody: FC<ICardBody> = (props) => {
  const {
    chartKey,
    dataKey,
    title,
    data,
    loading = false,
    filters,
    customProps
  } = props;
  const {
    hidden,
    value,
    format,
    hint,
    change,
    forecastKey,
    outlook,
    color,
    icon,
    renderCard
  } = customProps;
  const { rows, flatRows } = useChartRows({ data, dataKey });
  const ctx = useMemo<ICardContext>(
    () => ({ rows, data, filters, loading }),
    [rows, data, filters, loading]
  );

  // Intl options, which the card checks first as the charts do; a callback
  // writes the value itself.
  const formatOptions = typeof format === 'function' ? undefined : format;
  const formatError = formatOptions
    ? getFormatError([formatOptions])
    : undefined;
  if (formatError) {
    return (
      <ChartContainer chartKey={chartKey} title={title} error={formatError} />
    );
  }

  // A callback that throws shows an error card in the card's place, as a meta
  // that can't be drawn does, instead of breaking the dashboard.
  let shown: {
    value: CardValueType;
    formatted: string;
    hint?: string;
    change?: unknown;
    forecast?: string | boolean;
  };
  try {
    // While the first rows load, the card shows no value, not a sum of none.
    const isWaiting = loading && rows.length === 0;
    const computed = isWaiting
      ? null
      : typeof value === 'function'
        ? value(ctx)
        : getKeyValue(flatRows[0], value);
    shown = {
      value: computed,
      formatted:
        typeof format === 'function' && !isWaiting
          ? format({ ...ctx, value: computed })
          : formatValue(computed, formatOptions),
      hint: typeof hint === 'function' ? hint(ctx) : hint,
      change:
        typeof change?.key === 'function'
          ? change.key(ctx)
          : change && flatRows[0]?.[change.key],
      forecast:
        typeof forecastKey === 'function'
          ? forecastKey(ctx)
          : forecastKey && flatRows[0]?.[forecastKey]
    };
  } catch (error) {
    return (
      <ChartContainer
        chartKey={chartKey}
        title={title}
        error={`The card could not compute its value: ${(error as Error).message}`}
      />
    );
  }

  const { forecast } = shown;
  const upcoming: unknown =
    outlook && getValuePath(outlook.dataKey.split('.'), data);
  let line: ReactNode = shown.hint;
  if (outlook && Array.isArray(upcoming) && upcoming.length > 0) {
    line = (
      <Outlook
        value={shown.value}
        outlook={outlook}
        data={data}
        format={formatOptions}
      />
    );
  } else if (change && getChartNumber(shown.change)) {
    line = (
      <ValueChange
        change={shown.change}
        goodWhen={change.goodWhen}
        label={change.label}
        format={formatOptions}
      />
    );
  }

  return (
    <Box className={styles.root} mod={{ hidden }} data-testid={chartKey}>
      <StatCard
        label={title}
        value={shown.formatted}
        hint={line}
        sign={
          forecast ? (
            <Tooltip
              label={String(forecast)}
              disabled={forecast === true}
              events={{ hover: true, focus: true, touch: true }}>
              <Badge
                className={styles.forecast}
                variant="outline"
                color="gray"
                size="sm"
                tt="none"
                tabIndex={0}
                aria-label="Forecast"
                leftSection={<IconCrystalBall size={12} />}>
                Forecast
              </Badge>
            </Tooltip>
          ) : undefined
        }
        color={color}
        icon={icon}>
        {renderCard?.({
          ...ctx,
          value: shown.value,
          formatted: shown.formatted
        })}
      </StatCard>
    </Box>
  );
};

// The card under a filter bar: its context follows the bar's values.
const FilteredCard: FC<IFilteredCard> = (props) => {
  const { filtersForm, ...rest } = props;
  const filters = useWatch({ control: filtersForm.control }) as JSONData;

  return <CardBody {...rest} filters={filters} />;
};

/**
 * One number, or a short text, in a card: taken from the first row at a key,
 * or computed, formatted and drawn by callbacks that receive the card's
 * context (its rows, the dashboard's data and the filter bar's values).
 */
const ReactiveCard: FC<ReactiveCardProps> = (props) => {
  const { filtersForm, ...rest } = props;

  return filtersForm ? (
    <FilteredCard {...rest} filtersForm={filtersForm} />
  ) : (
    <CardBody {...rest} filters={noFilters} />
  );
};

export default ReactiveCard;
