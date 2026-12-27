import HMChart, { ECOption } from '@/molecules/hm-chart';
import {
  getPaletteColor,
  getSurfaceColor
} from '@/molecules/hm-chart/hm-chart.util';
import { Box, useComputedColorScheme, useMantineTheme } from '@mantine/core';
import { useElementSize } from '@mantine/hooks';
import { PieChart } from 'echarts/charts';
import * as echarts from 'echarts/core';
import { ECElementEvent } from 'echarts/core';
import { FC, useCallback, useMemo } from 'react';
import { IReactiveChart } from '../types';
import {
  ChartContainer,
  getFormatError,
  getNamedSums,
  getValueFormatter,
  INamedSum,
  mergeChartOptions,
  useChartNames,
  useChartRows
} from '../utils';
import {
  getLegendHeight,
  getPiePlace,
  getTotalSize
} from './reactive-pie-chart.util';
import { PieChartCustomProps } from './types';

echarts.use([PieChart]);

const getTotal = (slices: INamedSum[]) =>
  slices.reduce((sum, { value }) => sum + (value ?? 0), 0);

const mergeSlices = (slices: INamedSum[]): INamedSum => ({
  ...slices[0],
  value: getTotal(slices),
  rows: slices.flatMap(({ rows }) => rows)
});

const ReactivePieChart: FC<IReactiveChart<PieChartCustomProps>> = (props) => {
  const {
    chartKey,
    dataKey,
    title,
    options,
    data,
    allData = data,
    loading,
    filtersForm,
    withCard,
    onChartClick,
    customProps
  } = props;

  const { hidden, nameKey, valueKey, donut, colors, format, hide, top } =
    customProps;
  const theme = useMantineTheme();
  const colorScheme = useComputedColorScheme('light');
  const { ref, width, height } = useElementSize();
  const { rows, flatRows } = useChartRows({ data, dataKey });
  const {
    hidden: hiddenNames,
    getDrawn,
    getColors,
    getSelected,
    onLegendSelect
  } = useChartNames({
    hide,
    filtersForm,
    data: allData,
    dataKey,
    nameKey,
    valueKey,
    top
  });
  const error = getFormatError([format]);
  const slices = useMemo(
    () =>
      getDrawn(
        getNamedSums({ rows, flatRows, nameKey, valueKey }),
        mergeSlices
      ),
    [rows, flatRows, nameKey, valueKey, getDrawn]
  );
  // A donut shows in its middle the total of what the ring shows.
  const shown = slices.filter(({ name }) => !hiddenNames.includes(name));
  const total =
    donut && !error ? getValueFormatter(format)(getTotal(shown)) : '';
  const { y, outer, inner } = getPiePlace({
    width,
    height,
    legendHeight: getLegendHeight({
      names: slices.map(({ name }) => name),
      fontFamily: theme.fontFamily,
      width
    })
  });
  const totalSize = getTotalSize(total, inner);

  const option = useMemo(() => {
    // The error card replaces the chart.
    if (error) return {};
    const names = slices.map(({ name }) => name);
    const nameColors = getColors(names);
    const chartOption: ECOption = {
      dataset: {
        source: slices.map(({ name, value }) => ({
          [nameKey]: name,
          [valueKey]: value
        })),
        dimensions: [nameKey, valueKey]
      },
      tooltip: { trigger: 'item' },
      legend: {
        top: 0,
        right: 0,
        icon: 'circle',
        itemWidth: 8,
        itemHeight: 8,
        selected: getSelected(names)
      },
      title: total
        ? {
            text: total,
            left: '50%',
            top: y,
            textAlign: 'center',
            textVerticalAlign: 'middle',
            textStyle: { fontSize: totalSize, fontWeight: 600 }
          }
        : undefined,
      series: [
        {
          type: 'pie',
          // The one series keeps its id across updates, so the slices move to
          // their new values (see getSeriesIds).
          id: 'slices',
          center: ['50%', y],
          radius: donut ? [inner, outer] : outer,
          // The legend and the tooltip already name each slice.
          label: { show: false },
          itemStyle: {
            // Slices are split by a 2px gap in the card's color.
            borderColor: getSurfaceColor(theme, colorScheme),
            borderWidth: 2,
            borderRadius: 4,
            // A slice named in `colors` wears that palette, for a status.
            color: ({ name }: { name: string }) =>
              colors?.[name]
                ? getPaletteColor(theme, colors[name], colorScheme)
                : nameColors[name]
          },
          encode: { itemName: nameKey, value: valueKey },
          ...(format && {
            tooltip: { valueFormatter: getValueFormatter(format) }
          })
        }
      ]
    };

    return mergeChartOptions(chartOption, options);
  }, [
    error,
    slices,
    getColors,
    getSelected,
    nameKey,
    valueKey,
    donut,
    total,
    totalSize,
    y,
    outer,
    inner,
    colors,
    format,
    options,
    theme,
    colorScheme
  ]);

  const handleClick = useCallback(
    (event: ECElementEvent) => {
      if (onChartClick) {
        const { rows: sliceRows } = slices[event.dataIndex];
        onChartClick({ chartKey, row: sliceRows[0], rows: sliceRows, event });
      }
    },
    [chartKey, onChartClick, slices]
  );

  return (
    <ChartContainer
      chartKey={chartKey}
      title={title}
      withCard={withCard}
      hidden={hidden}
      loading={loading}
      isEmpty={flatRows.length === 0}
      error={error}>
      <Box ref={ref} h="100%">
        <HMChart
          option={option}
          loading={loading}
          onClick={handleClick}
          onLegendSelect={onLegendSelect}
          style={{ height: '100%' }}
        />
      </Box>
    </ChartContainer>
  );
};

export default ReactivePieChart;
