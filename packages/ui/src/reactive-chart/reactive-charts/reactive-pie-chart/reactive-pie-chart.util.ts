import { format } from 'echarts/core';

// ECharts' own sizes for a legend, and the space that a mark takes before its
// name: the pie's are 8px wide, with a border
const legendFontSize = 12;
const legendGap = 8;
const legendPadding = 5;
const legendMarkSpace = 15;

// Around the pie, whose slice under the pointer grows
const pieGap = 8;

interface ILegendHeight {
  names: string[];
  fontFamily: string;
  /** The chart's width */
  width: number;
}

/** The height of the pie's legend, whose names go from one line to the next */
export const getLegendHeight = (params: ILegendHeight) => {
  const { names, fontFamily, width } = params;
  const font = `${legendFontSize}px ${fontFamily}`;
  const room = width - 2 * legendPadding;
  const { lines } = names.reduce(
    ({ lines: count, x }, name) => {
      const item = legendMarkSpace + format.getTextRect(name, font).width;
      return x > 0 && x + item > room
        ? { lines: count + 1, x: item + legendGap }
        : { lines: count, x: x + item + legendGap };
    },
    { lines: 1, x: 0 }
  );
  return 2 * legendPadding + lines * (legendFontSize + legendGap) - legendGap;
};

interface IPiePlace {
  /** The chart's size, 0 until it is measured */
  width: number;
  height: number;
  legendHeight: number;
}

/**
 * Where the pie stands under its legend, and how large it is. ECharts draws the
 * one over the other: when a narrow chart gives the legend several lines, the
 * pie goes down, and takes the room that is left.
 */
export const getPiePlace = (params: IPiePlace) => {
  const { width, height, legendHeight } = params;
  if (!width || !height) return { y: '55%', outer: '75%', inner: '50%' };
  const room = (height - legendHeight) / 2 - pieGap;
  const outer = Math.max(Math.min(width * 0.375, height * 0.375, room), 0);
  return {
    y: Math.max(height * 0.55, legendHeight + pieGap + outer),
    outer,
    inner: (outer * 2) / 3
  };
};

/**
 * The font size of a donut's total, from 12 to 22px: it fits in the ring's
 * hole. A digit is 0.56 times as wide as it is high.
 */
export const getTotalSize = (total: string, inner: number | string) => {
  const hole = typeof inner === 'number' ? 2 * inner : 0;
  const fitting = Math.floor((hole * 0.85) / (total.length * 0.56));
  return Math.min(Math.max(fitting, 12), 22);
};
