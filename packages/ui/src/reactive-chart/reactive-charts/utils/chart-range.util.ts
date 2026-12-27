import { IChartZoom } from '@/molecules/hm-chart';
import { JSONData } from '@/types';
import { time } from 'echarts/core';
import { ChartRangeType } from '../types';
import { ChartAxisType } from './chart-option.util';

export type ChartXType = string | number;

export interface IRangeAxis {
  /** The distinct x values; a category axis' in its order */
  xs: ChartXType[];
  axisType: ChartAxisType;
}

const sliderSize = 28;

/**
 * Margins of the grid on the slider's side: the slider and a gap, with the
 * axis labels between them when it is under the chart
 */
export const rangeMargin = { right: sliderSize + 16, bottom: sliderSize + 32 };

/**
 * Both ends of a range of categories always have their label on the axis, and a
 * label that would touch theirs gives way. A time or a value axis labels its
 * own round values.
 */
export const rangeAxisLabel = {
  showMinLabel: true,
  showMaxLabel: true,
  hideOverlap: true
};

/** The distinct x values of the rows, in the order a category axis collects them */
export const getXValues = (flatRows: JSONData[], xKey: string) => [
  ...new Set(flatRows.map((row) => row[xKey] as ChartXType))
];

export const isSameRange = (
  range?: ChartRangeType | null,
  other?: ChartRangeType | null
) => range?.from === other?.from && range?.to === other?.to;

// Where an x value stands on a time or a value axis
const getPlace = (x: ChartXType, axisType: ChartAxisType) =>
  axisType === 'time' ? time.parse(x).getTime() : Number(x);

// Where each x value stands: a category at its position
const getPlaces = ({ xs, axisType }: IRangeAxis) =>
  axisType === 'category'
    ? xs.map((_, index) => index)
    : xs.map((x) => getPlace(x, axisType));

// The largest gap between two neighbors on a time or a value axis
const getLargestGap = (axis: IRangeAxis) =>
  getPlaces(axis)
    .sort((a, b) => a - b)
    .reduce(
      (gap, place, index, sorted) =>
        index === 0 ? gap : Math.max(gap, place - sorted[index - 1]),
      0
    );

interface IRangeSlider extends IRangeAxis {
  horizontal?: boolean;
  /** Draws the first series small along the slider, true by default */
  withShadow?: boolean;
}

/** The slider of a chart's `range`: under the x axis, or beside horizontal bars */
export const getRangeSlider = (params: IRangeSlider) => {
  const { horizontal, withShadow = true, ...axis } = params;
  return {
    type: 'slider' as const,
    // HMChart replaces the sliders on each update, and ECharts keeps the place
    // of one whose id it already draws.
    id: horizontal ? 'range-y' : 'range-x',
    // Without the brush, dragging the part between the ends moves it whole.
    brushSelect: false,
    showDetail: false,
    showDataShadow: withShadow,
    // The ends stand on categories, but anywhere on the other axes: this far
    // apart, they always have an x value between them.
    minValueSpan: axis.axisType === 'category' ? 0 : getLargestGap(axis),
    ...(horizontal
      ? { yAxisIndex: 0, right: 0, width: sliderSize }
      : { xAxisIndex: 0, bottom: 0, height: sliderSize })
  };
};

// Where a range's ends stand. Rows may lack an end, such as a month without
// expenses: the nearest category inside the range, compared as text or as a
// number, then stands for it.
const getEnds = (range: ChartRangeType, axis: IRangeAxis): IChartZoom => {
  const { from, to } = range;
  const { xs, axisType } = axis;
  if (axisType !== 'category') {
    return {
      startValue: getPlace(from, axisType),
      endValue: getPlace(to, axisType)
    };
  }
  const countBefore = (end: ChartXType) => xs.filter((x) => x < end).length;
  return {
    startValue: xs.includes(from) ? xs.indexOf(from) : countBefore(from),
    endValue: xs.includes(to) ? xs.indexOf(to) : countBefore(to) - 1
  };
};

/**
 * Where the slider's ends stand for a range, or undefined when it holds none
 * of the x values
 */
export const getRangeZoom = (range: ChartRangeType, axis: IRangeAxis) => {
  const zoom = getEnds(range, axis);
  const isFound = getPlaces(axis).some(
    (place) => place >= zoom.startValue && place <= zoom.endValue
  );
  return isFound ? zoom : undefined;
};

/**
 * The first and the last x values between the slider's ends: null when it
 * keeps them all, undefined when it stands between two of them
 */
export const getZoomRange = (
  zoom: IChartZoom,
  axis: IRangeAxis
): ChartRangeType | null | undefined => {
  const { xs } = axis;
  const { startValue, endValue } = zoom;
  const kept = getPlaces(axis)
    .map((place, index) => ({ place, x: xs[index] }))
    .filter(({ place }) => place >= startValue && place <= endValue)
    .sort((a, b) => a.place - b.place);
  if (kept.length === 0) return undefined;
  if (kept.length === xs.length) return null;
  return { from: kept[0].x, to: kept[kept.length - 1].x };
};
