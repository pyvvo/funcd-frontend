import {
  getMutedColor,
  getSeriesColors
} from '@/molecules/hm-chart/hm-chart.util';
import { FormProps, JSONData } from '@/types';
import { useComputedColorScheme, useMantineTheme } from '@mantine/core';
import { useCallback, useEffect, useMemo } from 'react';
import { ChartHiddenType, IChartControl } from '../types';
import {
  getDrawnItems,
  getNameColors,
  getNamedSums,
  getNamePlaces,
  INamedItem,
  othersName
} from './chart-names.util';
import { useChartControl } from './use-chart-control';
import { useChartRows } from './use-chart-rows';

interface IUseChartNames {
  /** The chart's `hide` prop */
  hide?: IChartControl;
  filtersForm?: FormProps<JSONData>;
  /** The chart's `allData` */
  data: JSONData;
  dataKey: string;
  /** Row key of the names, for a chart that takes them from its rows */
  nameKey?: string;
  /** Row key of the values that give the names their sizes */
  valueKey?: string;
  /** Name of the rows whose name is empty */
  emptyName?: string;
  top?: number;
}

const noNames: string[] = [];

/**
 * The names that a chart's legend shows: those that the reader hides, and the
 * place and the color of each. `getDrawn` gives what the chart draws of its
 * items, `getSelected` the legend's `selected`, and `onLegendSelect` goes to
 * `HMChart`.
 */
export const useChartNames = (params: IUseChartNames) => {
  const { hide, filtersForm, data, dataKey } = params;
  const { nameKey, valueKey, emptyName, top } = params;
  const theme = useMantineTheme();
  const colorScheme = useComputedColorScheme('light');
  const { rows, flatRows } = useChartRows({ data, dataKey });
  const { value, setValue } = useChartControl<ChartHiddenType>({
    control: hide,
    filtersForm
  });
  const hidden = value?.hidden ?? noNames;
  const places = useMemo(
    () =>
      getNamePlaces(
        nameKey && valueKey
          ? getNamedSums({ rows, flatRows, nameKey, valueKey, emptyName })
          : [],
        top
      ),
    [rows, flatRows, nameKey, valueKey, emptyName, top]
  );

  // `Others` is no row's name: for the charts that follow the hidden names, the
  // form also holds those that it stands for.
  const { rest } = places;
  const isOthersHidden = hidden.includes(othersName);
  const isOthersKnown = Boolean(value?.others);
  useEffect(() => {
    if (top && isOthersHidden) setValue({ hidden, others: rest });
    // Not each time that the form's value changes: two charts with other rows
    // would correct each other forever.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [top, rest, isOthersHidden, isOthersKnown]);

  const getDrawn = useCallback(
    <TItem extends INamedItem>(
      items: TItem[],
      merge: (items: TItem[]) => TItem
    ) => getDrawnItems({ items, places, hidden, merge }),
    [places, hidden]
  );

  const getColors = useCallback(
    (drawn: string[]) =>
      getNameColors({
        places,
        drawn,
        top,
        colors: getSeriesColors(theme, colorScheme),
        mutedColor: getMutedColor(theme, colorScheme)
      }),
    [places, top, theme, colorScheme]
  );

  const getSelected = useCallback(
    (names: string[]) =>
      Object.fromEntries(names.map((name) => [name, !hidden.includes(name)])),
    [hidden]
  );

  // A hidden name that the legend lacks, as the rows of another year may, stays
  // hidden.
  const handleLegendSelect = useCallback(
    (selected: Record<string, boolean>) =>
      setValue({
        hidden: [
          ...hidden.filter((name) => !(name in selected)),
          ...Object.keys(selected).filter((name) => !selected[name])
        ]
      }),
    [hidden, setValue]
  );

  return {
    hidden,
    getDrawn,
    getColors,
    getSelected,
    onLegendSelect: handleLegendSelect
  };
};
