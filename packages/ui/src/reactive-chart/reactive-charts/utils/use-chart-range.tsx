import { IChartZoom } from '@/molecules/hm-chart';
import { FormProps, JSONData } from '@/types';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChartRangeType, IChartControl } from '../types';
import {
  ChartXType,
  getRangeZoom,
  getZoomRange,
  IRangeAxis,
  isSameRange
} from './chart-range.util';
import { useChartControl } from './use-chart-control';

interface IUseChartRange extends IRangeAxis {
  /** The chart's `range` prop */
  range?: IChartControl;
  filtersForm?: FormProps<JSONData>;
}

interface IShownRange {
  range: ChartRangeType | null;
  xs: ChartXType[];
}

/**
 * Ties the slider of a chart's `range` to its value in the form: `zoom` and
 * `onZoom` go to `HMChart`.
 */
export const useChartRange = (params: IUseChartRange) => {
  const { range, filtersForm, xs, axisType } = params;
  const withRange = Boolean(range);
  const { value, setValue } = useChartControl<ChartRangeType>({
    control: range,
    filtersForm
  });
  // The range that the slider shows, and over which x values: the last one
  // that the reader gave it, or that it was moved to.
  const [shown, setShown] = useState<IShownRange>();
  const isShown = shown?.xs === xs && isSameRange(value, shown.range);

  // Only another range moves the slider: the reader's own would disturb their
  // drag. Null is the whole axis.
  const zoom = useMemo(() => {
    if (!withRange || isShown) return undefined;
    return (value && getRangeZoom(value, { xs, axisType })) ?? null;
  }, [withRange, isShown, value, xs, axisType]);

  // Not in a layout effect: `useWatch` subscribes in one, so a component above
  // would miss a value written there.
  useEffect(() => {
    if (zoom === undefined) return;
    // Rows that hold none of the range, such as another year's, end it.
    const isEnded = Boolean(value) && zoom === null && xs.length > 0;
    if (isEnded) setValue(null);
    setShown({ range: isEnded || !value ? null : value, xs });
  }, [zoom, value, xs, setValue]);

  const handleZoom = useCallback(
    (next: IChartZoom) => {
      const kept = getZoomRange(next, { xs, axisType });
      if (kept === undefined) return;
      setShown({ range: kept, xs });
      setValue(kept);
    },
    [xs, axisType, setValue]
  );

  return { zoom, onZoom: withRange ? handleZoom : undefined };
};
