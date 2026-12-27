import HMChart, { ECOption } from '@/molecules/hm-chart';
import {
  getPaletteColor,
  getSeriesColors,
  getSurfaceColor
} from '@/molecules/hm-chart/hm-chart.util';
import { JSONData } from '@/types';
import { useComputedColorScheme, useMantineTheme } from '@mantine/core';
import { PieChart } from 'echarts/charts';
import * as echarts from 'echarts/core';
import { ECElementEvent } from 'echarts/core';
import { FC, useCallback, useMemo } from 'react';
import { IReactiveChart } from '../types';
import {
  ChartContainer,
  getChartNumber,
  getFormatError,
  getValueFormatter,
  mergeChartOptions,
  useChartRows
} from '../utils';
import { PieChartCustomProps } from './types';

echarts.use([PieChart]);

interface ISlice {
  name: unknown;
  /** The sum of its rows' values, null when none of them has one */
  value: number | null;
  /** Its first row, as it is in `data` */
  row: JSONData;
}

const ReactivePieChart: FC<IReactiveChart<PieChartCustomProps>> = (props) => {
  const {
    chartKey,
    dataKey,
    title,
    options,
    data,
    loading,
    onChartClick,
    customProps
  } = props;

  const { hidden, nameKey, valueKey, donut, colors, format } = customProps;
  const theme = useMantineTheme();
  const colorScheme = useComputedColorScheme('light');
  const { rows, flatRows } = useChartRows({ data, dataKey });
  const error = getFormatError([format]);
  // One slice per name, in the order in which the names first appear
  const slices = useMemo(() => {
    const byName = new Map<unknown, ISlice>();
    flatRows.forEach((flatRow, index) => {
      const name = flatRow[nameKey];
      const value = getChartNumber(flatRow[valueKey]);
      const slice = byName.get(name) ?? { name, value: null, row: rows[index] };
      if (!Number.isNaN(value)) slice.value = (slice.value ?? 0) + value;
      byName.set(name, slice);
    });
    return [...byName.values()];
  }, [rows, flatRows, nameKey, valueKey]);

  const option = useMemo(() => {
    // The error card replaces the chart.
    if (error) return {};
    const seriesColors = getSeriesColors(theme, colorScheme);
    // Without a format, the same as the total's toLocaleString().
    const formatValue = getValueFormatter(format);
    const total = slices.reduce((sum, { value }) => sum + (value ?? 0), 0);
    const chartOption: ECOption = {
      dataset: {
        source: slices.map(({ name, value }) => ({
          [nameKey]: name,
          [valueKey]: value
        })),
        dimensions: [nameKey, valueKey]
      },
      tooltip: { trigger: 'item' },
      legend: { top: 0, right: 0, icon: 'circle', itemWidth: 8, itemHeight: 8 },
      // A donut shows its total in the middle.
      title: donut
        ? {
            text: formatValue(total),
            left: '50%',
            top: '55%',
            textAlign: 'center',
            textVerticalAlign: 'middle',
            textStyle: { fontSize: 22, fontWeight: 600 }
          }
        : undefined,
      series: [
        {
          type: 'pie',
          // The one series keeps its id across updates, so the slices move to
          // their new values (see getSeriesIds).
          id: 'slices',
          center: ['50%', '55%'],
          radius: donut ? ['50%', '75%'] : '75%',
          // The legend and the tooltip already name each slice.
          label: { show: false },
          itemStyle: {
            // Slices are split by a 2px gap in the card's color.
            borderColor: getSurfaceColor(theme, colorScheme),
            borderWidth: 2,
            borderRadius: 4,
            // A slice named in `colors` wears that palette, for a status.
            ...(colors && {
              color: ({
                name,
                dataIndex
              }: {
                name: string;
                dataIndex: number;
              }) =>
                colors[name]
                  ? getPaletteColor(theme, colors[name], colorScheme)
                  : seriesColors[dataIndex % seriesColors.length]
            })
          },
          encode: { itemName: nameKey, value: valueKey },
          ...(format && { tooltip: { valueFormatter: formatValue } })
        }
      ]
    };

    return mergeChartOptions(chartOption, options);
  }, [
    error,
    slices,
    nameKey,
    valueKey,
    donut,
    colors,
    format,
    options,
    theme,
    colorScheme
  ]);

  const handleClick = useCallback(
    (event: ECElementEvent) => {
      if (onChartClick) {
        onChartClick({ chartKey, row: slices[event.dataIndex].row, event });
      }
    },
    [chartKey, onChartClick, slices]
  );

  return (
    <ChartContainer
      chartKey={chartKey}
      title={title}
      hidden={hidden}
      loading={loading}
      isEmpty={flatRows.length === 0}
      error={error}>
      <HMChart
        option={option}
        loading={loading}
        onClick={handleClick}
        style={{ height: '100%' }}
      />
    </ChartContainer>
  );
};

export default ReactivePieChart;
