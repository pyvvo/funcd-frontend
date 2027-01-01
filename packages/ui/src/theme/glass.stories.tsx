import { BottomBar, SideBar } from '@/layouts';
import { Header } from '@/layouts/header';
import {
  Box,
  MantineProvider,
  mergeThemeOverrides,
  Paper,
  SimpleGrid,
  Text
} from '@mantine/core';
import type { Meta, StoryObj } from '@storybook/react';
import {
  IconBuildingEstate,
  IconDatabaseImport,
  IconHome,
  IconWallet
} from '@tabler/icons-react';
import { FC } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { expect, within } from 'storybook/test';
import pyTheme, { cssVarResolver } from '../mantine.theme';
import { defaultGlass, IGlass } from './glass';

type Story = StoryObj<IGlass>;

// The controls are the theme's `other.glass`: the three bars follow them.
const meta: Meta<IGlass> = {
  title: 'Playground/Glass',
  parameters: { layout: 'fullscreen' },
  argTypes: {
    blur: { control: { type: 'range', min: 0, max: 40, step: 1 } },
    opacity: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    saturation: { control: { type: 'range', min: 1, max: 2.5, step: 0.1 } },
    edge: { control: { type: 'range', min: 0, max: 0.5, step: 0.02 } }
  },
  decorators: [
    (StoryOf, { args }) => (
      <MantineProvider
        theme={mergeThemeOverrides(pyTheme, {
          other: { glass: args, motion: { variant: 'trail' } }
        })}
        cssVariablesResolver={cssVarResolver}>
        <MemoryRouter initialEntries={['/money']}>
          <StoryOf />
        </MemoryRouter>
      </MantineProvider>
    )
  ]
};

export default meta;

const modules = [
  { icon: IconHome, label: 'Home', to: '/' },
  { icon: IconWallet, label: 'Money', to: '/money' },
  { icon: IconDatabaseImport, label: 'Sources', to: '/sources' },
  { icon: IconBuildingEstate, label: 'Households', to: '/households' }
];

const colors = ['green', 'orange', 'blue', 'grape', 'red', 'teal'];

// Something to see through the bars: it goes under the three of them.
const Bars: FC = () => (
  <Box>
    <Header moduleName="Money" imageSrc="" offset={80} />
    <SideBar modules={modules} />
    <SimpleGrid cols={4} p="xs">
      {Array.from({ length: 40 }, (_, index) => (
        <Paper
          key={index}
          p="md"
          h={110}
          radius="lg"
          bg={`${colors[(index * 5) % colors.length]}.${5 + (index % 3)}`}>
          <Text c="white" fw={700}>
            Card {index + 1}
          </Text>
          <Text c="white" size="sm">
            €{(index + 1) * 125}.00
          </Text>
        </Paper>
      ))}
    </SimpleGrid>
    <BottomBar modules={modules} visible />
  </Box>
);

/** The bars of an app whose theme makes them of glass: scroll what is behind them */
export const Glass: Story = {
  args: { blur: 12, opacity: 0.55, saturation: 1.5, edge: 0.12 },
  render: () => <Bars />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement.ownerDocument.body);
    const [side, bottom] = canvas.getAllByRole('navigation');
    const header = canvas.getByRole('banner');
    const glass = `blur(${args.blur}px) saturate(${args.saturation})`;
    for (const bar of [header, side.firstElementChild!, bottom]) {
      await expect(getComputedStyle(bar).backdropFilter).toBe(glass);
    }
  }
};

/** Without a word in the theme: solid bars, and a header that only blurs */
export const Solid: Story = {
  args: defaultGlass,
  render: () => <Bars />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement.ownerDocument.body);
    const [side, bottom] = canvas.getAllByRole('navigation');
    for (const bar of [side.firstElementChild!, bottom]) {
      await expect(getComputedStyle(bar).backdropFilter).toBe('none');
    }
  }
};
