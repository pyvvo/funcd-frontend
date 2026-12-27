import HMChart, { ECOption } from '@/molecules/hm-chart';
import {
  getPaletteColor,
  getSurfaceColor
} from '@/molecules/hm-chart/hm-chart.util';
import { useComputedColorScheme, useMantineTheme } from '@mantine/core';
import { BarChart, BarSeriesOption } from 'echarts/charts';
import * as echarts from 'echarts/core';
import { ECElementEvent } from 'echarts/core';
import { FC, useCallback, useMemo } from 'react';
import { IChartSeries, IReactiveChart } from '../types';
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
import { getChartPivot, mergePivotSeries } from './reactive-bar-chart.util';
import { BarChartCustomProps } from './types';

echarts.use([BarChart]);

const ReactiveBarChart: FC<IReactiveChart<BarChartCustomProps>> = (props) => {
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

  const {
    hidden,
    xKey,
    series,
    stacked,
    horizontal,
    splitBy,
    xValues,
    range,
    hide,
    top
  } = customProps;
  const theme = useMantineTheme();
  const colorScheme = useComputedColorScheme('light');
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
    nameKey: splitBy,
    valueKey: series[0]?.key,
    emptyName: series[0]?.name,
    top
  });
  const error =
    splitBy && series.length !== 1
      ? `A chart split by "${splitBy}" takes one series, not ${series.length}`
      : getFormatError(series.map(({ format }) => format));
  // `splitBy` and `xValues` draw sums per x value instead of the rows.
  const pivot = useMemo(
    () =>
      !error && (splitBy || xValues)
        ? getChartPivot({ rows, flatRows, xKey, series, splitBy, xValues })
        : undefined,
    [error, rows, flatRows, xKey, series, splitBy, xValues]
  );
  const keyType = getChartAxisType(flatRows, xKey);
  // Bars sit on categories, even when the keys are numbers, and listed x
  // values stay categories even when they are dates.
  const axisType = keyType === 'value' || xValues ? 'category' : keyType;
  const xs = useMemo(
    () => pivot?.[0].data.map(([x]) => x) ?? getXValues(flatRows, xKey),
    [pivot, flatRows, xKey]
  );
  const { zoom, onZoom } = useChartRange({ range, filtersForm, xs, axisType });
  const withRange = Boolean(range);
  const drawnPivot = useMemo(
    () => (pivot && splitBy ? getDrawn(pivot, mergePivotSeries) : pivot),
    [pivot, splitBy, getDrawn]
  );

  const option = useMemo(() => {
    // The error card replaces the chart.
    if (error) return {};
    const categoryAxis = {
      type: axisType,
      ...(withRange && axisType === 'category' && { axisLabel: rangeAxisLabel })
    };
    const valueFormat = series[0]?.format;
    const valueAxis = {
      type: 'value' as const,
      ...(valueFormat && { axisLabel: getValueAxisLabel(valueFormat) })
    };
    // Bars round their data end only: the top of a column or the right end
    // of a horizontal bar, and in a stack only the last segment.
    const dataEnd = horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0];
    const surface = getSurfaceColor(theme, colorScheme);
    const barSeries: IChartSeries[] = drawnPivot ?? series;
    const names = barSeries.map(({ name }) => name);
    const nameColors = splitBy ? getColors(names) : {};
    const lastShown = names.reduce(
      (last, name, index) => (hiddenNames.includes(name) ? last : index),
      -1
    );
    // The split values change with the rows, and ECharts leaves a series that it
    // already draws where it was: after its place, each one is drawn in order.
    const seriesIds = splitBy
      ? names.map((_, index) => String(index))
      : getSeriesIds(barSeries.map(({ key }) => key));
    const chartOption: ECOption = {
      // A pivot's series carry their own [x value, sum] pairs, and the axis
      // collects its categories from them. Categories set on the axis would
      // outlive an update, since HMChart merges axes, and would turn the
      // numbers of a dataset's x values into category indexes.
      ...(!drawnPivot && {
        dataset: {
          source: flatRows,
          dimensions: [xKey, ...series.map(({ key }) => key)]
        }
      }),
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: {
        type: 'scroll',
        show: barSeries.length > 1,
        top: 0,
        right: 0,
        icon: 'roundRect',
        itemWidth: 10,
        itemHeight: 10,
        selected: getSelected(names)
      },
      // ECharts keeps the axis labels inside the chart, so small margins are
      // enough; the top one leaves room for the legend.
      grid: {
        top: barSeries.length > 1 ? 36 : 16,
        right: withRange && horizontal ? rangeMargin.right : 16,
        bottom: withRange && !horizontal ? rangeMargin.bottom : 16,
        left: 16
      },
      ...(withRange && {
        dataZoom: [
          // One name of a split chart doesn't stand for the whole.
          getRangeSlider({ xs, axisType, horizontal, withShadow: !splitBy })
        ]
      }),
      xAxis: horizontal ? valueAxis : categoryAxis,
      yAxis: horizontal ? categoryAxis : valueAxis,
      series: barSeries.map(
        ({ key, name, color, format }, index): BarSeriesOption => ({
          type: 'bar',
          id: seriesIds[index],
          name,
          stack: stacked ? 'total' : undefined,
          barMaxWidth: 24,
          ...(drawnPivot
            ? {
                data: drawnPivot[index].data,
                encode: horizontal ? { x: 1, y: 0 } : { x: 0, y: 1 }
              }
            : {
                encode: horizontal ? { x: key, y: xKey } : { x: xKey, y: key }
              }),
          itemStyle: {
            ...(color && { color: getPaletteColor(theme, color, colorScheme) }),
            ...(nameColors[name] && { color: nameColors[name] }),
            borderRadius: !stacked || index === lastShown ? dataEnd : 0,
            // Stacked segments are split by a 2px gap in the card's color.
            ...(stacked && { borderColor: surface, borderWidth: 1 })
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
    drawnPivot,
    hiddenNames,
    getColors,
    getSelected,
    flatRows,
    xKey,
    axisType,
    xs,
    series,
    splitBy,
    stacked,
    horizontal,
    withRange,
    options,
    theme,
    colorScheme
  ]);

  const handleClick = useCallback(
    (event: ECElementEvent) => {
      if (onChartClick) {
        // A pivot's bar adds up rows.
        const barRows = drawnPivot
          ? drawnPivot[event.seriesIndex ?? 0].rows[event.dataIndex]
          : [rows[event.dataIndex]];
        onChartClick({ chartKey, row: barRows[0], rows: barRows, event });
      }
    },
    [chartKey, onChartClick, drawnPivot, rows]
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

export default ReactiveBarChart;
