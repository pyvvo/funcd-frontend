/* oxlint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react/require-default-props */
import { useComputedColorScheme, useMantineTheme } from '@mantine/core';
import {
  BarChart,
  // The series types are defined with the SeriesOption suffix
  BarSeriesOption,
  LineChart,
  LineSeriesOption,
  PieChart,
  PieSeriesOption
} from 'echarts/charts';
import {
  DataZoomComponentOption,
  DataZoomSliderComponent,
  // Dataset
  DatasetComponent,
  DatasetComponentOption,
  GridComponent,
  GridComponentOption,
  LegendComponent,
  LegendComponentOption,
  TitleComponent,
  // The component types are defined with the suffix ComponentOption
  TitleComponentOption,
  TooltipComponent,
  TooltipComponentOption,
  // Built-in transform (filter, sort)
  TransformComponent
} from 'echarts/components';
import * as echarts from 'echarts/core';
import {
  ECElementEvent,
  EChartsType,
  SetOptionOpts,
  getInstanceByDom,
  init
} from 'echarts/core';
import { LabelLayout, UniversalTransition } from 'echarts/features';
import { CanvasRenderer } from 'echarts/renderers';
import { CSSProperties, FC, useEffect, useMemo, useRef } from 'react';
import { getChartTheme } from './hm-chart.util';

// Combine an Option type with only required components and charts via ComposeOption
export type ECOption = echarts.ComposeOption<
  | BarSeriesOption
  | LineSeriesOption
  | TitleComponentOption
  | TooltipComponentOption
  | GridComponentOption
  | DatasetComponentOption
  | LegendComponentOption
  | DataZoomComponentOption
  | PieSeriesOption
>;

// Register the required components
echarts.use([
  TitleComponent,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  DataZoomSliderComponent,
  PieChart,
  DatasetComponent,
  TransformComponent,
  BarChart,
  LineChart,
  LabelLayout,
  UniversalTransition,
  CanvasRenderer
]);

// Replace series, datasets and sliders on update, so a series removed from
// `option` disappears from the chart instead of being merged back.
const defaultSettings: SetOptionOpts = {
  replaceMerge: ['series', 'dataset', 'dataZoom']
};

export interface IChartZoom {
  /**
   * The axis value at each end of the slider: a position on a category axis,
   * a number or a timestamp on the others
   */
  startValue: number;
  endValue: number;
}

// The slider's place as ECharts keeps it: in axis values, and in percent
type ZoomStateType = IChartZoom & { start: number; end: number };

const getZoomState = (chart: EChartsType) =>
  (chart.getOption()?.dataZoom as ZoomStateType[] | undefined)?.[0];

export interface IHMChart {
  option: ECOption;
  style?: CSSProperties;
  settings?: SetOptionOpts;
  loading?: boolean;
  /** Forces a color scheme; by default the chart follows Mantine's */
  theme?: 'light' | 'dark';
  /**
   * Moves the option's `dataZoom` slider: to these values, or to the whole
   * axis with null. Undefined leaves it where it is.
   */
  zoom?: IChartZoom | null;
  onClick?: (params: ECElementEvent) => void;
  /**
   * Called when the reader clicks a name in the legend, with whether each name
   * is shown
   */
  onLegendSelect?: (selected: Record<string, boolean>) => void;
  /** Called while the reader moves the option's `dataZoom` slider */
  onZoom?: (zoom: IChartZoom) => void;
}

// @see https://dev.to/manufac/using-apache-echarts-with-react-and-typescript-353k
/**
 * Renders an ECharts `option`. The chart follows the size of its container
 * and the Mantine theme, including the color scheme.
 */
const HMChart: FC<IHMChart> = (props) => {
  const {
    option,
    style,
    settings = defaultSettings,
    loading,
    theme,
    zoom,
    onClick,
    onLegendSelect,
    onZoom
  } = props;
  const chartRef = useRef<HTMLDivElement>(null);
  const mantineTheme = useMantineTheme();
  const computedColorScheme = useComputedColorScheme('light');
  const colorScheme = theme ?? computedColorScheme;

  const chartTheme = useMemo(
    () => getChartTheme(mantineTheme, colorScheme),
    [mantineTheme, colorScheme]
  );

  useEffect(() => {
    if (chartRef.current === null) return;
    const container = chartRef.current;
    const chart = init(container);
    const resizeObserver = new ResizeObserver(() => chart.resize());
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      chart.dispose();
    };
  }, []);

  useEffect(() => {
    if (chartRef.current === null) return;
    const chart = getInstanceByDom(chartRef.current);
    chart?.setOption(option, settings);
  }, [option, settings]);

  // Declared after the option effect on purpose: ECharts ignores `setTheme`
  // until the chart has received an option. A new theme draws the first option
  // that the chart received, so the chart gets its latest one back, and the
  // slider its place.
  useEffect(() => {
    if (chartRef.current === null) return;
    const chart = getInstanceByDom(chartRef.current);
    if (!chart) return;
    const place = getZoomState(chart);
    chart.setTheme(chartTheme);
    chart.setOption(option, settings);
    if (place) {
      const { start, end } = place;
      chart.dispatchAction({ type: 'dataZoom', start, end }, { silent: true });
    }
    // Another option alone goes through the effect above.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [chartTheme]);

  // Declared after the option effect on purpose: new data keeps the slider's
  // share of the axis, not the values that it stood on.
  useEffect(() => {
    if (chartRef.current === null || zoom === undefined) return;
    const chart = getInstanceByDom(chartRef.current);
    chart?.dispatchAction(
      { type: 'dataZoom', ...(zoom ?? { start: 0, end: 100 }) },
      { silent: true }
    );
  }, [zoom]);

  useEffect(() => {
    if (chartRef.current === null) return;
    const chart = getInstanceByDom(chartRef.current);
    if (!chart) return;
    if (loading) {
      chart.showLoading();
    } else {
      chart.hideLoading();
    }
  }, [loading]);

  useEffect(() => {
    if (chartRef.current === null || !onClick) return;
    const chart = getInstanceByDom(chartRef.current);
    if (!chart) return;
    chart.on('click', onClick);

    return () => {
      // On unmount the chart is already disposed by the effect above.
      if (!chart.isDisposed()) chart.off('click', onClick);
    };
  }, [onClick]);

  useEffect(() => {
    if (chartRef.current === null || !onLegendSelect) return;
    const chart = getInstanceByDom(chartRef.current);
    if (!chart) return;
    const handleLegendSelect = (event: unknown) =>
      onLegendSelect((event as { selected: Record<string, boolean> }).selected);
    chart.on('legendselectchanged', handleLegendSelect);

    return () => {
      if (!chart.isDisposed()) {
        chart.off('legendselectchanged', handleLegendSelect);
      }
    };
  }, [onLegendSelect]);

  useEffect(() => {
    if (chartRef.current === null || !onZoom) return;
    const chart = getInstanceByDom(chartRef.current);
    if (!chart) return;
    const handleZoom = () => {
      const place = getZoomState(chart);
      if (!place) return;
      const { startValue, endValue } = place;
      onZoom({ startValue, endValue });
    };
    chart.on('datazoom', handleZoom);

    return () => {
      if (!chart.isDisposed()) chart.off('datazoom', handleZoom);
    };
  }, [onZoom]);

  return (
    <div ref={chartRef} style={{ width: '100%', height: '100px', ...style }} />
  );
};

export default HMChart;
