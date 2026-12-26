import dayjs from 'dayjs';
import { IStoryBank } from './types';

// as slow as a real one
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const names = [
  'BNP Paribas',
  'Boursorama Banque',
  "Caisse d'Épargne",
  'CIC',
  'Crédit Agricole',
  'Crédit Mutuel',
  'Fortuneo',
  'La Banque Postale',
  'LCL',
  'Société Générale'
];

const counts: Record<string, number> = { current: 214, savings: 12 };

// A bank in memory, to try the whole way without an account.
export const fakeBank: IStoryBank = {
  loadBanks: async () => {
    await wait(400);
    return names.map((name) => ({ name, country: 'FR' }));
  },
  connect: async () => {
    await wait(1500);
    return {
      accounts: [
        {
          id: 'current',
          name: 'Current account',
          number: 'FR7630006000011234567890189'
        },
        {
          id: 'savings',
          name: 'Savings account',
          number: 'FR7630006000019876543210144'
        }
      ],
      validUntil: dayjs().add(180, 'day').toISOString()
    };
  },
  disconnect: () => {},
  loadTransactions: async (accountId, from) => {
    await wait(700);
    // nothing happens between two syncs of the same day
    return Array.from({ length: counts[accountId] }, (_, index) => ({
      id: `${accountId}-${index}`,
      date: dayjs()
        .subtract(index * 3, 'day')
        .format('YYYY-MM-DD')
    })).filter(({ date }) => !from || date >= from);
  }
};
