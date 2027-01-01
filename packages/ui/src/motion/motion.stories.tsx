import { HMSegmentedControl } from '@/atoms';
import { BottomBar, SideBar } from '@/layouts';
import {
  Box,
  Button,
  Group,
  MantineThemeProvider,
  Stack,
  Tabs,
  Text
} from '@mantine/core';
import type { Meta, StoryObj } from '@storybook/react';
import {
  IconArrowsExchange,
  IconBriefcase,
  IconBuildingEstate,
  IconCategory,
  IconDatabaseImport,
  IconFileInvoice,
  IconHome,
  IconLayoutDashboard,
  IconReceipt,
  IconSettings,
  IconUser,
  IconWallet
} from '@tabler/icons-react';
import { FC, ReactNode, useState } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { expect, fireEvent, userEvent, waitFor, within } from 'storybook/test';
import DropBar from './drop-bar';
import DropMark from './drop-mark';
import { defaultMotion, IMotion } from './motion';

type Story = StoryObj<IMotion>;

// The controls are the theme's `other.motion`: every bar follows them.
const meta: Meta<IMotion> = {
  title: 'Playground/Motion',
  args: { ...defaultMotion, variant: 'trail' },
  argTypes: {
    variant: {
      options: ['trail', 'slide', 'none'],
      control: { type: 'inline-radio' }
    },
    stiffness: { control: { type: 'range', min: 60, max: 600, step: 10 } },
    bounce: { control: { type: 'range', min: 0, max: 0.7, step: 0.05 } },
    viscosity: { control: { type: 'range', min: 0, max: 14, step: 1 } },
    drops: { control: { type: 'range', min: 0, max: 3, step: 1 } },
    dropSize: { control: { type: 'range', min: 0.1, max: 0.9, step: 0.05 } },
    pace: { control: { type: 'range', min: 0.1, max: 1, step: 0.1 } }
  },
  decorators: [
    (StoryOf, { args }) => (
      <MantineThemeProvider theme={{ other: { motion: args } }} inherit>
        <MemoryRouter initialEntries={['/money']}>
          <StoryOf />
        </MemoryRouter>
      </MantineThemeProvider>
    )
  ]
};

export default meta;

const modules = [
  { icon: IconHome, label: 'Home', to: '/' },
  { icon: IconWallet, label: 'Money', to: '/money' },
  { icon: IconDatabaseImport, label: 'Sources', to: '/sources' },
  { icon: IconBuildingEstate, label: 'Households', to: '/households' },
  { icon: IconSettings, label: 'Settings', to: '/settings', isBottom: true }
];

const pages = [
  { value: 'overview', label: 'Overview', icon: IconLayoutDashboard },
  { value: 'lines', label: 'Transactions', icon: IconArrowsExchange },
  { value: 'charges', label: 'Charges', icon: IconReceipt },
  { value: 'invoices', label: 'Invoices', icon: IconFileInvoice },
  { value: 'categories', label: 'Categories', icon: IconCategory }
];

const periods = ['1M', '3M', 'YTD', '1Y', 'All'];

const both = [
  { value: 'personal', label: <IconUser size={16} aria-label="Personal" /> },
  {
    value: 'professional',
    label: <IconBriefcase size={16} aria-label="Professional" />
  }
];
const everyone = [...both, { value: 'all', label: 'All' as ReactNode }];

// what each page needs: both sides, or also everything, or no filter
const filters: Record<string, typeof everyone | undefined> = {
  overview: both,
  lines: everyone,
  charges: everyone,
  categories: everyone
};

interface IPages {
  value: string;
  onChange: (value: string) => void;
}

const Pages: FC<IPages> = ({ value, onChange }) => (
  <Tabs value={value} onChange={(next) => next && onChange(next)}>
    <Tabs.List style={{ flexWrap: 'nowrap' }}>
      <DropMark />
      {pages.map(({ icon: Icon, ...page }) => (
        <Tabs.Tab
          key={page.value}
          value={page.value}
          leftSection={<Icon size={16} />}>
          {page.label}
        </Tabs.Tab>
      ))}
    </Tabs.List>
  </Tabs>
);

const Bars: FC = () => {
  const [page, setPage] = useState('overview');

  return (
    <Box h={460}>
      <SideBar modules={modules} />
      <Stack ml={90} align="flex-start">
        <Pages value={page} onChange={setPage} />
        <Group>
          <HMSegmentedControl data={periods} defaultValue="1M" />
          <HMSegmentedControl data={everyone} defaultValue="personal" />
        </Group>
      </Stack>
      <BottomBar modules={modules} visible />
    </Box>
  );
};

const LeavingFilter: FC = () => {
  const [page, setPage] = useState('overview');
  const [usage, setUsage] = useState('personal');
  const [choices, setChoices] = useState(both as typeof everyone);
  const handlePage = (next: string) => {
    setPage(next);
    // a filter that goes keeps its choices until it is gone
    const needed = filters[next];
    if (!needed) return;
    setChoices(needed);
    if (needed === both && usage === 'all') setUsage('personal');
  };

  return (
    <DropBar
      isEndShown={!!filters[page]}
      endWidth={146}
      end={
        <HMSegmentedControl
          fullWidth
          h={48}
          p={6}
          data={choices}
          value={usage}
          onChange={setUsage}
        />
      }>
      <Pages value={page} onChange={handlePage} />
    </DropBar>
  );
};

const AppearingEnd: FC = () => {
  const [isShown, setIsShown] = useState(true);

  return (
    <Stack>
      <DropBar
        isEndShown={isShown}
        endWidth={146}
        end={
          <HMSegmentedControl
            fullWidth
            h={48}
            p={6}
            data={everyone}
            defaultValue="personal"
          />
        }>
        <Text c="dimmed" px="lg" lh="48px">
          The bar
        </Text>
      </DropBar>
      <Button w="fit-content" onClick={() => setIsShown(!isShown)}>
        {isShown ? 'Hide the filter' : 'Show the filter'}
      </Button>
    </Stack>
  );
};

/** The side bar, the bottom bar, tabs and segments, on one definition */
export const EveryBar: Story = {
  render: () => <Bars />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getAllByRole('navigation')[0];
    const markOf = (element: Element) =>
      element
        .querySelector('[data-drop] [aria-hidden] > div > div')!
        .getBoundingClientRect();
    const isOn = (mark: DOMRect, place: DOMRect) =>
      Math.abs(mark.top - place.top) < 1.5 &&
      Math.abs(mark.left - place.left) < 1.5 &&
      Math.abs(mark.width - place.width) < 1.5;

    // it goes along the side bar
    const settings = nav.querySelector('a[href="/settings"] button')!;
    await userEvent.click(settings);
    await waitFor(
      async () => {
        await expect(isOn(markOf(nav), settings.getBoundingClientRect())).toBe(
          true
        );
      },
      { timeout: 8000 }
    );

    // and along the tabs
    const tab = canvas.getByRole('tab', { name: 'Invoices' });
    await userEvent.click(tab);
    await waitFor(
      async () => {
        await expect(
          isOn(
            markOf(tab.closest('.mantine-Tabs-root')!),
            tab.getBoundingClientRect()
          )
        ).toBe(true);
      },
      { timeout: 8000 }
    );
  }
};

/**
 * A finger slides along a bar, and takes the choice it is lifted on. Away from
 * the bar, it takes none
 */
export const Slide: Story = {
  render: () => <Bars />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const middle = (element: Element) => {
      const { left, top, width, height } = element.getBoundingClientRect();
      return { clientX: left + width / 2, clientY: top + height / 2 };
    };
    const touch = { pointerId: 7, pointerType: 'touch', isPrimary: true };
    const slide = async (from: Element, to: Element, away = 0) => {
      const [start, { clientX, clientY }] = [middle(from), middle(to)];
      await fireEvent.pointerDown(from, { ...touch, ...start });
      for (let step = 1; step <= 4; step += 1) {
        await fireEvent.pointerMove(from, {
          ...touch,
          clientX: start.clientX + ((clientX - start.clientX) * step) / 4,
          clientY: start.clientY + ((clientY + away - start.clientY) * step) / 4
        });
      }
    };
    const tab = (name: string) => canvas.getByRole('tab', { name });
    const isShown = (element: Element) => element.hasAttribute('data-active');
    const lift = (element: Element) => fireEvent.pointerUp(element, touch);

    // the tab under the finger looks chosen: the page is still the first one
    await slide(tab('Overview'), tab('Charges'));
    await expect(isShown(tab('Charges'))).toBe(true);
    await expect(isShown(tab('Overview'))).toBe(false);
    await expect(tab('Overview')).toHaveAttribute('aria-selected', 'true');
    await lift(tab('Overview'));
    await waitFor(async () => {
      await expect(tab('Charges')).toHaveAttribute('aria-selected', 'true');
    });

    // away from the bar, it takes none
    await slide(tab('Charges'), tab('Invoices'), 120);
    await expect(isShown(tab('Invoices'))).toBe(false);
    await lift(tab('Charges'));
    await expect(tab('Charges')).toHaveAttribute('aria-selected', 'true');
    await expect(isShown(tab('Charges'))).toBe(true);

    // it goes on from the last choice, and back
    await slide(tab('Charges'), tab('Overview'));
    await lift(tab('Charges'));
    await waitFor(async () => {
      await expect(tab('Overview')).toHaveAttribute('aria-selected', 'true');
    });
    await expect(
      canvas.getAllByRole('tab').filter((each) => isShown(each))
    ).toHaveLength(1);
  }
};

/** Tabs beside a filter that leaves their bar: Invoices has none */
export const Together: Story = { render: () => <LeavingFilter /> };

/** The filter alone, as it leaves the bar and goes back in it */
export const Appearing: Story = { render: () => <AppearingEnd /> };
