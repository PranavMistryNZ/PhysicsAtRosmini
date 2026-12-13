import { fmt } from '../../simulation/format';

export type MeterLayout = 'series' | 'parallel';

/** A1 to A3 are places in the wiring where an ammeter replaces a plain wire. 'across-r1' is the wrong way: the ammeter connected across R1. Only series offers it: in parallel it would short the ideal supply itself. */
export type AmmeterSite = 'a1' | 'a2' | 'a3' | 'across-r1';

/** Where a voltmeter can be connected. 'in-line' is the wrong way: the voltmeter takes the place of the wire at A1. */
export type VoltmeterSite = 'r1' | 'r2' | 'supply' | 'wire' | 'in-line';

export type MeterPlacement = {
  readonly ammeters: readonly AmmeterSite[];
  readonly voltmeters: readonly VoltmeterSite[];
};

export type Ohms = readonly [number, number];

/** An ideal ammeter has no resistance. Plain wires get the same tiny value so the equations stay solvable. */
export const AMMETER_OHMS = 1e-6;
export const VOLTMETER_OHMS = 10e6;

/** Readings smaller than this in size are shown as 0, so a wire's rounding error does not look like a reading. */
const ZERO_READING = 1e-4;

type NodePair = readonly [from: number, to: number];
type SlotSite = 'a1' | 'a2' | 'a3';
type Link = { readonly nodes: NodePair; readonly ohms: number };

const GROUND = 0;
const SUPPLY = 1;
const FIRST_FREE_NODE = 2;
const SLOT_SITES: readonly SlotSite[] = ['a1', 'a2', 'a3'];

type Wiring = {
  readonly nodeCount: number;
  readonly slots: Readonly<Record<SlotSite, NodePair>>;
  readonly r1: NodePair;
  readonly r2: NodePair;
};

/** Series: supply, A1, R1, A2, R2, A3 and back. Parallel: supply, A1, then A2 with R1 beside A3 with R2. */
const WIRINGS: Readonly<Record<MeterLayout, Wiring>> = {
  series: { nodeCount: 6, slots: { a1: [SUPPLY, 2], a2: [3, 4], a3: [5, GROUND] }, r1: [2, 3], r2: [4, 5] },
  parallel: { nodeCount: 5, slots: { a1: [SUPPLY, 2], a2: [2, 3], a3: [2, 4] }, r1: [3, GROUND], r2: [4, GROUND] },
};

/** Gaussian elimination with partial pivoting on an augmented matrix. */
const solveLinear = (matrix: number[][]) => {
  const size = matrix.length;

  for (let column = 0; column < size; column++) {
    let pivot = column;
    for (let row = column + 1; row < size; row++) {
      if (Math.abs(matrix[row]?.[column] ?? 0) > Math.abs(matrix[pivot]?.[column] ?? 0)) pivot = row;
    }
    [matrix[column], matrix[pivot]] = [matrix[pivot] ?? [], matrix[column] ?? []];

    const pivotRow = matrix[column] ?? [];
    for (let row = column + 1; row < size; row++) {
      const target = matrix[row] ?? [];
      const factor = (target[column] ?? 0) / (pivotRow[column] ?? 1);
      for (let index = column; index <= size; index++) target[index] = (target[index] ?? 0) - factor * (pivotRow[index] ?? 0);
    }
  }

  const solution: number[] = [];
  for (let row = size - 1; row >= 0; row--) {
    const equation = matrix[row] ?? [];
    let rest = equation[size] ?? 0;
    for (let column = row + 1; column < size; column++) rest -= (equation[column] ?? 0) * (solution[column] ?? 0);
    solution[row] = rest / (equation[row] ?? 1);
  }

  return solution;
};

/** Node voltages by nodal analysis, with the ground at 0 V and the supply node at `volts`. */
const solveNodeVoltages = (nodeCount: number, volts: number, links: readonly Link[]) => {
  const unknowns = nodeCount - FIRST_FREE_NODE;
  const matrix = Array.from({ length: unknowns }, () => new Array<number>(unknowns + 1).fill(0));

  for (const { nodes, ohms } of links) {
    const conductance = 1 / ohms;
    for (const [self, other] of [nodes, [nodes[1], nodes[0]]] as const) {
      const row = matrix[self - FIRST_FREE_NODE];
      if (!row) continue;

      row[self - FIRST_FREE_NODE] = (row[self - FIRST_FREE_NODE] ?? 0) + conductance;
      if (other === SUPPLY) row[unknowns] = (row[unknowns] ?? 0) + conductance * volts;
      else if (other !== GROUND) row[other - FIRST_FREE_NODE] = (row[other - FIRST_FREE_NODE] ?? 0) - conductance;
    }
  }

  return [GROUND, volts, ...solveLinear(matrix)];
};

/** The meters a student has connected, the current through R1 and R2, and the supply current. Ideal supply; meters have the resistances above. */
export const solveMeters = (layout: MeterLayout, volts: number, [r1, r2]: Ohms, { ammeters, voltmeters }: MeterPlacement) => {
  const wiring = WIRINGS[layout];
  const isVoltmeterInLine = voltmeters.includes('in-line');

  const slotLinks: Readonly<Record<SlotSite, Link>> = {
    a1: { nodes: wiring.slots.a1, ohms: isVoltmeterInLine ? VOLTMETER_OHMS : AMMETER_OHMS },
    a2: { nodes: wiring.slots.a2, ohms: AMMETER_OHMS },
    a3: { nodes: wiring.slots.a3, ohms: AMMETER_OHMS },
  };
  const r1Link: Link = { nodes: wiring.r1, ohms: r1 };
  const r2Link: Link = { nodes: wiring.r2, ohms: r2 };
  const acrossLink: Link = { nodes: wiring.r1, ohms: AMMETER_OHMS };
  const voltmeterNodes: Readonly<Record<VoltmeterSite, NodePair>> = {
    r1: wiring.r1,
    r2: wiring.r2,
    supply: [SUPPLY, GROUND],
    wire: wiring.slots.a1,
    'in-line': wiring.slots.a1,
  };
  const loadLinks = voltmeters.filter((site) => site !== 'in-line').map((site): Link => ({ nodes: voltmeterNodes[site], ohms: VOLTMETER_OHMS }));
  const links = [...SLOT_SITES.map((site) => slotLinks[site]), r1Link, r2Link, ...(ammeters.includes('across-r1') ? [acrossLink] : []), ...loadLinks];

  const nodeVolts = solveNodeVoltages(wiring.nodeCount, volts, links);
  const drop = ([from, to]: NodePair) => (nodeVolts[from] ?? 0) - (nodeVolts[to] ?? 0);
  const currentIn = ({ nodes, ohms }: Link) => drop(nodes) / ohms;

  const ammeterReadings: Partial<Record<AmmeterSite, number>> = {};
  for (const site of ammeters) ammeterReadings[site] = currentIn(site === 'across-r1' ? acrossLink : slotLinks[site]);

  const voltmeterReadings: Partial<Record<VoltmeterSite, number>> = {};
  for (const site of voltmeters) voltmeterReadings[site] = drop(voltmeterNodes[site]);

  return {
    ammeters: ammeterReadings,
    voltmeters: voltmeterReadings,
    currents: [currentIn(r1Link), currentIn(r2Link)] as const,
    supplyCurrent: currentIn(slotLinks.a1),
  };
};

/** A reading with its unit, 0 when it is too small to be a real reading. */
export const formatReading = (value: number, unit: string) => (Math.abs(value) < ZERO_READING ? `0 ${unit}` : `${fmt(value)} ${unit}`);
