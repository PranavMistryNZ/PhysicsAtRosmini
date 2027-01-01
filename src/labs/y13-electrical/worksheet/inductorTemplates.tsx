import { Arrow, Diagram, Label, type Point } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { lineCurrent, lineLoss, lossPercent } from '../sims/gridMaths';
import { PRESET_SUPPLY_VOLTS, transformerOutputs, type TxParams } from '../sims/txMaths';
import { AcSource, ResistorHorizontal, RESISTOR_EDGE, Wire } from '../../../components/content/worksheet/circuitParts';

const PRIMARY_TURNS = [500, 1000, 2000] as const;
const SECONDARY_TURNS = [50, 100, 200] as const;
const LOAD_OHMS = [2, 5, 10] as const;
const EFFICIENCIES = [0.9, 0.95] as const;

const CORE_LEFT = 150;
const CORE_RIGHT = 290;
const CORE_TOP = 50;
const CORE_BOTTOM = 170;
const LEG_WIDTH = 30;
const CORE_MIDDLE_Y = (CORE_TOP + CORE_BOTTOM) / 2;
const TURN_PITCH = 12;
const TURN_OVERHANG = 6;
// Every question steps down, so the primary is drawn with more turns than the secondary.
const PRIMARY_DRAWN_TURNS = 7;
const SECONDARY_DRAWN_TURNS = 3;
const SOURCE_X = 100;
const SOURCE_RADIUS = 16;
const LOAD_X = 355;
const LOAD_RIGHT = 405;
const LABEL_Y = 196;

const CORE_OUTLINE = `M${CORE_LEFT},${CORE_TOP} H${CORE_RIGHT} V${CORE_BOTTOM} H${CORE_LEFT} Z`;
const CORE_WINDOW = `M${CORE_LEFT + LEG_WIDTH},${CORE_TOP + LEG_WIDTH} V${CORE_BOTTOM - LEG_WIDTH} H${CORE_RIGHT - LEG_WIDTH} V${CORE_TOP + LEG_WIDTH} Z`;

type Coil = { readonly turns: readonly (readonly [Point, Point])[]; readonly top: Point; readonly bottom: Point };

/**
 * Turns wound round one limb, centred on the core's middle. Only the front of each turn shows, slanting
 * down across the limb; the back passes behind the core to the start of the next turn. The last turn's
 * back comes out from behind the limb's outer edge, so the bottom lead starts on that edge.
 */
const coilOnLimb = (edgeX: number, outerX: number, innerX: number, turnCount: number): Coil => {
  const top = CORE_MIDDLE_Y - (turnCount * TURN_PITCH) / 2;
  const turns = Array.from({ length: turnCount }, (_, index): readonly [Point, Point] => {
    const y = top + index * TURN_PITCH;
    return [[outerX, y], [innerX, y + TURN_PITCH / 2]];
  });

  return { turns, top: [outerX, top], bottom: [edgeX, top + turnCount * TURN_PITCH] };
};

const PRIMARY = coilOnLimb(CORE_LEFT, CORE_LEFT - TURN_OVERHANG, CORE_LEFT + LEG_WIDTH + TURN_OVERHANG, PRIMARY_DRAWN_TURNS);
const SECONDARY = coilOnLimb(CORE_RIGHT, CORE_RIGHT + TURN_OVERHANG, CORE_RIGHT - LEG_WIDTH - TURN_OVERHANG, SECONDARY_DRAWN_TURNS);

const CoilTurns = ({ coil }: { readonly coil: Coil }) => (
  <>
    {coil.turns.map(([from, to]) => (
      <Wire key={from[1]} points={[from, to]} />
    ))}
  </>
);

const TransformerFigure = ({ primaryTurns, secondaryTurns, loadOhms }: { readonly primaryTurns: number; readonly secondaryTurns: number; readonly loadOhms: number }) => {
  const [primaryX, primaryTop] = PRIMARY.top;
  const primaryBottom = PRIMARY.bottom[1];
  const [secondaryX, secondaryTop] = SECONDARY.top;
  const secondaryBottom = SECONDARY.bottom[1];

  return (
    <Diagram width={440} height={210} label={`A transformer: a square iron core with a primary coil of ${primaryTurns} turns wound on the left limb and connected to a ${PRESET_SUPPLY_VOLTS} volt AC source, and a secondary coil of ${secondaryTurns} turns wound on the right limb and connected to a ${loadOhms} ohm load resistor.`}>
      <path d={`${CORE_OUTLINE} ${CORE_WINDOW}`} fill="currentColor" fillOpacity={0.12} stroke="currentColor" strokeWidth={1.6} />
      <CoilTurns coil={PRIMARY} />
      <CoilTurns coil={SECONDARY} />
      <Wire points={[PRIMARY.top, [SOURCE_X, primaryTop], [SOURCE_X, CORE_MIDDLE_Y - SOURCE_RADIUS]]} />
      <Wire points={[PRIMARY.bottom, [SOURCE_X, primaryBottom], [SOURCE_X, CORE_MIDDLE_Y + SOURCE_RADIUS]]} />
      <AcSource x={SOURCE_X} y={CORE_MIDDLE_Y} />
      <Wire points={[SECONDARY.top, [LOAD_X - RESISTOR_EDGE, secondaryTop]]} />
      <Wire points={[[LOAD_X + RESISTOR_EDGE, secondaryTop], [LOAD_RIGHT, secondaryTop], [LOAD_RIGHT, secondaryBottom], SECONDARY.bottom]} />
      <ResistorHorizontal x={LOAD_X} y={secondaryTop} />
      <Label x={SOURCE_X - SOURCE_RADIUS - 6} y={CORE_MIDDLE_Y + 4} anchor="end">
        {`${PRESET_SUPPLY_VOLTS} V AC`}
      </Label>
      <Label x={LOAD_X} y={secondaryTop - 14}>
        {`load ${loadOhms} Ω`}
      </Label>
      <Label x={(CORE_LEFT + CORE_RIGHT) / 2} y={CORE_TOP - 8}>
        iron core
      </Label>
      <Label x={primaryX} y={LABEL_Y} anchor="end">
        {`primary Nₚ = ${primaryTurns}`}
      </Label>
      <Label x={secondaryX} y={LABEL_Y} anchor="start">
        {`secondary Nₛ = ${secondaryTurns}`}
      </Label>
    </Diagram>
  );
};

const stepDownTransformer: WorksheetTemplate = (random) => {
  const primaryTurns = pick(PRIMARY_TURNS, random);
  const secondaryTurns = pick(SECONDARY_TURNS, random);
  const loadOhms = pick(LOAD_OHMS, random);
  const efficiency = pick(EFFICIENCIES, random);
  const params: TxParams = { isAc: true, primaryVolts: PRESET_SUPPLY_VOLTS, primaryTurns, secondaryTurns, loadOhms, efficiency };
  const { secondaryVolts, secondaryAmps, primaryAmps, powerOut, powerIn } = transformerOutputs(params);
  const primaryCurrent = primaryAmps ?? 0;
  const percent = Math.round(efficiency * 100);

  return {
    subject: 'Transformers',
    context: `A transformer has a primary coil of $${primaryTurns}$ turns connected to a $${PRESET_SUPPLY_VOLTS}\\,\\text{V}$ AC supply, and a secondary coil of $${secondaryTurns}$ turns connected to a $${loadOhms}\\,\\Omega$ load. The transformer is $${percent}\\%$ efficient.`,
    figure: <TransformerFigure primaryTurns={primaryTurns} secondaryTurns={secondaryTurns} loadOhms={loadOhms} />,
    parts: [
      {
        question: 'Calculate the voltage across the load.',
        model: `$\\dfrac{V_s}{V_p} = \\dfrac{N_s}{N_p}$, so $V_s = ${PRESET_SUPPLY_VOLTS} \\times \\dfrac{${secondaryTurns}}{${primaryTurns}} = ${texNumber(secondaryVolts, 3)}\\,\\text{V}$`,
        lines: 3,
      },
      {
        question: 'Calculate the current in the load, and the current drawn from the supply.',
        model: `$I_s = \\dfrac{V_s}{R} = \\dfrac{${texNumber(secondaryVolts, 3)}}{${loadOhms}} = ${texNumber(secondaryAmps, 3)}\\,\\text{A}$. Power out $= V_s I_s = ${texNumber(powerOut, 3)}\\,\\text{W}$, so power in $= \\dfrac{${texNumber(powerOut, 3)}}{${efficiency}} = ${texNumber(powerIn, 3)}\\,\\text{W}$ and $I_p = \\dfrac{P_{in}}{V_p} = ${texNumber(primaryCurrent, 3)}\\,\\text{A}$`,
        lines: 5,
      },
      {
        question: 'The same transformer is connected to a DC supply of the same voltage. Explain fully why there is no voltage across the load in the steady state, and where the lost power goes when it is connected to the AC supply.',
        model: `The voltage induced in the secondary depends on the **rate of change** of magnetic flux through it: $\\varepsilon = -N\\dfrac{\\Delta\\Phi}{\\Delta t}$. A steady DC current in the primary produces a steady flux, so $\\dfrac{\\Delta\\Phi}{\\Delta t} = 0$ and no emf is induced in the secondary. With AC the primary current, and so the flux in the core, keeps changing, which induces an emf in the secondary. The ratio of the turns sets the voltage ratio. The input power ${texNumber(powerIn, 3)} W is greater than the output ${texNumber(powerOut, 3)} W because the difference of $${texNumber(powerIn - powerOut, 3)}\\,\\text{W}$ is lost as heat in the coil resistance and through eddy currents in the core.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `$V_s = V_p N_s / N_p = ${texNumber(secondaryVolts, 3)}\\,\\text{V}$.` },
      { level: 'A', text: `$I_s = V_s / R = ${texNumber(secondaryAmps, 3)}\\,\\text{A}$.` },
      { level: 'M', text: `Power in $= P_{out} / ${efficiency} = ${texNumber(powerIn, 3)}\\,\\text{W}$, so $I_p = ${texNumber(primaryCurrent, 3)}\\,\\text{A}$.` },
      { level: 'M', text: 'DC gives a constant flux, so the flux is not changing and there is no induced emf.' },
      { level: 'E', text: `Links the changing flux to the induced emf through $\\varepsilon = -N\\Delta\\Phi/\\Delta t$ and explains the $${texNumber(powerIn - powerOut, 3)}\\,\\text{W}$ loss as heat in the coils and eddy currents in the core.` },
    ],
  };
};

const TRANSMITTED_WATTS = [1e6, 2e6] as const;
const LINE_VOLTS = [33e3, 66e3, 110e3] as const;
const LINE_OHMS = [10, 20, 40] as const;
const VOLTAGE_FACTOR = 10;

const STATION_X = 30;
const TOWN_X = 340;
const BOX_TOP = 60;
const BOX_SIZE = 70;
const LINE_Y = BOX_TOP + BOX_SIZE / 2;
const LINE_RESISTOR_X = 210;

const GridFigure = ({ kilovolts, lineOhms }: { readonly kilovolts: number; readonly lineOhms: number }) => (
  <Diagram width={440} height={170} label={`A power station sends electrical power along a transmission line of resistance ${lineOhms} ohms at ${kilovolts} kilovolts to a town.`}>
    <rect x={STATION_X} y={BOX_TOP} width={BOX_SIZE} height={BOX_SIZE} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <rect x={TOWN_X} y={BOX_TOP} width={BOX_SIZE} height={BOX_SIZE} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Wire points={[[STATION_X + BOX_SIZE, LINE_Y], [LINE_RESISTOR_X - RESISTOR_EDGE, LINE_Y]]} />
    <Wire points={[[LINE_RESISTOR_X + RESISTOR_EDGE, LINE_Y], [TOWN_X, LINE_Y]]} />
    <ResistorHorizontal x={LINE_RESISTOR_X} y={LINE_Y} />
    <Arrow from={[STATION_X + BOX_SIZE + 20, LINE_Y - 24]} to={[STATION_X + BOX_SIZE + 70, LINE_Y - 24]} />
    <Label x={STATION_X + BOX_SIZE + 45} y={LINE_Y - 32}>
      I
    </Label>
    <Label x={STATION_X + BOX_SIZE / 2} y={LINE_Y + 4}>
      station
    </Label>
    <Label x={TOWN_X + BOX_SIZE / 2} y={LINE_Y + 4}>
      town
    </Label>
    <Label x={LINE_RESISTOR_X} y={LINE_Y + 34}>
      {`line resistance ${lineOhms} Ω`}
    </Label>
    <Label x={LINE_RESISTOR_X} y={LINE_Y - 20}>
      {`${kilovolts} kV`}
    </Label>
  </Diagram>
);

const transmissionLoss: WorksheetTemplate = (random) => {
  const watts = pick(TRANSMITTED_WATTS, random);
  const volts = pick(LINE_VOLTS, random);
  const lineOhms = pick(LINE_OHMS, random);
  const highVolts = volts * VOLTAGE_FACTOR;
  const amps = lineCurrent(watts, volts);
  const loss = lineLoss(watts, volts, lineOhms);
  const percent = lossPercent(watts, volts, lineOhms);
  const highPercent = lossPercent(watts, highVolts, lineOhms);

  return {
    subject: 'Power transmission',
    context: `A power station sends $${texNumber(watts, 3)}\\,\\text{W}$ of electrical power along a transmission line of resistance $${lineOhms}\\,\\Omega$ to a town. The power is transmitted at $${texNumber(volts, 3)}\\,\\text{V}$.`,
    figure: <GridFigure kilovolts={volts / 1e3} lineOhms={lineOhms} />,
    parts: [
      {
        question: 'Calculate the current in the transmission line.',
        model: `$I = \\dfrac{P}{V} = \\dfrac{${texNumber(watts, 3)}}{${texNumber(volts, 3)}} = ${texNumber(amps, 3)}\\,\\text{A}$`,
        lines: 3,
      },
      {
        question: 'Calculate the power lost as heat in the line, and write it as a percentage of the power sent.',
        model: `$P_{lost} = I^{2}R = ${texNumber(amps, 3)}^{2} \\times ${lineOhms} = ${texNumber(loss, 3)}\\,\\text{W}$, which is $\\dfrac{${texNumber(loss, 3)}}{${texNumber(watts, 3)}} \\times 100 = ${texNumber(percent, 3)}\\%$`,
        lines: 4,
      },
      {
        question: `The station now sends the same power at ${VOLTAGE_FACTOR} times the voltage. Calculate the new percentage loss, and explain fully why transmitting at a higher voltage wastes less power.`,
        model: `For the same power, $I = P/V$ falls by a factor of ${VOLTAGE_FACTOR}. The heating loss $P = I^{2}R$ depends on the **square** of the current, so it falls by a factor of $${VOLTAGE_FACTOR}^{2} = ${VOLTAGE_FACTOR ** 2}$ while $R$ is unchanged. New loss $= ${texNumber(highPercent, 3)}\\%$. A transformer steps the voltage up at the station, so the same power is delivered with a much smaller current, and then steps it down again for the town.`,
        lines: 6,
      },
    ],
    points: [
      { level: 'A', text: `$I = P/V = ${texNumber(amps, 3)}\\,\\text{A}$.` },
      { level: 'A', text: `$P_{lost} = I^{2}R = ${texNumber(loss, 3)}\\,\\text{W}$.` },
      { level: 'M', text: `Percentage lost $= ${texNumber(percent, 3)}\\%$.` },
      { level: 'M', text: `At ${VOLTAGE_FACTOR} times the voltage the loss is $${texNumber(highPercent, 3)}\\%$.` },
      { level: 'E', text: `Explains that the current falls by ${VOLTAGE_FACTOR} for the same power and the loss depends on $I^{2}$, so it falls by ${VOLTAGE_FACTOR ** 2}, with a transformer used to change the voltage.` },
    ],
  };
};

export const inductorTemplates = [stepDownTransformer, transmissionLoss] as const;
