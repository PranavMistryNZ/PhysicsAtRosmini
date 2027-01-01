import { CellVertical, HALF_GAP, Junction, Lamp, Meter, METER_RADIUS, RESISTOR_EDGE, ResistorHorizontal, Wire } from '../../../components/content/worksheet/circuitParts';
import { Diagram, Label } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { solveCircuit, solveCombination } from '../circuits';

const OHM = '\\,\\Omega';
const SUPPLY_VOLTS = [6, 9, 12, 24] as const;
const LABEL_RISE = 22;

type Resistor = { readonly name: string; readonly x: number; readonly y: number; readonly ohms: number };

const ResistorWithLabel = ({ name, x, y, ohms }: Resistor) => (
  <>
    <ResistorHorizontal x={x} y={y} />
    <Label x={x} y={y - LABEL_RISE}>{`${name} = ${ohms} Ω`}</Label>
  </>
);

const COMBINATION_R1_OHMS = [10, 20, 30] as const;
const COMBINATION_R2_OHMS = [20, 30, 60] as const;
const COMBINATION_R3_OHMS = [30, 60, 120] as const;
const BATTERY_X = 60;
const BATTERY_Y = 130;
const TOP_RAIL_Y = 40;
const BOTTOM_RAIL_Y = 220;
const BRANCH_LEFT_X = 260;
const BRANCH_RIGHT_X = 420;
const R1_X = 150;
const BRANCH_RESISTOR_X = 340;
const UPPER_BRANCH_Y = 100;
const LOWER_BRANCH_Y = 180;

const CombinationFigure = ({ volts, r1, r2, r3 }: { readonly volts: number; readonly r1: number; readonly r2: number; readonly r3: number }) => (
  <Diagram width={520} height={250} label={`A ${volts} volt battery drives a current through a ${r1} ohm resistor R1 in series with two resistors in parallel: R2 of ${r2} ohms and R3 of ${r3} ohms.`}>
    <CellVertical x={BATTERY_X} y={BATTERY_Y} />
    <Label x={BATTERY_X - 16} y={BATTERY_Y + 4} anchor="end">{`${volts} V`}</Label>
    <Wire points={[[BATTERY_X, BATTERY_Y - HALF_GAP], [BATTERY_X, TOP_RAIL_Y], [R1_X - RESISTOR_EDGE, TOP_RAIL_Y]]} />
    <Wire points={[[R1_X + RESISTOR_EDGE, TOP_RAIL_Y], [BRANCH_LEFT_X, TOP_RAIL_Y], [BRANCH_LEFT_X, LOWER_BRANCH_Y], [BRANCH_RESISTOR_X - RESISTOR_EDGE, LOWER_BRANCH_Y]]} />
    <Wire points={[[BRANCH_LEFT_X, UPPER_BRANCH_Y], [BRANCH_RESISTOR_X - RESISTOR_EDGE, UPPER_BRANCH_Y]]} />
    <Wire points={[[BRANCH_RESISTOR_X + RESISTOR_EDGE, UPPER_BRANCH_Y], [BRANCH_RIGHT_X, UPPER_BRANCH_Y], [BRANCH_RIGHT_X, BOTTOM_RAIL_Y], [BATTERY_X, BOTTOM_RAIL_Y], [BATTERY_X, BATTERY_Y + HALF_GAP]]} />
    <Wire points={[[BRANCH_RESISTOR_X + RESISTOR_EDGE, LOWER_BRANCH_Y], [BRANCH_RIGHT_X, LOWER_BRANCH_Y]]} />
    <Junction x={BRANCH_LEFT_X} y={UPPER_BRANCH_Y} />
    <Junction x={BRANCH_RIGHT_X} y={LOWER_BRANCH_Y} />
    <ResistorWithLabel name="R₁" x={R1_X} y={TOP_RAIL_Y} ohms={r1} />
    <ResistorWithLabel name="R₂" x={BRANCH_RESISTOR_X} y={UPPER_BRANCH_Y} ohms={r2} />
    <ResistorWithLabel name="R₃" x={BRANCH_RESISTOR_X} y={LOWER_BRANCH_Y} ohms={r3} />
  </Diagram>
);

export const combinationCircuit:WorksheetTemplate = (random) => {
  const volts = pick(SUPPLY_VOLTS, random);
  const r1 = pick(COMBINATION_R1_OHMS, random);
  const r2 = pick(COMBINATION_R2_OHMS, random);
  const r3 = pick(COMBINATION_R3_OHMS, random);
  const solved = solveCombination(volts, r1, r2, r3);
  if (!solved) throw new Error(`solve combination circuit for ${volts} V, ${r1}, ${r2} and ${r3} ohms`);

  const { parallel, total, current, pairVolts, current2, current3 } = solved;
  const current2Without3 = volts / (r1 + r2);

  return {
    subject: 'Series and parallel resistors',
    context: `A $${volts}\\,\\text{V}$ battery with negligible internal resistance is connected to three resistors, as shown: $R_{1} = ${r1}${OHM}$ in series with $R_{2} = ${r2}${OHM}$ and $R_{3} = ${r3}${OHM}$, which are in parallel.`,
    figure: <CombinationFigure volts={volts} r1={r1} r2={r2} r3={r3} />,
    parts: [
      {
        question: 'Calculate the total resistance of the circuit and the current drawn from the battery.',
        model: `$\\dfrac{1}{R_{P}} = \\dfrac{1}{${r2}} + \\dfrac{1}{${r3}}$, so $R_{P} = ${texNumber(parallel, 3)}${OHM}$. $R_{T} = ${r1} + ${texNumber(parallel, 3)} = ${texNumber(total, 3)}${OHM}$. $I = \\dfrac{V}{R_{T}} = \\dfrac{${volts}}{${texNumber(total, 3)}} = ${texNumber(current, 3)}\\,\\text{A}$.`,
        lines: 6,
      },
      {
        question: `Calculate the voltage across the parallel pair and the current in $R_{3}$.`,
        model: `$V_{P} = V - IR_{1} = ${volts} - ${texNumber(current, 3)} \\times ${r1} = ${texNumber(pairVolts, 3)}\\,\\text{V}$. $I_{3} = \\dfrac{V_{P}}{R_{3}} = \\dfrac{${texNumber(pairVolts, 3)}}{${r3}} = ${texNumber(current3, 3)}\\,\\text{A}$.`,
        lines: 5,
      },
      {
        question: `Resistor $R_{3}$ is now removed from the circuit. Explain fully what happens to the current in $R_{2}$.`,
        model: `With $R_{3}$ removed, $R_{2}$ is the only resistor after $R_{1}$, so $R_{T} = ${r1} + ${r2} = ${r1 + r2}${OHM}$. The total resistance **rises**, so the battery current **falls**. The current in $R_{2}$ is now the whole circuit current, $I_{2} = \\dfrac{${volts}}{${r1 + r2}} = ${texNumber(current2Without3, 3)}\\,\\text{A}$. Before, the current in $R_{2}$ was $${texNumber(current2, 3)}\\,\\text{A}$. The current in $R_{2}$ **increases**, because the smaller circuit current means less voltage across $R_{1}$, so more of the battery voltage is across $R_{2}$.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Total resistance $= ${texNumber(total, 3)}${OHM}$.` },
      { level: 'A', text: `Battery current $= ${texNumber(current, 3)}\\,\\text{A}$.` },
      { level: 'M', text: `Voltage across the parallel pair $= ${texNumber(pairVolts, 3)}\\,\\text{V}$.` },
      { level: 'M', text: `Current in $R_{3} = ${texNumber(current3, 3)}\\,\\text{A}$.` },
      { level: 'E', text: `Removing $R_{3}$ raises the total resistance and lowers the circuit current, so $R_{1}$ takes less voltage and the current in $R_{2}$ rises to $${texNumber(current2Without3, 3)}\\,\\text{A}$.` },
    ],
  };
};

const SERIES_R1_OHMS = [10, 20, 30] as const;
const SERIES_R2_OHMS = [20, 40, 60] as const;
const LAMP_OHMS = [15, 30, 45] as const;
const RESISTOR_INCREASE_FACTOR = 2;
const SERIES_TOP_Y = 60;
const SERIES_BOTTOM_Y = 210;
const SERIES_RIGHT_X = 580;
const AMMETER_X = 120;
const SERIES_R1_X = 220;
const SERIES_R2_X = 330;
const LAMP_X = 450;
const VOLTMETER_Y = 130;
const VOLTMETER_LEFT_X = 275;
const VOLTMETER_RIGHT_X = 400;

const SeriesFigure = ({ volts, r1, r2, lampOhms }: { readonly volts: number; readonly r1: number; readonly r2: number; readonly lampOhms: number }) => (
  <Diagram width={640} height={250} label={`A ${volts} volt battery in series with an ammeter, a ${r1} ohm resistor R1, a ${r2} ohm resistor R2 and a ${lampOhms} ohm lamp. A voltmeter is connected across R2.`}>
    <CellVertical x={BATTERY_X} y={BATTERY_Y} />
    <Label x={BATTERY_X - 16} y={BATTERY_Y + 4} anchor="end">{`${volts} V`}</Label>
    <Wire points={[[BATTERY_X, BATTERY_Y - HALF_GAP], [BATTERY_X, SERIES_TOP_Y], [AMMETER_X - METER_RADIUS, SERIES_TOP_Y]]} />
    <Wire points={[[AMMETER_X + METER_RADIUS, SERIES_TOP_Y], [SERIES_R1_X - RESISTOR_EDGE, SERIES_TOP_Y]]} />
    <Wire points={[[SERIES_R1_X + RESISTOR_EDGE, SERIES_TOP_Y], [SERIES_R2_X - RESISTOR_EDGE, SERIES_TOP_Y]]} />
    <Wire points={[[SERIES_R2_X + RESISTOR_EDGE, SERIES_TOP_Y], [LAMP_X - METER_RADIUS, SERIES_TOP_Y]]} />
    <Wire points={[[LAMP_X + METER_RADIUS, SERIES_TOP_Y], [SERIES_RIGHT_X, SERIES_TOP_Y], [SERIES_RIGHT_X, SERIES_BOTTOM_Y], [BATTERY_X, SERIES_BOTTOM_Y], [BATTERY_X, BATTERY_Y + HALF_GAP]]} />
    <Wire points={[[VOLTMETER_LEFT_X, SERIES_TOP_Y], [VOLTMETER_LEFT_X, VOLTMETER_Y], [SERIES_R2_X - METER_RADIUS, VOLTMETER_Y]]} />
    <Wire points={[[SERIES_R2_X + METER_RADIUS, VOLTMETER_Y], [VOLTMETER_RIGHT_X, VOLTMETER_Y], [VOLTMETER_RIGHT_X, SERIES_TOP_Y]]} />
    <Junction x={VOLTMETER_LEFT_X} y={SERIES_TOP_Y} />
    <Junction x={VOLTMETER_RIGHT_X} y={SERIES_TOP_Y} />
    <Meter x={AMMETER_X} y={SERIES_TOP_Y} kind="A" />
    <Meter x={SERIES_R2_X} y={VOLTMETER_Y} kind="V" />
    <ResistorWithLabel name="R₁" x={SERIES_R1_X} y={SERIES_TOP_Y} ohms={r1} />
    <ResistorWithLabel name="R₂" x={SERIES_R2_X} y={SERIES_TOP_Y} ohms={r2} />
    <Lamp x={LAMP_X} y={SERIES_TOP_Y} />
    <Label x={LAMP_X} y={SERIES_TOP_Y - LABEL_RISE}>{`lamp ${lampOhms} Ω`}</Label>
  </Diagram>
);

export const meterCircuit:WorksheetTemplate = (random) => {
  const volts = pick(SUPPLY_VOLTS, random);
  const r1 = pick(SERIES_R1_OHMS, random);
  const r2 = pick(SERIES_R2_OHMS, random);
  const lampOhms = pick(LAMP_OHMS, random);
  const { totalResistance, current, voltages, powers } = solveCircuit('series', volts, [r1, r2, lampOhms]);
  const largerR1 = r1 * RESISTOR_INCREASE_FACTOR;
  const changed = solveCircuit('series', volts, [largerR1, r2, lampOhms]);
  const r2Volts = voltages[1] ?? 0;
  const lampPower = powers[2] ?? 0;
  const changedR2Volts = changed.voltages[1] ?? 0;
  const changedLampPower = changed.powers[2] ?? 0;

  return {
    subject: 'Series circuit with meters',
    context: `A $${volts}\\,\\text{V}$ battery with negligible internal resistance is connected in series with an ammeter, a $${r1}${OHM}$ resistor $R_{1}$, a $${r2}${OHM}$ resistor $R_{2}$ and a lamp of resistance $${lampOhms}${OHM}$. A voltmeter is connected across $R_{2}$, as shown. The meters are ideal.`,
    figure: <SeriesFigure volts={volts} r1={r1} r2={r2} lampOhms={lampOhms} />,
    parts: [
      {
        question: 'Calculate the total resistance of the circuit and the reading on the ammeter.',
        model: `$R_{T} = ${r1} + ${r2} + ${lampOhms} = ${texNumber(totalResistance, 3)}${OHM}$. $I = \\dfrac{V}{R_{T}} = \\dfrac{${volts}}{${texNumber(totalResistance, 3)}} = ${texNumber(current, 3)}\\,\\text{A}$.`,
        lines: 4,
      },
      {
        question: 'Calculate the reading on the voltmeter and the power of the lamp.',
        model: `$V_{2} = IR_{2} = ${texNumber(current, 3)} \\times ${r2} = ${texNumber(r2Volts, 3)}\\,\\text{V}$. $P = I^{2}R = ${texNumber(current, 3)}^{2} \\times ${lampOhms} = ${texNumber(lampPower, 3)}\\,\\text{W}$.`,
        lines: 4,
      },
      {
        question: `$R_{1}$ is replaced by a $${largerR1}${OHM}$ resistor. Explain fully what happens to the reading on the voltmeter and to the brightness of the lamp.`,
        model: `The total resistance **increases** to $${texNumber(changed.totalResistance, 3)}${OHM}$, and the battery voltage is unchanged, so the circuit current **falls** to $${texNumber(changed.current, 3)}\\,\\text{A}$. The same current is in every part of a series circuit. The voltmeter reads $V = IR_{2}$ and $R_{2}$ is unchanged, so the reading **falls** to $${texNumber(changedR2Volts, 3)}\\,\\text{V}$. The lamp power is $P = I^{2}R$, so it falls to $${texNumber(changedLampPower, 3)}\\,\\text{W}$ and the lamp is **dimmer**.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Total resistance $= ${texNumber(totalResistance, 3)}${OHM}$.` },
      { level: 'A', text: `Ammeter reading $= ${texNumber(current, 3)}\\,\\text{A}$.` },
      { level: 'M', text: `Voltmeter reading $= ${texNumber(r2Volts, 3)}\\,\\text{V}$.` },
      { level: 'M', text: `Lamp power $= ${texNumber(lampPower, 3)}\\,\\text{W}$.` },
      { level: 'E', text: `A larger $R_{1}$ raises the total resistance and lowers the current, so $V = IR_{2}$ falls to $${texNumber(changedR2Volts, 3)}\\,\\text{V}$ and $P = I^{2}R$ falls, so the lamp is dimmer.` },
    ],
  };
};

export const circuitTemplates = [combinationCircuit, meterCircuit] as const;
