import {
  FormBuilder,
  ReactiveSelect,
  ReactiveTextField
} from '@/reactive-form';
import type { Meta, StoryObj } from '@storybook/react';
import dayjs from 'dayjs';
import { FC, useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import PeopleList, { IPeopleList } from './people-list';
import {
  IPerson,
  IPersonInvitation,
  IPersonRole,
  IRemovedPerson
} from './types';

FormBuilder.defineWidget({ name: 'text', component: ReactiveTextField });
FormBuilder.defineWidget({ name: 'select', component: ReactiveSelect });

type Story = StoryObj<typeof PeopleList>;

const roles: IPersonRole[] = [
  { value: 'user', label: 'User', description: 'Sees their own data' },
  {
    value: 'admin',
    label: 'Admin',
    description: 'Also invites and removes people'
  }
];

const people: IPerson[] = [
  {
    id: 'alex',
    name: 'Alex Martin',
    email: 'alex@example.com',
    role: 'admin',
    isYou: true
  },
  {
    id: 'sam',
    name: 'Sam Martin',
    email: 'sam@example.com',
    role: 'user'
  },
  {
    id: 'charlie',
    name: 'Charlie',
    email: 'charlie.with.a.very.long.address@mail.example.com',
    role: 'user'
  },
  // whose sign-in gave no name
  { id: 'kai', name: '', email: 'kai@example.com', role: 'user' }
];

const invitations: IPersonInvitation[] = [
  {
    id: 'lea',
    email: 'lea@example.com',
    role: 'user',
    expiresAt: dayjs().add(5, 'day').toDate()
  },
  {
    id: 'noa',
    email: 'noa@example.com',
    role: 'admin',
    expiresAt: dayjs().subtract(2, 'day').toDate()
  }
];

const removed: IRemovedPerson[] = [
  {
    id: 'jo',
    name: 'Jo Martin',
    removedAt: dayjs().subtract(3, 'day').toDate()
  }
];

const meta: Meta<typeof PeopleList> = {
  title: 'Molecules/PeopleList',
  component: PeopleList,
  args: {
    people,
    roles,
    onInvite: fn(async () => {}),
    maw: 640
  }
};

export default meta;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// An app's side: it keeps the people and does what the list asks, which is
// simulated here. Nothing is sent to anyone.
const App: FC<IPeopleList> = (props) => {
  const { onInvite, ...rest } = props;
  const [here, setHere] = useState(props.people);
  const [invited, setInvited] = useState(props.invitations ?? []);
  const [gone, setGone] = useState(props.removed ?? []);

  const handleInvite: IPeopleList['onInvite'] = async (values, form) => {
    await onInvite?.(values, form);
    await wait(500);
    const { email } = values;
    if (here.some((person) => person.email === email)) {
      form.setError('email', { message: `${email} is already here` });
      return;
    }
    if (invited.some((invitation) => invitation.email === email)) {
      form.setError('email', { message: `${email} is already invited` });
      return;
    }
    setInvited([
      { id: email, ...values, expiresAt: dayjs().add(7, 'day').toDate() },
      ...invited
    ]);
  };

  return (
    <PeopleList
      {...rest}
      people={here}
      invitations={invited}
      removed={gone}
      onInvite={handleInvite}
      onRoleChange={({ id }, role) =>
        setHere(here.map((one) => (one.id === id ? { ...one, role } : one)))
      }
      onRemove={(person) => {
        setHere(here.filter(({ id }) => id !== person.id));
        setGone([{ ...person, removedAt: new Date() }, ...gone]);
      }}
      onRestore={(person) => {
        setGone(gone.filter(({ id }) => id !== person.id));
        setHere([...here, { role: 'user', ...person }]);
      }}
      onRevoke={({ id }) => setInvited(invited.filter((one) => one.id !== id))}
    />
  );
};

// What an admin sees: they invite, change a role, remove and restore. Try it:
// the app is simulated.
export const _PeopleList: Story = {
  args: { invitations, removed, inviteLink: 'https://app.example.com' },
  render: (args) => <App {...args} />
};

// Without any function, the list only tells who is there. Storybook gives one to
// each that a story leaves out.
export const NamesOnly: Story = {
  args: {
    people: people.slice(0, 3).map(({ id, name, isYou }) => ({
      id,
      name,
      isYou
    })),
    onInvite: undefined,
    onRoleChange: undefined,
    onRemove: undefined,
    onRestore: undefined,
    onRevoke: undefined
  }
};

// A person alone, before their first invitation.
export const Alone: Story = {
  args: { people: people.slice(0, 1) },
  render: (args) => <App {...args} />
};

// In the width of a phone, or of a narrow part of a page.
export const Narrow: Story = {
  args: { ..._PeopleList.args, w: 340 },
  render: (args) => <App {...args} />
};

const inviteWith = async (canvasElement: HTMLElement, email: string) => {
  const canvas = within(canvasElement);
  await userEvent.click(await canvas.findByRole('button', { name: 'Invite' }));
  if (email) {
    await userEvent.type(canvas.getByRole('textbox', { name: /Email/ }), email);
  }
  await userEvent.click(canvas.getByRole('button', { name: 'Invite' }));
  return canvas;
};

// The form closes once the invitation is made, which joins the others.
export const Invited: Story = {
  args: { invitations },
  render: (args) => <App {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = await inviteWith(canvasElement, ' kim@example.com ');
    await waitFor(() => expect(canvas.queryByRole('textbox')).toBeNull());
    await expect(args.onInvite).toHaveBeenCalledWith(
      { email: 'kim@example.com', role: 'user' },
      expect.anything()
    );
    await expect(canvas.getByText('kim@example.com')).toBeVisible();
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Invite' })).toHaveFocus()
    );
  }
};

// A refusal is said under the email, and the form stays for another try.
export const Refused: Story = {
  args: { invitations },
  render: (args) => <App {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = await inviteWith(canvasElement, 'lea@example.com');
    await expect(
      await canvas.findByText('lea@example.com is already invited')
    ).toBeVisible();
    await expect(canvas.getByRole('textbox', { name: /Email/ })).toBeInvalid();
  }
};

// What is not an email is said at once, and nothing is asked of the app.
export const Incomplete: Story = {
  render: (args) => <App {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = await inviteWith(canvasElement, '');
    await expect(await canvas.findByText('An email is required')).toBeVisible();
    await userEvent.type(canvas.getByRole('textbox', { name: /Email/ }), 'kim');
    await userEvent.click(canvas.getByRole('button', { name: 'Invite' }));
    await expect(await canvas.findByText('Not an email address')).toBeVisible();
    await expect(args.onInvite).not.toHaveBeenCalled();
  }
};

// A role changes, then the person is removed, from the menu of their line: a
// drawer on a phone.
export const Managed: Story = {
  render: (args) => <App {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(document.body);
    const pick = async (entry: string) => {
      await userEvent.click(
        await canvas.findByRole('button', { name: 'Manage Sam Martin' })
      );
      await page.findByText('Remove');
      // the menu comes after the list, where a role has the same name
      await userEvent.click(page.getAllByText(entry).slice(-1)[0]);
      await waitFor(() => expect(page.queryByText('Remove')).toBeNull());
    };
    await expect(
      canvas.queryByRole('button', { name: 'Manage Alex Martin' })
    ).toBeNull();
    await pick('Admin');
    await expect(canvas.getAllByText('Admin')).toHaveLength(2);
    await pick('Remove');
    await expect(
      canvas.getByRole('button', { name: 'Restore Sam Martin' })
    ).toBeVisible();
    await expect(canvas.getByText('3 people')).toBeVisible();
  }
};
