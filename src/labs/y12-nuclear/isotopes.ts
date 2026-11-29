import { isInStableBand } from './physics';

export const MAX_PROTONS = 20;
export const MAX_NEUTRONS = 30;

/** Index is the atomic number. */
const ELEMENTS = [
  ['', ''],
  ['hydrogen', 'H'],
  ['helium', 'He'],
  ['lithium', 'Li'],
  ['beryllium', 'Be'],
  ['boron', 'B'],
  ['carbon', 'C'],
  ['nitrogen', 'N'],
  ['oxygen', 'O'],
  ['fluorine', 'F'],
  ['neon', 'Ne'],
  ['sodium', 'Na'],
  ['magnesium', 'Mg'],
  ['aluminium', 'Al'],
  ['silicon', 'Si'],
  ['phosphorus', 'P'],
  ['sulfur', 'S'],
  ['chlorine', 'Cl'],
  ['argon', 'Ar'],
  ['potassium', 'K'],
  ['calcium', 'Ca'],
] as const;

export type NuclideReadings = {
  readonly nuclide: string;
  readonly notation: string;
  readonly element: string;
  readonly isInBand: boolean;
  readonly band: string;
  /** Holds $...$ maths. */
  readonly note: string;
};

export const nuclideReadings = (protons: number, neutrons: number): NuclideReadings => {
  const [element, symbol] = ELEMENTS[protons] ?? ['', '?'];
  const mass = protons + neutrons;
  const difference = neutrons - protons;
  const isInBand = isInStableBand(protons, neutrons);
  const balance = difference === 0 ? 'Protons and neutrons are equal in number.' : `N − Z = ${difference}.`;

  return {
    nuclide: `${element}-${mass}`,
    notation: `${mass} (mass) · ${protons} (atomic)`,
    element,
    isInBand,
    band: isInBand ? 'in the shaded band' : 'outside the shaded band (many stable nuclei lie here too)',
    note: `This is $^{${mass}}_{${protons}}\\mathrm{${symbol}}$: $${protons}$ protons and $${neutrons}$ neutrons. ${balance} Isotopes are the same element (same Z) with a different N. The band is a rough guide only for light nuclei: real stability depends on the balance of forces inside the nucleus.`,
  };
};

export type ChartGeometry = {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly cellWidth: number;
  readonly cellHeight: number;
};

export const chartGeometry = (width: number, height: number): ChartGeometry => {
  const left = 54;
  const right = width - 14;
  const top = 14;
  const bottom = height - 34;

  return { left, right, top, bottom, cellWidth: (right - left) / (MAX_NEUTRONS + 1), cellHeight: (bottom - top) / (MAX_PROTONS + 1) };
};

const clampBetween = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export const isInsideChart = ({ left, right, top, bottom }: ChartGeometry, x: number, y: number) => x >= left && x <= right && y >= top && y <= bottom;

/** The nucleus under a point on the chart. */
export const cellAt = ({ left, bottom, cellWidth, cellHeight }: ChartGeometry, x: number, y: number) => ({
  neutrons: clampBetween(Math.round((x - left) / cellWidth - 0.5), 0, MAX_NEUTRONS),
  protons: clampBetween(Math.round((bottom - y) / cellHeight - 0.5), 1, MAX_PROTONS),
});
