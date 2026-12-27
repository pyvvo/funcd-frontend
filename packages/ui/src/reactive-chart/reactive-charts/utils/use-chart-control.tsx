import { FormProps, JSONData } from '@/types';
import { useCallback } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { IChartControl } from '../types';

export interface IUseChartControl {
  /** The control's custom prop, undefined while the chart doesn't use it */
  control?: IChartControl;
  filtersForm?: FormProps<JSONData>;
}

/**
 * The value of a chart's control, as `Controller` gives a field's: read from
 * the dashboard's form and written to it, or to the chart's own form when it
 * is drawn without one.
 */
export const useChartControl = <TValue,>(params: IUseChartControl) => {
  const { control, filtersForm } = params;
  const fieldKey = control?.fieldKey;
  const ownForm = useForm<JSONData>();
  const form = filtersForm ?? ownForm;
  const watched = useWatch({
    control: form.control,
    name: fieldKey ?? '',
    disabled: !fieldKey
  }) as TValue | null | undefined;

  const setValue = useCallback(
    (value: TValue | null) => {
      if (fieldKey) form.setValue(fieldKey, value);
    },
    [form, fieldKey]
  );

  return { value: fieldKey ? watched : undefined, setValue };
};
