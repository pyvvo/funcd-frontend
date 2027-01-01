---
paths:
  - 'packages/ui/src/**/*'
---

# Components and styling (`packages/ui`)

## Components

- Where things go: `src/atoms` (Mantine components styled through the theme, and logos), `src/molecules`, `src/layouts`, `src/template` (larger compositions), and feature modules (`src/hm-flow`, `src/reactive-form`).
- One kebab-case folder per component, with `<name>.tsx`, `<name>.module.css`, `<name>.stories.tsx`, `index.ts`, and `types.ts` (or `<name>.types.ts`) when types are shared. Sub-components sit next to the main file (`sidebar/navbar-button.tsx`).
- The folder's `index.ts` re-exports the default export by name: `export { default as Toolbar } from './toolbar';`, plus `export * from './types';` or `export type { IX } from './x';` when needed. Then add the folder to its level barrel (`src/molecules/index.ts`, `src/layouts/index.ts`, ...). `src/index.tsx` re-exports the levels.
- Shape of a component (from `molecules/flow-card/card.tsx`):

  ```tsx
  import { Card, CardProps } from '@mantine/core';
  import { FC, ReactNode } from 'react';
  import styles from './card.module.css';

  interface IFlowCard extends CardProps {
    flowName: string;
    leftIcon?: ReactNode;
    withRightSection?: boolean;
    onDelete?: (param: any) => void;
  }

  const FlowCard: FC<IFlowCard> = (props) => {
    const {
      flowName,
      leftIcon,
      withRightSection = true,
      onDelete,
      ...rest
    } = props;

    return (
      <Card padding={0} className={styles.root} {...rest}>
        ...
      </Card>
    );
  };

  export default FlowCard;
  ```

- Declare components as `const X: FC<IX> = (props) => { ... }` and default-export them at the end of the file. Generic components drop `FC`: `const HmTable = <TRow extends Record<string, any>>(props: IHmTable<TRow>) => {`.
- Declare the props interface in the component file, just above the component. When the component wraps a Mantine component, extend its props (`extends CardProps`).
- Destructure props on the first line of the body. Set defaults in the destructuring, never with `defaultProps`. Collect `...rest` and spread it last on the root element so callers can override.
- Inside a component, write props first, then hooks, then derived values and handlers, then `return (...)`.
- Memoize the way the surrounding code does. Simple components rarely memoize; hm-flow wraps handlers in `useCallback` and derived values in `useMemo`. Dependency arrays are complete.

## Mantine and styling

- Build with Mantine components (`Box`, `Group`, `Stack`, `Paper`, `Card`, inputs) and use Mantine style props for spacing (`p={4}`, `mt="md"`, `gap="xs"`). Use `component="header"` and similar for semantic tags.
- Style with a CSS module imported as `styles` and applied with `className={styles.x}`. Class names are camelCase, and the outer element uses `.root`. Style inner Mantine parts with `classNames={{ part: styles.x }}`.
- CSS modules use postcss-preset-mantine: `&` nesting, `@mixin dark`, `@mixin light`, `@mixin larger-than $mantine-breakpoint-sm`, `alpha()`, `lighten()` and `light-dark()`. Take colors from theme variables such as `var(--mantine-color-primary-9)` and `var(--mantine-primary-color-1)`.
- The theme (`src/mantine.theme.ts`) defines the palettes `primary`, `secondary`, `info`, `warning`, `alert` and `stone-cold`, with `primaryShade: 9`. Layout sizes live in `theme.other` and are exposed as CSS variables (`--mantine-header-offset`, `--mantine-sidebar-width`).
- Corner radii come from the theme, never a fixed number. The theme has one radius scale (`radius`: xs 2, sm 4, md 8, lg 12, xl 20px); controls use its steps by name. A surface uses its role's variable, whose step is set in `theme.other`: `var(--mantine-bar-border-radius)` for the header, sidebar and bottom bar; `var(--mantine-card-border-radius)` for cards, drawers and flow canvas panels; `var(--mantine-grid-border-radius)` for data grids, tables and their rows. Controls (buttons, inputs, modals) use Mantine's `radius` scale. Pills and circles (`9999px`, `50%`) are shapes and stay as they are.
- Button, ActionIcon and Tabs are restyled for the whole library with `X.extend({ classNames, defaultProps })` in `mantine.theme.ts`. Pick their color with `mod={{ color: 'alert' }}`; the CSS matches it as `&[data-variant='filled'] ... &[data-color='alert']`. Restyle any other Mantine component the same way.
- Expose state as data attributes with `mod={{ active: isActive }}`, and style it with `&[data-active]`.
- Do not use Tailwind classes in component code. Tailwind is loaded only in Storybook (`src/theme.css`), and only some stories use it.
- Icons: named imports from `@tabler/icons-react` (`IconPencil`), usually with `size={18}`. Dates: `dayjs`.

## Scrolling

- A page has one scroll. In an `AppLayout` with `withContentScroll` it is the content's, under the `bar` of its `ContentLayout`, such as tabs; on a phone it is the window's. `contentScrollbar="over"` makes its scrollbar thin, in the margin, and fades the edges.
- A page whose table is the point gives the scroll to the table: `ContentLayout` with `withFill`, and `HMDataGrid` with `withFill="content"` and `scrollbar="over"`. The scrollbar is over the rows, the edges fade, and the footer says how far the reader is (`lastRow`).

## Motion

- How a mark goes from one choice to the next is defined once, in the theme's `other.motion` (`src/motion/motion.ts`): a component never has speeds or shapes of its own. It is `none` until an app's theme names a variant.
- A bar whose active choice has `data-active` takes a `<DropMark />` inside it: the side bar and the bottom bar have one, tabs take it in their `Tabs.List`, and segments are `HMSegmentedControl`. Its color is the bar's `--drop-color`.
- A finger slides along each of these bars, by its `DropMark` (`src/motion/slide.ts`), and takes the choice that it is lifted on. On the way, the choice under it has `data-active`, so an active choice is styled by that attribute alone, in an app too. A bar that scrolls sideways does not slide.
- Cards, tables and charts do not move as drops do.

## Glass

- The header, the side bar and the bottom bar take their blur and their see-through from the theme's `other.glass` (`src/theme/glass.ts`), by the `--mantine-glass-*` variables. An `opacity` of 1 makes them solid.

## Bottom bar

- The bottom bar has four buttons at most. Past four modules the last one is More, which opens the others in a drawer from the bottom, as a swipe up on the bar does. The space between its buttons is the theme's `other.bottomBarGap`.
- On a phone, a page ends above the bottom bar: the layout leaves that room, so an app adds none. What is fixed to an edge of the screen keeps clear of an iPhone's camera and of its line at the bottom, by `env(safe-area-inset-*)`. They are 0 unless the app's page has `viewport-fit=cover` in its viewport, which an app made for a Home Screen sets.

## Filters

- A bar of filters holds on one line, above what it filters. Show the most used ones and put the rest behind the "Filters" button: in `HMDataGrid`'s `filters`, mark them `isSecondary`. Which ones show is a design choice of the page. The bar follows its slot's width, not the screen's: its fields shrink, then the search alone stays beside the button.
- The main action of a page that shows a table, such as `Add a charge`, is the grid's `action`, at the right of its filters, not a button at the top of the page.
- A filter says its name inside its field, as its placeholder, with an icon (`customProps.leftSection`), and has no title above.

## Dashboards

- A dashboard is a meta over rows (`ReactiveDashboard`): a page adds a chart type with `ChartBuilder.defineWidget`.
- Rows that are read, not compared, are one component: `list` (`ReactiveList`). Its options say what they are: the largest (`withBar`), what comes next (`dateKey`), what waits for the reader (`levelKey`). Add an option to it rather than a second list.
- `layout.h: 'content'` gives a list or a split the height of what it holds.

## Unused or legacy parts

Check with the user before building on these:

- `src/theme` (`HMThemeProvider`) provides an empty context that nothing reads.
- `src/auth` is not exported from `src/index.tsx`.
- The `response()` and `errorResponse()` helpers in `src/utils` have no callers.
