import DynamicField from '@/reactive-form/form/dynamic-field';
import { IReactiveFieldMeta } from '@/reactive-form/form/types';
import { FormProps, JSONData } from '@/types';
import { Box, Stack } from '@mantine/core';
import { useForm } from 'react-hook-form';
import LayoutGrid from '../dashboard-layout/layout-grid';
import LayoutGridItem from '../dashboard-layout/layout-grid-item';
import { IChartClickParams } from '../reactive-charts/types';
import ChartGroup from './chart-group';
import ChartViews from './chart-views';
import DynamicChart from './dynamic-chart';
import styles from './reactive-dashboard.module.css';
import { IReactiveChartMeta } from './types';

export interface IDashboardFilters<TFilterValues extends JSONData> {
  /**
   * The bar's fields, as ReactiveForm takes them. Without a field no bar shows,
   * and the form still holds the values of the charts' own controls.
   */
  meta: IReactiveFieldMeta<TFilterValues>[];
  /**
   * The form that holds the filters' values: the caller watches it and passes
   * the rows that the values keep as `data`. The charts' own controls, such as
   * a bar chart's `range`, keep their values in it too, under their
   * `fieldKey`: to load rows again, watch the filters' keys alone.
   */
  form: FormProps<TFilterValues>;
}

export interface IReactiveDashboard<
  TChartData extends JSONData,
  TFilterValues extends JSONData = JSONData
> {
  meta: IReactiveChartMeta<TChartData>[];
  data: TChartData;
  loading?: boolean;
  /** Height of one layout row, in pixels */
  rowHeight?: number;
  /** A bar of filters above the charts, which every chart follows */
  filters?: IDashboardFilters<TFilterValues>;
  onChartClick?: (params: IChartClickParams) => void;
}

const ReactiveDashboard = <
  TChartData extends JSONData,
  TFilterValues extends JSONData = JSONData
>(
  props: IReactiveDashboard<TChartData, TFilterValues>
) => {
  const { meta, data, loading, rowHeight, filters, onChartClick } = props;
  // Without a filter bar, the charts share their controls' values all the same.
  const ownForm = useForm<TFilterValues>();
  const filtersForm = filters?.form ?? ownForm;
  const filterFields = filters?.meta.flatMap(({ fields }) => fields) ?? [];
  const chartProps = {
    data,
    loading,
    filtersForm: filtersForm as FormProps<JSONData>,
    onChartClick
  };

  return (
    <Stack gap="xl">
      {filters && filterFields.length > 0 && (
        <Box className={styles.filters} data-testid="dashboard-filters">
          {filterFields.map((field) => (
            <Box key={field.fieldKey} className={styles.filter}>
              <DynamicField
                field={field}
                form={filters.form}
                errors={filters.form.formState.errors}
              />
            </Box>
          ))}
        </Box>
      )}
      {meta.map(({ groupKey, name, charts }) => (
        <ChartGroup
          key={groupKey}
          name={name}
          component={<LayoutGrid rowHeight={rowHeight} />}>
          {charts.map((chart) => (
            <LayoutGridItem key={chart.chartKey} layout={chart.layout}>
              {'views' in chart ? (
                <ChartViews chart={chart} {...chartProps} />
              ) : (
                <DynamicChart chart={chart} {...chartProps} />
              )}
            </LayoutGridItem>
          ))}
        </ChartGroup>
      ))}
    </Stack>
  );
};

export default ReactiveDashboard;
