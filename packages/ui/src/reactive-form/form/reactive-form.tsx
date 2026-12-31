/* oxlint-disable @typescript-eslint/no-shadow */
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
}

const ReactiveForm = <TFormValues extends JSONData>(
  props: IReactiveForm<TFormValues>
) => {
  const { meta, form, layout = 'column' } = props;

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
            component={layout === 'row' ? <LayoutRow /> : <LayoutFlex />}>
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
    [meta, layout, JSON.stringify(errors)]
  );
};

export default ReactiveForm;
