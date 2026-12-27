import HMChart, { ECOption } from '@/molecules/hm-chart';
import {
  getPaletteColor,
  getSurfaceColor
} from '@/molecules/hm-chart/hm-chart.util';
import { useComputedColorScheme, useMantineTheme } from '@mantine/core';
import { LineChart, LineSeriesOption } from 'echarts/charts';
import * as echarts from 'echarts/core';
import { ECElementEvent } from 'echarts/core';
import { FC, useCallback, useMemo } from 'react';
import { IReactiveChart } from '../types';
import {
  ChartContainer,
  getChartAxisType,
  getFormatError,
  getRangeSlider,
  getSeriesIds,
  getValueAxisLabel,
  getValueFormatter,
  getXValues,
  mergeChartOptions,
  rangeAxisLabel,
  rangeMargin,
  useChartNames,
  useChartRange,
  useChartRows
} from '../utils';
import { LineChartCustomProps } from './types';

echarts.use([LineChart]);

const ReactiveLineChart: FC<IReactiveChart<LineChartCustomProps>> = (props) => {
  const {
    chartKey,
    dataKey,
    title,
    options,
    data,
    loading,
    filtersForm,
    withCard,
    onChartClick,
    customProps
  } = props;

  const { hidden, xKey, series, smooth, area, range, hide } = customProps;
  const theme = useMantineTheme();
  const colorScheme = useComputedColorScheme('light');
  const { rows, flatRows } = useChartRows({ data, dataKey });
  const error = getFormatError(series.map(({ format }) => format));
  const axisType = getChartAxisType(flatRows, xKey);
  const xs = useMemo(() => getXValues(flatRows, xKey), [flatRows, xKey]);
  const { zoom, onZoom } = useChartRange({ range, filtersForm, xs, axisType });
  const withRange = Boolean(range);
  const { getSelected, onLegendSelect } = useChartNames({
    hide,
    filtersForm,
    data,
    dataKey
  });

  const option = useMemo(() => {
    // The error card replaces the chart.
    if (error) return {};
    const valueFormat = series[0]?.format;
    const seriesIds = getSeriesIds(series.map(({ key }) => key));
    const chartOption: ECOption = {
      dataset: {
        source: flatRows,
        dimensions: [xKey, ...series.map(({ key }) => key)]
      },
      tooltip: { trigger: 'axis', axisPointer: { type: 'line' } },
      legend: {
        type: 'scroll',
        show: series.length > 1,
        top: 0,
        right: 0,
        selected: getSelected(series.map(({ name }) => name))
      },
      // ECharts keeps the axis labels inside the chart, so small margins are
      // enough; the top one leaves room for the legend.
      grid: {
        top: series.length > 1 ? 36 : 16,
        right: 16,
        bottom: withRange ? rangeMargin.bottom : 16,
        left: 16
      },
      ...(withRange && { dataZoom: [getRangeSlider({ xs, axisType })] }),
      xAxis: {
        type: axisType,
        ...(withRange &&
          axisType === 'category' && { axisLabel: rangeAxisLabel })
      },
      yAxis: {
        type: 'value',
        ...(valueFormat && { axisLabel: getValueAxisLabel(valueFormat) })
      },
      series: series.map(
        ({ key, name, color, format }, index): LineSeriesOption => ({
          type: 'line',
          id: seriesIds[index],
          name,
          smooth,
          // Points show on hover only, as 8px dots with a ring in the card's
          // color.
          showSymbol: false,
          symbol: 'circle',
          symbolSize: 8,
          lineStyle: { width: 2, cap: 'round', join: 'round' },
          // A light wash under the line, not a solid block.
          areaStyle: area ? { opacity: 0.1 } : undefined,
          encode: { x: xKey, y: key },
          itemStyle: {
            ...(color && { color: getPaletteColor(theme, color, colorScheme) }),
            borderColor: getSurfaceColor(theme, colorScheme),
            borderWidth: 2
          },
          ...(format && {
            tooltip: { valueFormatter: getValueFormatter(format) }
          })
        })
      )
    };

    return mergeChartOptions(chartOption, options);
  }, [
    error,
    flatRows,
    xKey,
    axisType,
    xs,
    series,
    smooth,
    area,
    withRange,
    getSelected,
    options,
    theme,
    colorScheme
  ]);

  const handleClick = useCallback(
    (event: ECElementEvent) => {
      if (onChartClick) {
        const row = rows[event.dataIndex];
        onChartClick({ chartKey, row, rows: [row], event });
      }
    },
    [chartKey, onChartClick, rows]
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
      <HMChart
        option={option}
        loading={loading}
        zoom={zoom}
        onClick={handleClick}
        onLegendSelect={onLegendSelect}
        onZoom={onZoom}
        style={{ height: '100%' }}
      />
    </ChartContainer>
  );
};

export default ReactiveLineChart;
