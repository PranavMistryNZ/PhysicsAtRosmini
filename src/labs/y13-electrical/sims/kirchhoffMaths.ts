export type KirchhoffCircuit = { readonly e1: number; readonly e2: number; readonly r1: number; readonly r2: number; readonly r3: number };

/** Which way the student drew each arrow and loop. d: +1 is the default arrow (i1 up, i2 down, i3 down). Loops: +1 clockwise. */
export type KirchhoffChoices = { readonly d: readonly [number, number, number]; readonly left: number; readonly right: number };

export const DEFAULT_CHOICES: KirchhoffChoices = { d: [1, 1, 1], left: 1, right: 1 };

/** Real currents: I1 up the left branch, I2 down the right, I3 down the middle. */
export const solveCircuit = ({ e1, e2, r1, r2, r3 }: KirchhoffCircuit) => {
  const topVolts = (e1 / r1 + e2 / r2) / (1 / r1 + 1 / r2 + 1 / r3);

  return { topVolts, i1: (e1 - topVolts) / r1, i2: (topVolts - e2) / r2, i3: topVolts / r3 };
};

/** Does the student's arrow k (0 to 2) point up, towards X? */
export const arrowUp = (k: number, { d }: KirchhoffChoices) => (k === 0 ? (d[0] ?? 1) > 0 : (d[k] ?? 1) < 0);

/** The student's signed i1, i2, i3. */
export const signedCurrents = (circuit: KirchhoffCircuit, choices: KirchhoffChoices) => {
  const { i1, i2, i3 } = solveCircuit(circuit);

  return [choices.d[0] * i1, choices.d[1] * i2, choices.d[2] * i3] as const;
};

export const twoPlaces = (value: number) => (Math.abs(value) < 0.005 ? 0 : value).toFixed(2);
const bracketed = (value: number) => (value < 0 ? `(${twoPlaces(value)})` : twoPlaces(value));

type Term = { readonly sign: 1 | -1; readonly symbol: string; readonly value: number };

const equation = (terms: readonly Term[]) => {
  const tex = terms.map(({ sign, symbol }, index) => `${sign < 0 ? '-' : index ? '+' : ''}${symbol}`).join(' ');
  const numbers = terms.map(({ sign, value }, index) => `${sign < 0 ? (index ? ' − ' : '−') : index ? ' + ' : ''}${bracketed(value)}`).join('');
  const sum = terms.reduce((total, { sign, value }) => total + sign * value, 0);

  return { tex, numbers, sum };
};

const list = (items: readonly string[]) => (items.length < 3 ? items.join(' and ') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);
const currentName = (k: number) => `$\\mathrm{I}_${k + 1}$`;

export const junctionEquation = (values: readonly number[], choices: KirchhoffChoices) => {
  const terms = [0, 1, 2].map((k): Term => ({ sign: arrowUp(k, choices) ? -1 : 1, symbol: `I_${k + 1}`, value: values[k] ?? 0 }));
  const arriving = [0, 1, 2].filter((k) => !arrowUp(k, choices)).map(currentName);
  const leaving = [0, 1, 2].filter((k) => arrowUp(k, choices)).map(currentName);
  const all = '$\\mathrm{I}_1$, $\\mathrm{I}_2$ and $\\mathrm{I}_3$';
  let words = `${list(arriving)}${arriving.length > 1 ? ' arrive' : ' arrives'}; ${list(leaving)}${leaving.length > 1 ? ' leave' : ' leaves'}`;
  if (arriving.length === 3) words = `${all} all arrive, so at least one of them must come out negative`;
  if (leaving.length === 3) words = `${all} all leave, so at least one of them must come out negative`;

  return { ...equation(terms), words };
};

type Step = readonly [kind: 'cell' | 'resistor', index: number, up: boolean];

const LEFT_CLOCKWISE: readonly Step[] = [['cell', 0, true], ['resistor', 0, true], ['resistor', 2, false]];
const LEFT_ANTICLOCKWISE: readonly Step[] = [['resistor', 2, true], ['resistor', 0, false], ['cell', 0, false]];
const RIGHT_CLOCKWISE: readonly Step[] = [['resistor', 2, true], ['resistor', 1, false], ['cell', 1, false]];
const RIGHT_ANTICLOCKWISE: readonly Step[] = [['cell', 1, true], ['resistor', 1, true], ['resistor', 2, false]];

export const loopEquation = (which: 'left' | 'right', circuit: KirchhoffCircuit, values: readonly number[], choices: KirchhoffChoices) => {
  const isClockwise = (which === 'left' ? choices.left : choices.right) > 0;
  const steps = which === 'left' ? (isClockwise ? LEFT_CLOCKWISE : LEFT_ANTICLOCKWISE) : isClockwise ? RIGHT_CLOCKWISE : RIGHT_ANTICLOCKWISE;
  const emfs = [circuit.e1, circuit.e2];
  const resistances = [circuit.r1, circuit.r2, circuit.r3];

  const parts = steps.map(([kind, index, up]) => {
    const n = index + 1;
    if (kind === 'cell') {
      const sign = up ? 1 : -1;
      const words = `${up ? 'up' : 'down'} through cell ${n}: you leave at ${up ? '+' : '−'}, so $${up ? '+' : '-'}\\varepsilon_${n}$`;

      return { term: { sign, symbol: `\\varepsilon_${n}`, value: emfs[index] ?? 0 } satisfies Term, words };
    }
    const withArrow = up === arrowUp(index, choices);
    const words = `${up ? 'up' : 'down'} through $R_${n}$ ${withArrow ? 'with' : 'against'} $\\mathrm{I}_${n}$: you leave at ${withArrow ? '−' : '+'}, so $${withArrow ? '-' : '+'}I_${n}R_${n}$`;

    return { term: { sign: withArrow ? -1 : 1, symbol: `I_${n}R_${n}`, value: (values[index] ?? 0) * (resistances[index] ?? 0) } satisfies Term, words };
  });
  const lead = which === 'left' ? 'Follow the loop arrow. Each term takes the sign of the end of the component you leave by (the end the loop arrow points to). ' : 'Same rule: the sign of the end you leave by. ';

  return { ...equation(parts.map(({ term }) => term)), isClockwise, words: `${lead}From Y, ${parts.map(({ words }) => words).join('; then ')}.` };
};

export const negativeCurrents = (values: readonly number[]) => [0, 1, 2].filter((k) => (values[k] ?? 0) < -0.004);
