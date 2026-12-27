import { SegmentedControl } from '@mantine/core';
import { FC } from 'react';
import { ChartContainer, useChartControl } from '../reactive-charts/utils';
import styles from './chart-views.module.css';
import DynamicChart, { IDynamicChart } from './dynamic-chart';
import { IDynamicViewsMeta } from './types';

interface IChartViews extends Omit<IDynamicChart, 'chart' | 'withCard'> {
  chart: IDynamicViewsMeta;
}

/**
 * A chart with several views, and the switch that picks one of them. The switch
 * is in the chart's card, where it stays while the view inside changes.
 */
const ChartViews: FC<IChartViews> = (props) => {
  const { chart, filtersForm, ...rest } = props;
  const { chartKey, fieldKey, views } = chart;
  const { value, setValue } = useChartControl<string>({
    control: chart,
    filtersForm
  });
  // A value that names no view, as a saved one may, shows the first one.
  const view = views.find(({ viewKey }) => viewKey === value) ?? views[0];
  const title = view?.title ?? chart.title;

  if (!view) {
    return <ChartContainer chartKey={chartKey} title={title} error="No view" />;
  }

  return (
    <ChartContainer
      chartKey={chartKey}
      title={title}
      rightSection={
        <SegmentedControl
          size="xs"
          maw="100%"
          classNames={{
            control: styles.control,
            innerLabel: styles.innerLabel
          }}
          data={views.map(({ viewKey, label }) => ({ value: viewKey, label }))}
          value={view.viewKey}
          onChange={setValue}
          aria-label={chart.title}
          data-testid={fieldKey}
        />
      }>
      <DynamicChart
        key={view.viewKey}
        chart={{ ...chart, ...view, title }}
        filtersForm={filtersForm}
        withCard={false}
        {...rest}
      />
    </ChartContainer>
  );
};

export default ChartViews;
