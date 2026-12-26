import { IBank, IBankAccount } from '@/molecules';

export interface IStoryTransaction {
  id: string;
  date: string;
}

// What the stories need of a bank; an app's back end does it in their place.
export interface IStoryBank {
  loadBanks: () => Promise<IBank[]>;
  // ends once the person has approved the access
  connect: (bank: IBank) => Promise<{
    accounts: IBankAccount[];
    validUntil: string;
  }>;
  disconnect: () => void;
  // since a date, or as far back as the bank goes
  loadTransactions: (
    accountId: string,
    from?: string
  ) => Promise<IStoryTransaction[]>;
}
