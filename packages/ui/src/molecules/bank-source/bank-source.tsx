import { Button, Group, Stack, StackProps, Text } from '@mantine/core';
import { IconRefresh } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { FC } from 'react';
import { TimeAgoCell } from '../data-grid';
import BankList from './bank-list';
import { BankStatusType, IBank, IBankAccount } from './types';

export interface IBankSource extends StackProps {
  status: BankStatusType;
  /** Said until the bank is connected, such as what the app may read */
  notice?: string;
  /** The bank it is connected to, or waits for */
  bank?: IBank;
  accounts?: IBankAccount[];
  lastSync?: Date;
  /** When the access ends: a bank gives it for a time, then it is renewed */
  validUntil?: Date;
  /** Why the connection or the last sync failed */
  error?: string;
  loadBanks: () => Promise<IBank[]>;
  /** Called with the chosen bank, and with the same one to renew its access */
  onConnect: (bank: IBank) => void;
  /** Also called to give up an approval that is not over */
  onDisconnect: () => void;
  onSync: () => void;
}

// `FR76 … 0185`
const endsOf = (number: string) =>
  number.length > 8 ? `${number.slice(0, 4)} … ${number.slice(-4)}` : number;

// from two weeks before it ends, the access can be renewed
const renewalDays = 14;

// The accounts of a bank that a person connects: they choose the bank, approve
// the access on its own page, and see how the accounts sync. The app holds the
// connection.
const BankSource: FC<IBankSource> = (props) => {
  const {
    status,
    notice,
    bank,
    accounts = [],
    lastSync,
    validUntil,
    error,
    loadBanks,
    onConnect,
    onDisconnect,
    onSync,
    ...rest
  } = props;

  const isSyncing = status === 'syncing';
  const isOver = !!validUntil && dayjs().isAfter(validUntil);
  const isRenewable =
    !!validUntil && dayjs().add(renewalDays, 'day').isAfter(validUntil);
  const rows = [
    { label: 'Bank', value: bank?.name },
    {
      label: 'Last sync',
      value: isSyncing
        ? 'Syncing…'
        : lastSync && <TimeAgoCell date={lastSync} ff="text" />
    },
    {
      label: isOver ? 'Access ended on' : 'Access until',
      value: validUntil && dayjs(validUntil).format('D MMMM YYYY'),
      color: isRenewable ? 'red' : undefined
    }
  ].filter(({ value }) => value !== undefined);

  return (
    <Stack gap="md" {...rest}>
      {status === 'disconnected' ? (
        <>
          {notice && <Text size="sm">{notice}</Text>}
          <BankList loadBanks={loadBanks} onChoose={onConnect} />
        </>
      ) : status === 'connecting' ? (
        <>
          <Text size="sm">
            Approve the access in the window of {bank?.name ?? 'your bank'}.
            Your codes stay with your bank.
          </Text>
          {notice && (
            <Text size="sm" c="dimmed">
              {notice}
            </Text>
          )}
          <Group>
            <Button size="xs" variant="subtle" onClick={onDisconnect}>
              Cancel
            </Button>
          </Group>
        </>
      ) : (
        <>
          <Stack gap="xs">
            {accounts.map(({ id, name, number, newTransactions }) => (
              <Group key={id} justify="space-between" wrap="nowrap">
                <Stack gap={0} miw={0}>
                  <Text size="sm" truncate>
                    {name}
                  </Text>
                  {number && (
                    <Text size="xs" c="dimmed">
                      {endsOf(number)}
                    </Text>
                  )}
                </Stack>
                {newTransactions !== undefined && (
                  <Text
                    size="sm"
                    flex="none"
                    c={newTransactions > 0 ? 'green' : 'dimmed'}>
                    {newTransactions} new
                  </Text>
                )}
              </Group>
            ))}
            {rows.map(({ label, value, color }) => (
              <Group key={label} justify="space-between" wrap="nowrap">
                <Text size="sm" c="dimmed" flex="none">
                  {label}
                </Text>
                <Text component="div" size="sm" c={color} truncate>
                  {value}
                </Text>
              </Group>
            ))}
          </Stack>
          <Group gap="xs">
            {!isOver && (
              <Button
                size="xs"
                leftSection={<IconRefresh size={16} />}
                loading={isSyncing}
                onClick={onSync}>
                Sync now
              </Button>
            )}
            {isRenewable && bank && (
              <Button
                size="xs"
                variant={isOver ? 'filled' : 'subtle'}
                onClick={() => onConnect(bank)}>
                Renew access
              </Button>
            )}
            <Button
              size="xs"
              variant="subtle"
              mod={{ color: 'alert' }}
              onClick={onDisconnect}>
              Disconnect
            </Button>
          </Group>
        </>
      )}
      {error && (
        <Text role="alert" size="sm" c="red">
          {error}
        </Text>
      )}
    </Stack>
  );
};

export default BankSource;
