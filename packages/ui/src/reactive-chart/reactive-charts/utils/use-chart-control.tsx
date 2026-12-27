import { FormProps, JSONData } from '@/types';
import { useCallback } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { IChartControl } from '../types';

export interface IUseChartControl {
  /** The control's custom prop */
  control?: IChartControl;
  filtersForm?: FormProps<JSONData>;
}

// Key of the value in the chart's own form
const ownKey = 'value';

/**
 * The value of a chart's control, as `Controller` gives a field's: read from
 * the dashboard's form and written to it. The chart keeps the value for itself
 * when it is drawn without a form, or when its meta doesn't name the control.
 */
export const useChartControl = <TValue,>(params: IUseChartControl) => {
  const { control, filtersForm } = params;
  const ownForm = useForm<JSONData>();
  const form = control && filtersForm ? filtersForm : ownForm;
  const fieldKey = control?.fieldKey ?? ownKey;
  const value = useWatch({ control: form.control, name: fieldKey }) as
    | TValue
    | null
    | undefined;

  const setValue = useCallback(
    (next: TValue | null) => form.setValue(fieldKey, next),
    [form, fieldKey]
  );

  return { value, setValue };
};
