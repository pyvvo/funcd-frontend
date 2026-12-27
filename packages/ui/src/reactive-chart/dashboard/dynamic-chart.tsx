import { FormProps, JSONData } from '@/types';
import { getValuePath } from '@/utils';
import { FC, useDeferredValue, useMemo } from 'react';
import { useWatch } from 'react-hook-form';
import ChartBuilder from '../chart-builder';
import { IChartClickParams, IChartFilter } from '../reactive-charts/types';
import {
  ChartContainer,
  getKeptData,
  getSingleValues
} from '../reactive-charts/utils';
import { IDynamicChartMeta } from './types';

const noFilters: IChartFilter[] = [];

export interface IDynamicChart {
  chart: IDynamicChartMeta;
  data: JSONData;
  loading?: boolean;
  /** The dashboard's form: its filter bar's values and its charts' controls' */
  filtersForm: FormProps<JSONData>;
  withCard?: boolean;
  onChartClick?: (params: IChartClickParams) => void;
}

const DynamicChart: FC<IDynamicChart> = (props) => {
  const { chart, data, loading, filtersForm, withCard, onChartClick } = props;
  const {
    chartKey,
    dataKey,
    title,
    type,
    options,
    customProps,
    filteredBy = noFilters
  } = chart;
  const RenderChart = useMemo(() => ChartBuilder.getChart(type), [type]);
  const followedKeys = useMemo(
    () => filteredBy.map(({ fieldKey }) => fieldKey),
    [filteredBy]
  );
  const values = useWatch({
    control: filtersForm.control,
    name: followedKeys
  });
  const kept = useMemo(() => {
    const params = { data, dataKey, filteredBy };
    return {
      data: getKeptData({ ...params, values }),
      allData: getKeptData({ ...params, values: getSingleValues(values) })
    };
  }, [data, dataKey, filteredBy, values]);
  // A chart that follows others is drawn right after them. New rows, such as
  // another year's, may end the range that it follows: it then goes straight
  // to its new rows, without an instant where the range keeps none.
  const following = useDeferredValue(kept);
  const drawn = filteredBy.length > 0 ? following : { data, allData: data };

  // A saved meta can be stale: check what a widget can't draw before
  // rendering it, and show an error card instead of crashing the dashboard.
  let error: string | undefined;
  if (!RenderChart) {
    error = `Unknown chart type "${type}"`;
  } else if (!customProps) {
    error = 'Missing custom props';
  } else if (
    !loading &&
    !Array.isArray(getValuePath(dataKey.split('.'), data))
  ) {
    error = `No rows at "${dataKey}"`;
  }

  if (!RenderChart || error) {
    return (
      <ChartContainer
        chartKey={chartKey}
        title={title}
        withCard={withCard}
        error={error}
      />
    );
  }

  return (
    <RenderChart
      chartKey={chartKey}
      dataKey={dataKey}
      title={title}
      options={options}
      data={drawn.data}
      allData={drawn.allData}
      loading={loading}
      filtersForm={filtersForm}
      withCard={withCard}
      onChartClick={onChartClick}
      customProps={customProps}
    />
  );
};

export default DynamicChart;
