import { Box, Button, Stack, Text } from '@mantine/core';
import type { Meta, StoryObj } from '@storybook/react';
import {
  IconArrowsExchange,
  IconBriefcase,
  IconCategory,
  IconFileInvoice,
  IconLayoutDashboard,
  IconReceipt,
  IconUser
} from '@tabler/icons-react';
import { FC, useEffect, useMemo, useState } from 'react';
import DropBar from './drop-bar';
import DropChoices, { IDropChoice } from './drop-choices';
import { IDropMotion } from './drop-indicator';

// A playground: the app uses none of this yet. Every control acts at once.
interface IPlayground extends IDropMotion {
  /** Goes from one to the next by itself */
  isPlaying: boolean;
}

type Story = StoryObj<IPlayground>;

const meta: Meta<IPlayground> = {
  title: 'Playground/Drop',
  args: {
    variant: 'trail',
    stiffness: 260,
    bounce: 0.25,
    viscosity: 5,
    drops: 3,
    dropSize: 0.7,
    slowMotion: 1,
    isPlaying: false
  },
  argTypes: {
    variant: {
      options: ['trail', 'split', 'slide'],
      control: { type: 'inline-radio' }
    },
    stiffness: { control: { type: 'range', min: 60, max: 600, step: 10 } },
    bounce: { control: { type: 'range', min: 0, max: 0.7, step: 0.05 } },
    viscosity: { control: { type: 'range', min: 0, max: 14, step: 1 } },
    drops: { control: { type: 'range', min: 0, max: 3, step: 1 } },
    dropSize: { control: { type: 'range', min: 0.1, max: 0.9, step: 0.05 } },
    slowMotion: { control: { type: 'range', min: 0.1, max: 1, step: 0.1 } }
  }
};

export default meta;

const pages: IDropChoice[] = [
  { value: 'overview', label: 'Overview', icon: <IconLayoutDashboard /> },
  { value: 'lines', label: 'Transactions', icon: <IconArrowsExchange /> },
  { value: 'charges', label: 'Charges', icon: <IconReceipt /> },
  { value: 'invoices', label: 'Invoices', icon: <IconFileInvoice /> },
  { value: 'categories', label: 'Categories', icon: <IconCategory /> }
].map((page) => ({
  ...page,
  icon: <Box style={{ display: 'flex', zoom: 0.67 }}>{page.icon}</Box>
}));

const both: IDropChoice[] = [
  {
    value: 'personal',
    label: 'Personal',
    icon: <IconUser size={16} />,
    isIconOnly: true
  },
  {
    value: 'professional',
    label: 'Professional',
    icon: <IconBriefcase size={16} />,
    isIconOnly: true
  }
];
const everyone: IDropChoice[] = [...both, { value: 'all', label: 'All' }];

const useTurns = (isPlaying: boolean, next: () => void, slowMotion: number) => {
  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setInterval(next, 1400 / slowMotion);
    return () => clearInterval(timer);
  }, [isPlaying, next, slowMotion]);
};

const ActiveTab: FC<IPlayground> = ({ isPlaying, ...motion }) => {
  const [page, setPage] = useState('overview');
  // near, then far
  const next = useMemo(
    () => () =>
      setPage((last) => {
        const at = pages.findIndex(({ value }) => value === last);
        return pages[(at + 2) % pages.length].value;
      }),
    []
  );
  useTurns(isPlaying, next, motion.slowMotion);

  return (
    <DropBar end={null} isEndShown={false} endWidth={0} motion={motion}>
      <DropChoices
        label="Page"
        choices={pages}
        value={page}
        onChange={setPage}
        motion={motion}
      />
    </DropBar>
  );
};

const AppearingFilter: FC<IPlayground> = ({ isPlaying, ...motion }) => {
  const [isShown, setIsShown] = useState(true);
  const [usage, setUsage] = useState('personal');
  const next = useMemo(() => () => setIsShown((last) => !last), []);
  useTurns(isPlaying, next, motion.slowMotion);

  return (
    <Stack>
      <DropBar
        isEndShown={isShown}
        endWidth={146}
        motion={motion}
        end={
          <DropChoices
            isEven
            label="Usage"
            choices={everyone}
            value={usage}
            onChange={setUsage}
            motion={motion}
          />
        }>
        <Text c="dimmed" px="lg" lh="48px">
          The bar
        </Text>
      </DropBar>
      <Button w="fit-content" onClick={next}>
        {isShown ? 'Hide the filter' : 'Show the filter'}
      </Button>
    </Stack>
  );
};

// what each page needs: both sides, or also everything, or no filter
const filters: Record<string, IDropChoice[] | undefined> = {
  overview: both,
  lines: everyone,
  charges: everyone,
  categories: everyone
};

const WholeBar: FC<IPlayground> = ({ isPlaying, ...motion }) => {
  const [page, setPage] = useState('overview');
  const [usage, setUsage] = useState('personal');
  const [choices, setChoices] = useState(both);
  const show = useMemo(
    () => (next: string) => {
      setPage(next);
      // a filter that goes keeps its choices until it is gone
      const needed = filters[next];
      if (!needed) return;
      setChoices(needed);
      if (needed === both) {
        setUsage((last) => (last === 'all' ? 'personal' : last));
      }
    },
    []
  );
  const [turn, setTurn] = useState(0);
  const next = useMemo(() => () => setTurn((last) => last + 1), []);
  useTurns(isPlaying, next, motion.slowMotion);
  useEffect(() => {
    if (turn) show(pages[turn % pages.length].value);
  }, [turn, show]);

  return (
    <DropBar
      isEndShown={!!filters[page]}
      endWidth={146}
      motion={motion}
      end={
        <DropChoices
          isEven
          label="Usage"
          choices={choices}
          value={usage}
          onChange={setUsage}
          motion={motion}
        />
      }>
      <DropChoices
        label="Page"
        choices={pages}
        value={page}
        onChange={show}
        motion={motion}
      />
    </DropBar>
  );
};

/** The mark of the active tab */
export const Tabs: Story = { render: (args) => <ActiveTab {...args} /> };

/** A filter that comes out of the bar, and goes back in it */
export const Appearing: Story = {
  render: (args) => <AppearingFilter {...args} />
};

/** Both, as in an app: Invoices has no filter, and Overview two choices */
export const Together: Story = { render: (args) => <WholeBar {...args} /> };
