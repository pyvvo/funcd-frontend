import {
  BankSource,
  BankStatusType,
  IBank,
  IBankAccount,
  IBankSource,
  ISourcePickerFile,
  ISourcePickerSource
} from '@/molecules';
import { IconBuildingBank } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useRef, useState } from 'react';
import { IStoryBank } from './types';

const states = {
  disconnected: { status: 'Not connected' },
  connecting: { status: 'Connecting', color: 'blue' },
  connected: { status: 'Connected', color: 'green' },
  syncing: { status: 'Syncing', color: 'blue' }
} satisfies Record<BankStatusType, Partial<ISourcePickerSource>>;

const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

const dateText = (date: string) => dayjs(date).format('D MMMM YYYY');

interface IUseBank {
  bank: IStoryBank;
  notice: string;
  onFile?: (file: ISourcePickerFile) => void;
}

// An app's side of a bank: it holds the connection, and each sync reads the
// transactions of every account into a file, which the list shows.
export const useBank = (params: IUseBank) => {
  const { bank: source, notice, onFile } = params;
  const [status, setStatus] = useState<BankStatusType>('disconnected');
  const [bank, setBank] = useState<IBank>();
  const [accounts, setAccounts] = useState<IBankAccount[]>([]);
  const [validUntil, setValidUntil] = useState<Date>();
  const [lastSync, setLastSync] = useState<Date>();
  const [error, setError] = useState<string>();
  // the transactions of each account, and the date of its latest one
  const known = useRef(new Map<string, { ids: Set<string>; to?: string }>());
  // what still runs once the bank is disconnected changes nothing
  const turn = useRef(0);

  const sync = async (of: IBank, read: IBankAccount[]) => {
    turn.current += 1;
    const mine = turn.current;
    setError(undefined);
    setStatus('syncing');
    try {
      for (const { id, name } of read) {
        const before = known.current.get(id) ?? { ids: new Set<string>() };
        const found = await source.loadTransactions(id, before.to);
        if (mine !== turn.current) return;
        const added = found.filter((one) => !before.ids.has(one.id));
        const dates = found.map(({ date }) => date).sort();
        known.current.set(id, {
          ids: new Set([...before.ids, ...found.map((one) => one.id)]),
          to: dates.at(-1) ?? before.to
        });
        setAccounts((all) =>
          all.map((account) =>
            account.id === id
              ? { ...account, newTransactions: added.length }
              : account
          )
        );
        if (added.length === 0) continue;
        onFile?.({
          path: `${of.name}/${name}.json`,
          status: 'Received',
          color: 'green',
          detail: `${added.length} transactions, ${dateText(dates[0])} to ${dateText(dates[dates.length - 1])}`
        });
      }
      setLastSync(new Date());
    } catch (reason) {
      if (mine !== turn.current) return;
      setError(messageOf(reason));
    }
    setStatus('connected');
  };

  const handleConnect = async (chosen: IBank) => {
    turn.current += 1;
    const mine = turn.current;
    setError(undefined);
    setBank(chosen);
    setStatus('connecting');
    try {
      const approved = await source.connect(chosen);
      if (mine !== turn.current) return;
      setAccounts(approved.accounts);
      setValidUntil(new Date(approved.validUntil));
      // at once: many banks give the whole history for the first hour only
      await sync(chosen, approved.accounts);
    } catch (reason) {
      if (mine !== turn.current) return;
      setError(messageOf(reason));
      setStatus('disconnected');
    }
  };

  const handleDisconnect = () => {
    turn.current += 1;
    source.disconnect();
    known.current.clear();
    setError(undefined);
    setBank(undefined);
    setAccounts([]);
    setValidUntil(undefined);
    setLastSync(undefined);
    setStatus('disconnected');
  };

  const props: IBankSource = {
    notice,
    status,
    bank,
    accounts,
    lastSync,
    validUntil,
    error,
    loadBanks: source.loadBanks,
    onConnect: (chosen) => void handleConnect(chosen),
    onDisconnect: handleDisconnect,
    onSync: () => bank && void sync(bank, accounts)
  };

  const pickerSource: ISourcePickerSource = {
    key: 'bank',
    label: 'My bank',
    icon: IconBuildingBank,
    ...states[status],
    content: <BankSource {...props} />
  };

  return { props, source: pickerSource };
};
