import { getInstanceByDom } from 'echarts/core';
import { within } from 'storybook/test';

export const getReactiveRef = (
  canvasElement: HTMLElement,
  fieldKey: string
) => {
  const canvas = within(canvasElement);
  const fieldRef = canvas.getByTestId(fieldKey);
  const submitRef = canvas.getByTestId('submit');
  const resultRef = canvas.getByTestId<HTMLTextAreaElement>('form-result');
  return { fieldRef, submitRef, resultRef };
};

export const getChartRef = (canvasElement: HTMLElement, chartKey: string) => {
  const canvas = within(canvasElement);
  const chartRef = canvas.getByTestId(chartKey);
  const resultRef = canvas.getByTestId<HTMLTextAreaElement>('chart-result');
  return { chartRef, resultRef };
};

/**
 * The ECharts instance of a chart, for a test to read or to drive: the chart is
 * drawn on a canvas, which has no element for its bars or its slider.
 */
export const getChartInstance = (chartRef: HTMLElement) => {
  const container = chartRef.querySelector<HTMLElement>('[_echarts_instance_]');
  const instance = container && getInstanceByDom(container);
  if (!instance) throw new Error('No chart is drawn');
  return instance;
};
