/* oxlint-disable @typescript-eslint/no-shadow */
import { MantineSpacing } from '@mantine/core';
import { useMemo } from 'react';
import { FormProps, JSONData } from '../../types';
import LayoutFlex from '../form-layout/layout-flex';
import LayoutRow from '../form-layout/layout-row';
import FormGroup from './form-group';
import { IReactiveFieldMeta } from './types';
import DynamicField from './dynamic-field';

export interface IReactiveForm<TFormValues extends JSONData> {
  meta: IReactiveFieldMeta<TFormValues>[];
  form: FormProps<TFormValues>;
  /** Fields one under the other, or side by side as a bar of filters */
  layout?: 'column' | 'row';
  /** Space between the fields of a row, `sm` by default */
  gap?: MantineSpacing;
}

const ReactiveForm = <TFormValues extends JSONData>(
  props: IReactiveForm<TFormValues>
) => {
  const { meta, form, layout = 'column', gap } = props;

  const {
    formState: { errors }
  } = form;

  return useMemo(
    () => (
      <>
        {meta.map(({ name, fields }) => (
          <FormGroup
            key={name}
            name={name}
            component={
              layout === 'row' ? <LayoutRow gap={gap} /> : <LayoutFlex />
            }>
            {fields.map((field) => (
              <DynamicField
                key={field.fieldKey}
                field={field}
                form={form}
                errors={errors}
              />
            ))}
          </FormGroup>
        ))}
      </>
    ),
    // oxlint-disable-next-line react-hooks/exhaustive-deps
    [meta, layout, gap, JSON.stringify(errors)]
  );
};

export default ReactiveForm;
