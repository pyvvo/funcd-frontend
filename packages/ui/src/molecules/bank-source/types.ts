/** Where a bank's connection is, and whether its accounts are being read */
export type BankStatusType =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'syncing';

export interface IBank {
  name: string;
  /** Its two letters, such as `FR`: two countries may have a bank of one name */
  country: string;
  logo?: string;
}

export interface IBankAccount {
  id: string;
  name: string;
  /** Such as its IBAN, of which only the two ends are shown */
  number?: string;
  /** How many transactions the last sync found that it did not know */
  newTransactions?: number;
}
