import { JSONData } from '@/types';
import { getValuePath } from '@/utils';
import {
  Avatar,
  Badge,
  Box,
  Group,
  Progress,
  Stack,
  Text,
  ThemeIcon
} from '@mantine/core';
import {
  IconAlertTriangle,
  IconChevronRight,
  IconInfoCircle
} from '@tabler/icons-react';
import dayjs from 'dayjs';
import { FC } from 'react';
import { Link } from 'react-router-dom';
import { IReactiveChart } from '../types';
import {
  ChartPanel,
  getChartNumber,
  getFormatError,
  getValueFormatter,
  useChartRows,
  ValueChange
} from '../utils';
import styles from './reactive-list.module.css';
import { getDayDistance, getListLines, IListLine } from './reactive-list.util';
import { ListCustomProps, ListLevelType } from './types';

const levelIcons = {
  danger: { color: 'red', Icon: IconAlertTriangle },
  warning: { color: 'orange', Icon: IconAlertTriangle },
  info: { color: 'blue', Icon: IconInfoCircle }
} satisfies Record<
  ListLevelType,
  { color: string; Icon: typeof IconInfoCircle }
>;

// A text of a row, at a key or as a callback writes it
const getRowText = (
  row: JSONData,
  key: ListCustomProps['hintKey']
): string | undefined =>
  typeof key === 'function' ? key(row) : key && row[key];

interface IListRow {
  line: IListLine;
  /** The largest value, which a full bar stands for */
  largest: number;
  customProps: ListCustomProps;
}

// What is in front of a row's name: its day, its level or its first letter.
const Leading: FC<Omit<IListRow, 'largest'>> = (props) => {
  const { line, customProps } = props;
  const { nameKey, levelKey, withInitial } = customProps;
  const { row, day, level } = line;

  if (day) {
    return (
      <Box className={styles.day}>
        <Text size="sm" fw={700} lh={1.1}>
          {dayjs(day).format('D')}
        </Text>
        <Text size="xs" c="dimmed" lh={1.1}>
          {dayjs(day).format('MMM')}
        </Text>
      </Box>
    );
  }
  if (levelKey) {
    const { color, Icon } = levelIcons[level];
    return (
      <ThemeIcon variant="light" color={color} radius="md" aria-label={level}>
        <Icon size={16} />
      </ThemeIcon>
    );
  }
  if (withInitial) {
    return (
      <Avatar size={34} radius="md" color="primary" aria-hidden>
        {String(row[nameKey]).slice(0, 1).toUpperCase()}
      </Avatar>
    );
  }
  return null;
};

const ListRow: FC<IListRow> = (props) => {
  const { line, largest, customProps } = props;
  const {
    nameKey,
    hintKey,
    countKey,
    valueKey,
    withBar,
    changeKey,
    goodWhen,
    toKey,
    format
  } = customProps;
  const { row, value, day, isUncovered } = line;
  const text = getRowText(row, hintKey);
  const hint = text || (day && getDayDistance(day));
  const isOver = !text && !!day && dayjs(day).isBefore(dayjs(), 'day');
  const to = getRowText(row, toKey);

  const content = (
    <>
      <Group justify="space-between" wrap="nowrap">
        <Group gap="sm" wrap="nowrap" miw={0}>
          <Leading line={line} customProps={customProps} />
          <div style={{ minWidth: 0 }}>
            <Text size="sm" lh={1.2} truncate>
              {countKey && <b>{row[countKey]} </b>}
              {row[nameKey]}
            </Text>
            {!!hint && (
              <Text size="xs" c={isOver ? 'orange' : 'dimmed'} truncate>
                {hint}
              </Text>
            )}
          </div>
        </Group>
        <Group gap="xs" wrap="nowrap">
          {isUncovered && (
            <Badge
              className={styles.uncovered}
              variant="light"
              size="sm"
              tt="none"
              color="red"
              title="Not covered"
              leftSection={<IconAlertTriangle size={12} />}>
              Not covered
            </Badge>
          )}
          {changeKey && (
            <ValueChange
              change={row[changeKey]}
              goodWhen={goodWhen}
              format={format}
            />
          )}
          {valueKey && (
            <Text size="sm" fw={600} c={day && value > 0 ? 'green' : undefined}>
              {day && value > 0 && '+'}
              {getValueFormatter(format)(row[valueKey])}
            </Text>
          )}
          {!!to && <IconChevronRight size={16} />}
        </Group>
      </Group>
      {withBar && (
        <Progress
          size={6}
          mt={4}
          radius="xl"
          aria-label={String(row[nameKey])}
          value={largest ? (value / largest) * 100 : 0}
        />
      )}
    </>
  );

  return to ? (
    <Link className={styles.link} to={to}>
      {content}
    </Link>
  ) : (
    <div>{content}</div>
  );
};

/**
 * A few rows, each with its name and its value: what the largest are, with
 * `withBar`; what comes next, with a `dateKey`; what waits for the reader, with
 * a `levelKey`; or the rows as they come.
 */
const ReactiveList: FC<IReactiveChart<ListCustomProps>> = (props) => {
  const { chartKey, dataKey, title, data, loading, withCard, customProps } =
    props;
  const {
    hidden,
    valueKey,
    dateKey,
    withBar,
    funds,
    emptyText = 'Nothing to show',
    format,
    link
  } = customProps;
  const { flatRows } = useChartRows({ data, dataKey });
  const error = getFormatError([format]);
  const container = { chartKey, title, link, withCard, hidden, loading };
  if (error) return <ChartPanel {...container} error={error} />;

  const fundRows: unknown =
    funds && getValuePath(funds.dataKey.split('.'), data);
  const held = Array.isArray(fundRows)
    ? getChartNumber((fundRows as JSONData[])[0]?.[funds?.valueKey ?? ''])
    : NaN;
  const lines = getListLines(flatRows, customProps, held);
  // amounts that go both ways add up to nothing that says much
  const total =
    valueKey && !dateKey && flatRows.length > 0
      ? getValueFormatter(format)(
          flatRows.reduce(
            (sum, row) => sum + (getChartNumber(row[valueKey]) || 0),
            0
          )
        )
      : undefined;

  return (
    <ChartPanel {...container} total={total}>
      <Stack gap={withBar ? 'sm' : 'xs'} className={styles.list}>
        {lines.length === 0 && !loading && (
          <Text size="sm" c="dimmed">
            {emptyText}
          </Text>
        )}
        {lines.map((line, index) => (
          <ListRow
            // two rows may have one name
            key={`${index} ${line.row[customProps.nameKey]}`}
            line={line}
            largest={lines[0].value}
            customProps={customProps}
          />
        ))}
      </Stack>
    </ChartPanel>
  );
};

export default ReactiveList;
