import dayjs from 'dayjs';

const inDays = (days: number) => dayjs().add(days, 'day').format('YYYY-MM-DD');

// a refund that never came, then a bill that the account no longer covers,
// though an invoice is paid some days later
const upcoming = [
  { name: 'Tax', on: inDays(19), amount: -690 },
  { name: 'Rent', on: inDays(1), amount: -1215 },
  { name: 'Invoice 23', on: inDays(25), amount: 1848 },
  { name: 'Late refund', on: inDays(-5), amount: 380 }
];

// A month's budget, and what comes next, from today.
export const budgetData = {
  account: [{ amount: 1450, change: 140 }],
  income: [{ amount: 3000, change: -42.5 }],
  left: [
    {
      amount: 1200,
      change: 85.3,
      forecast: 'With €300.00 still to pay'
    }
  ],
  parts: [
    { name: 'Paid', amount: 300 },
    { name: 'To pay', amount: 300, isForecast: true },
    { name: 'Spending', amount: 1200 }
  ],
  // the largest is not the first
  categories: [
    { name: 'Groceries', amount: 300, change: 46.2 },
    { name: 'Housing', amount: 600, change: 0 },
    { name: 'Leisure', amount: 150, change: -31.5 },
    { name: 'Transport', amount: 90, change: 12.3 },
    { name: 'Health', amount: 40, change: 0 },
    { name: 'Gifts', amount: 20, change: 0 }
  ],
  received: [
    { name: 'Salary', hint: 'Acme', amount: 2650 },
    { name: 'Refund', hint: 'Insurance', amount: 350 }
  ],
  upcoming,
  upcomingDates: upcoming.map((row) => ({ ...row, on: new Date(row.on) })),
  notices: [
    { text: 'bills to confirm', count: 2, level: 'info', to: '/bills' },
    { text: 'invoice is late', count: 1, level: 'danger', to: '/invoices' },
    { text: 'The bank asks for a new sign-in', level: 'warning' }
  ],
  nothing: [] as { name: string; amount: number }[]
};
