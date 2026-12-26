import { IBank, IBankAccount } from '@/molecules';
import { IStoryBank, IStoryTransaction } from './types';

// The banks of Enable Banking, asked by .storybook/enable-banking.ts: `sandbox`
// has made-up ones, `production` the person's own accounts.
export const createEnableBanking = (
  environment: 'sandbox' | 'production',
  country: string
): IStoryBank => {
  let waiting: AbortController | undefined;

  const ask = async <TAnswer>(
    path: string,
    options?: RequestInit
  ): Promise<TAnswer> => {
    const response = await fetch(`/enable-banking${path}`, options);
    const answer = await response.json();
    if (!response.ok) throw new Error(answer.message);
    return answer;
  };

  return {
    loadBanks: () =>
      ask<IBank[]>(`/banks?${new URLSearchParams({ environment, country })}`),
    connect: async ({ name, country: of }) => {
      // before any wait, or the browser takes it for an unwanted window
      const popup = window.open('', 'bank', 'width=520,height=760');
      if (!popup) throw new Error('The browser blocked the window of the bank');
      waiting = new AbortController();
      const { signal } = waiting;
      const { url, state } = await ask<{ url: string; state: string }>(
        '/approvals',
        {
          method: 'POST',
          body: JSON.stringify({ environment, name, country: of }),
          signal
        }
      ).catch((error: unknown) => {
        popup.close();
        throw error;
      });
      popup.location.href = url;
      return ask<{ accounts: IBankAccount[]; validUntil: string }>(
        `/accounts?${new URLSearchParams({ state })}`,
        { signal }
      );
    },
    disconnect: () => {
      waiting?.abort();
      void ask(`/accounts?${new URLSearchParams({ environment })}`, {
        method: 'DELETE'
      });
    },
    loadTransactions: (account, from) =>
      ask<IStoryTransaction[]>(
        `/transactions?${new URLSearchParams({ environment, account, ...(from ? { from } : {}) })}`
      )
  };
};
