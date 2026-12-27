import { JSONData } from '@/types';
import { getChartNumber } from './chart-option.util';

/** What a chart's `top` makes of the smallest names */
export const othersName = 'Others';

export interface INamedItem {
  name: string;
  /** The sum of its rows' values, null when none of them has one */
  value: number | null;
}

export interface INamedSum extends INamedItem {
  /** Its rows, as they are in `data` */
  rows: JSONData[];
}

interface INamedSums {
  /** The chart's rows, as they are in `data` */
  rows: JSONData[];
  /** The same rows, flattened */
  flatRows: JSONData[];
  nameKey: string;
  valueKey: string;
  /** Name of the rows whose name is empty */
  emptyName?: string;
}

/** The rows added up by name, in the order in which the names first appear */
export const getNamedSums = (params: INamedSums) => {
  const { rows, flatRows, nameKey, valueKey, emptyName = '' } = params;
  const sums = new Map<string, INamedSum>();
  flatRows.forEach((flatRow, index) => {
    const name = String(flatRow[nameKey] ?? '') || emptyName;
    const value = getChartNumber(flatRow[valueKey]);
    const sum = sums.get(name) ?? { name, value: null, rows: [] };
    if (!Number.isNaN(value)) sum.value = (sum.value ?? 0) + value;
    sum.rows.push(rows[index]);
    sums.set(name, sum);
  });
  return [...sums.values()];
};

export interface INamePlaces {
  /** The names that a chart draws, in their order */
  names: string[];
  /** The smallest ones, which `top` draws as one: `Others` */
  rest: string[];
}

/**
 * The places of a chart's names: the order in which they first appear, or with
 * `top` the largest first, and a name that is already `Others` last.
 */
export const getNamePlaces = (
  items: INamedItem[],
  top?: number
): INamePlaces => {
  const getSize = ({ name, value }: INamedItem) =>
    name === othersName ? -Infinity : (value ?? 0);
  const sorted = top
    ? [...items].sort((a, b) => getSize(b) - getSize(a))
    : items;
  const names = sorted.map(({ name }) => name);
  // The last one alone keeps its name.
  const count = top && names.length > top + 1 ? top : names.length;
  return { names: names.slice(0, count), rest: names.slice(count) };
};

interface IDrawnItems<TItem extends INamedItem> {
  items: TItem[];
  places: INamePlaces;
  hidden: string[];
  /** Adds up the smallest items as one */
  merge: (items: TItem[]) => TItem;
}

/**
 * What a chart draws, each name at its place: the names, hidden or not, then
 * the rest as one. A hidden name of the rest counts in no total, and comes last
 * for the legend to show it.
 */
export const getDrawnItems = <TItem extends INamedItem>(
  params: IDrawnItems<TItem>
) => {
  const { items, places, hidden, merge } = params;
  const { names, rest } = places;
  const order = [...names, ...rest];
  const sorted = [...items].sort(
    (a, b) => order.indexOf(a.name) - order.indexOf(b.name)
  );
  const isHidden = ({ name }: TItem) =>
    name !== othersName && hidden.includes(name);
  const smallest = sorted.filter(({ name }) => rest.includes(name));
  const shown = smallest.filter((item) => !isHidden(item));
  return [
    ...sorted.filter(({ name }) => !rest.includes(name)),
    ...(shown.length > 0 ? [{ ...merge(shown), name: othersName }] : []),
    ...smallest.filter(isHidden)
  ];
};

interface INameColors {
  places: INamePlaces;
  /** The names that the chart draws now */
  drawn: string[];
  top?: number;
  /** The theme's series colors */
  colors: string[];
  /** The color of `Others` */
  mutedColor: string;
}

/**
 * A color for each name that a chart draws: the one of its place, so that it
 * keeps it whatever range the chart follows. Of two names with the same one,
 * the first keeps it, and the other takes a free one.
 */
export const getNameColors = (params: INameColors) => {
  const { places, drawn, top, colors, mutedColor } = params;
  const nameColors: Record<string, string> = {};
  const isFree = (color: string) => !Object.values(nameColors).includes(color);
  places.names.forEach((name, index) => {
    if (!drawn.includes(name)) return;
    const own = colors[index % colors.length];
    nameColors[name] = isFree(own) ? own : (colors.find(isFree) ?? own);
  });
  if (top) nameColors[othersName] = mutedColor;
  return nameColors;
};
