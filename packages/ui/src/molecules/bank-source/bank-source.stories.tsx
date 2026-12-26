import { fakeBank, useBank } from '@/story-utils/banks';
import type { Meta, StoryObj } from '@storybook/react';
import dayjs from 'dayjs';
import { expect, fn, userEvent, within } from 'storybook/test';
import BankSource from './bank-source';

type Story = StoryObj<typeof BankSource>;

const meta: Meta<typeof BankSource> = {
  title: 'Molecules/BankSource',
  component: BankSource,
  args: {
    loadBanks: fakeBank.loadBanks,
    onConnect: fn(),
    onDisconnect: fn(),
    onSync: fn()
  }
};

export default meta;

const Bank = () => {
  const { props } = useBank({
    bank: fakeBank,
    notice: 'A simulated bank: no account needed, whichever you choose.'
  });
  return <BankSource {...props} />;
};

// The whole way on a simulated bank: choose it, approve, sync it again.
export const _BankSource: Story = {
  render: () => <Bank />
};

// Accents and capitals do not matter in the search.
export const ConnectedBank: Story = {
  render: () => <Bank />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(
      await canvas.findByRole('textbox', { name: 'Search a bank' }),
      'credit m'
    );
    await expect(
      canvas.queryByRole('button', { name: 'Crédit Agricole' })
    ).toBeNull();
    await userEvent.click(
      await canvas.findByRole('button', { name: 'Crédit Mutuel' })
    );
    await expect(canvas.getByText(/window of Crédit Mutuel/)).toBeVisible();
    await expect(
      await canvas.findByText('214 new', undefined, { timeout: 5000 })
    ).toBeVisible();
    await expect(
      await canvas.findByText('12 new', undefined, { timeout: 3000 })
    ).toBeVisible();
    await expect(canvas.getAllByText(/^FR76 … 01/)).toHaveLength(2);
  }
};

const connected = {
  bank: { name: 'Crédit Mutuel', country: 'FR' },
  accounts: [
    {
      id: 'current',
      name: 'Current account',
      number: 'FR7630006000011234567890189',
      newTransactions: 0
    }
  ],
  lastSync: dayjs().subtract(6, 'hour').toDate()
};

// The access of a bank ends after a time: it can be renewed two weeks before.
export const EndingAccess: Story = {
  args: {
    ...connected,
    status: 'connected',
    validUntil: dayjs().add(5, 'day').toDate()
  }
};

export const EndedAccess: Story = {
  args: {
    ...connected,
    status: 'connected',
    validUntil: dayjs().subtract(2, 'day').toDate()
  }
};

// A bank allows a few syncs a day while the person is away.
export const Failed: Story = {
  args: {
    ...connected,
    status: 'connected',
    validUntil: dayjs().add(120, 'day').toDate(),
    error: 'The bank allows no more sync today'
  }
};
