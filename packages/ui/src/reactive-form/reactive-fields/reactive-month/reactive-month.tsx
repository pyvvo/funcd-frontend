import {
  ActionIcon,
  Group,
  Input,
  InputWrapperProps,
  Text
} from '@mantine/core';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { FC, useCallback } from 'react';
import { Controller } from 'react-hook-form';
import { IReactiveField, ReactiveFieldProps } from '../types';
import { getMantineError } from '../utils';
import { MonthCustomProps } from './types';

const getMonth = (month: string, count: number) =>
  dayjs(`${month}-01`).add(count, 'month').format('YYYY-MM');

// A month between two arrows, which go from one to the next.
const ReactiveMonth: FC<IReactiveField<MonthCustomProps>> = (props) => {
  const { form, fieldKey, label, options, error, customProps } = props;

  const { size = 'md', disabled, hidden, handleChange, min, max } = customProps;

  type CustomProps = typeof customProps;
  type HandleChangeParams = Parameters<
    NonNullable<CustomProps['handleChange']>
  >['0'];
  const { control } = form;

  const wrapperProps: ReactiveFieldProps<InputWrapperProps> = {
    label,
    style: {
      display: hidden ? 'none' : undefined
    },
    withAsterisk: !!options?.required,
    'data-testid': `${fieldKey}-wrapper`,
    children: undefined,
    error: getMantineError(error)
  };
  const customHandlechange = useCallback(
    (params: HandleChangeParams) => {
      if (handleChange) {
        handleChange({ ...params });
      }
    },
    [handleChange]
  );

  return (
    <Controller
      control={control}
      name={fieldKey}
      rules={{ ...options }}
      render={({ field: { onChange, value, ref, onBlur } }) => {
        const month = value as string | null | undefined;
        const handleMove = (count: number) => {
          if (!month) return;
          const event = getMonth(month, count);
          customHandlechange({ form, event });
          onChange(event);
        };
        const buttonProps = { variant: 'default', radius: 'md', size };

        return (
          <Input.Wrapper {...wrapperProps}>
            <Group
              gap="xs"
              wrap="nowrap"
              ref={ref}
              onBlur={onBlur}
              data-testid={fieldKey}>
              <ActionIcon
                {...buttonProps}
                aria-label="Previous month"
                disabled={disabled || !month || (!!min && month <= min)}
                onClick={() => handleMove(-1)}>
                <IconChevronLeft size={16} />
              </ActionIcon>
              <Text
                fw={600}
                w={140}
                ta="center"
                aria-live="polite"
                c={disabled ? 'dimmed' : undefined}>
                {month ? dayjs(`${month}-01`).format('MMMM YYYY') : '–'}
              </Text>
              <ActionIcon
                {...buttonProps}
                aria-label="Next month"
                disabled={disabled || !month || (!!max && month >= max)}
                onClick={() => handleMove(1)}>
                <IconChevronRight size={16} />
              </ActionIcon>
            </Group>
          </Input.Wrapper>
        );
      }}
    />
  );
};
export default ReactiveMonth;
