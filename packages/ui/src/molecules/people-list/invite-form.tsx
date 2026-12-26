import { IReactiveFieldMeta, ReactiveForm } from '@/reactive-form';
import { FormProps } from '@/types';
import { Button, Group, Text } from '@mantine/core';
import { FC, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { IInviteValues, IPersonRole } from './types';

interface IInviteForm {
  roles: IPersonRole[];
  onInvite: (
    values: IInviteValues,
    form: FormProps<IInviteValues>
  ) => Promise<void>;
  onClose: () => void;
}

// Whom to invite, and with which role. It closes once the invitation is made,
// and stays with what the app says under a field.
const InviteForm: FC<IInviteForm> = (props) => {
  const { roles, onInvite, onClose } = props;
  const form = useForm<IInviteValues>({
    mode: 'onSubmit',
    reValidateMode: 'onSubmit',
    defaultValues: { email: '', role: roles[0]?.value }
  });
  const { isSubmitting, isSubmitSuccessful } = form.formState;
  const chosen = form.watch('role');

  useEffect(() => {
    // the button that led here is gone, and the focus with it
    form.setFocus('email');
  }, [form]);

  useEffect(() => {
    if (isSubmitSuccessful) onClose();
  }, [isSubmitSuccessful, onClose]);

  const meta: IReactiveFieldMeta<IInviteValues>[] = [
    {
      name: 'invite',
      fields: [
        {
          fieldKey: 'email',
          label: 'Email',
          type: 'text',
          options: {
            required: 'An email is required',
            pattern: {
              value: /^\s*\S+@\S+\.\S+\s*$/,
              message: 'Not an email address'
            }
          }
        },
        ...(roles.length > 1
          ? [
              {
                fieldKey: 'role' as const,
                label: 'Role',
                type: 'select' as const,
                options: { required: 'A role is required' },
                customProps: {
                  data: roles.map(({ value, label }) => ({ value, label }))
                }
              }
            ]
          : [])
      ]
    }
  ];

  const handleSubmit = (values: IInviteValues) =>
    onInvite({ ...values, email: values.email.trim() }, form);

  const description = roles.find(({ value }) => value === chosen)?.description;

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)}>
      <ReactiveForm meta={meta} form={form} />
      {description && (
        <Text size="xs" c="dimmed" mt={4}>
          {description}
        </Text>
      )}
      <Group justify="flex-end" gap="xs" mt="md">
        <Button size="xs" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" size="xs" loading={isSubmitting}>
          Invite
        </Button>
      </Group>
    </form>
  );
};

export default InviteForm;
