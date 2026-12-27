import { IChartClickParams, IReactiveChart } from '@/reactive-chart';
import { JSONData } from '@/types';
import { Box, Flex, JsonInput } from '@mantine/core';
import {
  Children,
  cloneElement,
  FC,
  isValidElement,
  ReactElement,
  useState
} from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { IDecoratorParams } from './common';

type ReactiveChart = ReactElement<IReactiveChart<JSONData>>;

interface IReactiveChartWrapper {
  chart: JSONData;
  data: JSONData;
  defaultValues?: JSONData;
  children?: ReactiveChart;
}

const ReactiveChartWrapper: FC<IReactiveChartWrapper> = (props) => {
  const { children, chart, data, defaultValues } = props;
  const [value, setValue] = useState('');
  // A dashboard hands its form to its charts, whose controls keep their values
  // in it.
  const form = useForm<JSONData>({ defaultValues });
  const values = useWatch({ control: form.control });
  const withControl = Object.values((chart.customProps ?? {}) as JSONData).some(
    (prop) => prop?.fieldKey
  );

  const handleChartClick = (params: IChartClickParams) => {
    const { chartKey, row, rows } = params;
    setValue(JSON.stringify({ chartKey, row, rows }));
  };

  const modifiedChildren =
    children &&
    Children.map<any, any>(children, (child) => {
      if (isValidElement(child)) {
        return cloneElement(child as any, {
          args: {
            ...chart,
            data,
            filtersForm: form,
            onChartClick: handleChartClick
          }
        });
      }
      return child;
    });

  return (
    <Flex direction="column" gap="md" style={{ minWidth: '400px' }}>
      <Box h={300}>{modifiedChildren}</Box>
      <JsonInput
        label="Clicked rows"
        placeholder="Click a bar, a point or a slice"
        data-testid="chart-result"
        formatOnBlur
        autosize
        minRows={4}
        value={value}
        onChange={() => {}}
      />
      {withControl && (
        <JsonInput
          label="Form values"
          data-testid="chart-values"
          autosize
          minRows={4}
          value={JSON.stringify(values, null, 2)}
          onChange={() => {}}
        />
      )}
    </Flex>
  );
};

export const ReactiveChartDecorator =
  (data: JSONData, defaultValues?: JSONData) =>
  (Story: IDecoratorParams['Story'], props: IDecoratorParams['props']) => {
    const { args } = props;
    return (
      <ReactiveChartWrapper
        chart={args}
        data={data}
        defaultValues={defaultValues}>
        <Story />
      </ReactiveChartWrapper>
    );
  };
