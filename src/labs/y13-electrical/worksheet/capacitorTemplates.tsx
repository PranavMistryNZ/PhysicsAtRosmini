import { Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { plateReadings, type PlateSetup } from '../sims/plateMaths';
import { capacitorVolts, timeConstant, type RcParts } from '../sims/rcMaths';
import { CellVertical, HALF_GAP, PlatesVertical, RESISTOR_EDGE, ResistorHorizontal, Wire } from '../../../components/content/worksheet/circuitParts';

const EPSILON_0_TEX = '8.85\\times 10^{-12}';

const SUPPLY_VOLTS = [6, 9, 12] as const;
const RESISTANCES_KILOOHM = [2, 5, 10] as const;
const CAPACITANCES_MICROFARAD = [100, 220, 470] as const;

const PLATE_AREAS_CM2 = [100, 200, 400] as const;
const PLATE_GAPS_MM = [1, 2, 4] as const;
type Dielectric = readonly [material: string, relativePermittivity: number];

const DIELECTRICS: readonly [Dielectric, ...Dielectric[]] = [
  ['glass', 6],
  ['paper', 3.5],
  ['mica', 5.4],
];

const SQUARE_CM_IN_SQUARE_M = 1e-4;
const MM_IN_M = 1e-3;
const MICRO = 1e-6;
const KILO = 1e3;

const LOOP_LEFT = 40;
const LOOP_RIGHT = 380;
const LOOP_TOP = 40;
const LOOP_BOTTOM = 160;
const LOOP_MIDDLE = 100;
const RESISTOR_X = 130;
const SWITCH_LEFT = 230;
const SWITCH_RIGHT = 270;

const RcFigure = ({ volts, kiloOhms, microFarads }: { readonly volts: number; readonly kiloOhms: number; readonly microFarads: number }) => (
  <Diagram width={420} height={200} label={`A series circuit: a ${volts} volt cell, a ${kiloOhms} kilohm resistor, a switch and a ${microFarads} microfarad capacitor in one loop.`}>
    <Wire points={[[LOOP_LEFT, LOOP_TOP], [LOOP_LEFT, LOOP_MIDDLE - HALF_GAP]]} />
    <Wire points={[[LOOP_LEFT, LOOP_MIDDLE + HALF_GAP], [LOOP_LEFT, LOOP_BOTTOM], [LOOP_RIGHT, LOOP_BOTTOM], [LOOP_RIGHT, LOOP_MIDDLE + HALF_GAP]]} />
    <Wire points={[[LOOP_LEFT, LOOP_TOP], [RESISTOR_X - RESISTOR_EDGE, LOOP_TOP]]} />
    <Wire points={[[RESISTOR_X + RESISTOR_EDGE, LOOP_TOP], [SWITCH_LEFT, LOOP_TOP]]} />
    <Wire points={[[SWITCH_LEFT, LOOP_TOP], [SWITCH_RIGHT - 6, LOOP_TOP - 14]]} />
    <Wire points={[[SWITCH_RIGHT, LOOP_TOP], [LOOP_RIGHT, LOOP_TOP], [LOOP_RIGHT, LOOP_MIDDLE - HALF_GAP]]} />
    <ResistorHorizontal x={RESISTOR_X} y={LOOP_TOP} />
    <CellVertical x={LOOP_LEFT} y={LOOP_MIDDLE} />
    <PlatesVertical x={LOOP_RIGHT} y={LOOP_MIDDLE} />
    <Label x={RESISTOR_X} y={LOOP_TOP - 16}>
      {`R = ${kiloOhms} kΩ`}
    </Label>
    <Label x={(SWITCH_LEFT + SWITCH_RIGHT) / 2} y={LOOP_TOP - 24}>
      switch
    </Label>
    <Label x={LOOP_LEFT + 22} y={LOOP_MIDDLE + 4} anchor="start">
      {`${volts} V`}
    </Label>
    <Label x={LOOP_RIGHT - 22} y={LOOP_MIDDLE + 4} anchor="end">
      {`C = ${microFarads} μF`}
    </Label>
  </Diagram>
);

const charging: WorksheetTemplate = (random) => {
  const emf = pick(SUPPLY_VOLTS, random);
  const kiloOhms = pick(RESISTANCES_KILOOHM, random);
  const microFarads = pick(CAPACITANCES_MICROFARAD, random);
  const parts: RcParts = { emf, ohms: kiloOhms * KILO, farads: microFarads * MICRO, bulbOhms: 0 };
  const tau = timeConstant(parts);
  const voltsAtTau = capacitorVolts({ pos: 'A', t: tau, startVolts: 0 }, parts);
  const charge = parts.farads * emf;
  const energy = 0.5 * parts.farads * emf * emf;
  const startAmps = emf / parts.ohms;

  return {
    subject: 'Capacitor charging',
    context: `A $${microFarads}\\,\\mu\\text{F}$ capacitor, initially uncharged, is connected in series with a $${kiloOhms}\\,\\text{k}\\Omega$ resistor, a switch and a $${emf}\\,\\text{V}$ cell of negligible internal resistance, as shown. The switch is closed at $t = 0$.`,
    figure: <RcFigure volts={emf} kiloOhms={kiloOhms} microFarads={microFarads} />,
    parts: [
      {
        question: 'Calculate the time constant of the circuit.',
        model: `$\\tau = RC = ${kiloOhms * KILO} \\times ${microFarads}\\times 10^{-6} = ${texNumber(tau, 3)}\\,\\text{s}$`,
        lines: 3,
      },
      {
        question: 'Calculate the charge on the capacitor, and the energy stored in it, once it is fully charged.',
        model: `Fully charged, the capacitor voltage equals the cell voltage. $Q = CV = ${microFarads}\\times 10^{-6} \\times ${emf} = ${texNumber(charge, 3)}\\,\\text{C}$ and $E = \\tfrac{1}{2}CV^{2} = \\tfrac{1}{2} \\times ${microFarads}\\times 10^{-6} \\times ${emf}^{2} = ${texNumber(energy, 3)}\\,\\text{J}$`,
        lines: 5,
      },
      {
        question: 'Explain fully how the current in the circuit and the voltage across the capacitor change after the switch is closed. Use the time constant in your answer, and state the current at $t = 0$.',
        model: `At $t = 0$ the capacitor is uncharged, so all of the cell voltage is across the resistor: $I = \\dfrac{V}{R} = \\dfrac{${emf}}{${kiloOhms * KILO}} = ${texNumber(startAmps, 3)}\\,\\text{A}$. Charge flows onto the plates, so the capacitor voltage **rises**. The resistor now has less voltage across it ($V_R = V - V_C$), so the current **falls**, and charge builds up more slowly. The changes are fastest at the start and slow down smoothly, never quite finishing. After one time constant the capacitor voltage has risen by about 63% of the way to ${emf} V, which is $${texNumber(voltsAtTau, 3)}\\,\\text{V}$. The current stops when $V_C = V$.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `$\\tau = RC = ${texNumber(tau, 3)}\\,\\text{s}$.` },
      { level: 'A', text: `$Q = ${texNumber(charge, 3)}\\,\\text{C}$ and $E = ${texNumber(energy, 3)}\\,\\text{J}$.` },
      { level: 'M', text: `Initial current $= V/R = ${texNumber(startAmps, 3)}\\,\\text{A}$, because the capacitor has no voltage at the start.` },
      { level: 'M', text: 'The capacitor voltage rises as charge builds up, so the voltage across the resistor and the current both fall.' },
      { level: 'E', text: `Linked explanation: the rate slows as $V_C$ approaches $V$, about 63% of the change is done in one $\\tau$ ($${texNumber(voltsAtTau, 3)}\\,\\text{V}$), and the current reaches zero when $V_C = V$.` },
    ],
  };
};

const PLATE_LEFT = 120;
const PLATE_RIGHT = 280;
const UPPER_PLATE_Y = 70;
const LOWER_PLATE_Y = 110;
const CELL_X = 60;

const PlatesFigure = ({ volts, areaCm2, gapMm }: { readonly volts: number; readonly areaCm2: number; readonly gapMm: number }) => (
  <Diagram width={420} height={170} label={`Two parallel metal plates of area ${areaCm2} square centimetres, ${gapMm} millimetres apart, connected across a ${volts} volt cell.`}>
    <line x1={PLATE_LEFT} y1={UPPER_PLATE_Y} x2={PLATE_RIGHT} y2={UPPER_PLATE_Y} stroke="currentColor" strokeWidth={3} />
    <line x1={PLATE_LEFT} y1={LOWER_PLATE_Y} x2={PLATE_RIGHT} y2={LOWER_PLATE_Y} stroke="currentColor" strokeWidth={3} />
    <Wire points={[[CELL_X, UPPER_PLATE_Y - 40], [CELL_X, 84]]} />
    <Wire points={[[CELL_X, UPPER_PLATE_Y - 40], [(PLATE_LEFT + PLATE_RIGHT) / 2, UPPER_PLATE_Y - 40], [(PLATE_LEFT + PLATE_RIGHT) / 2, UPPER_PLATE_Y]]} />
    <Wire points={[[CELL_X, 96], [CELL_X, LOWER_PLATE_Y + 40], [(PLATE_LEFT + PLATE_RIGHT) / 2, LOWER_PLATE_Y + 40], [(PLATE_LEFT + PLATE_RIGHT) / 2, LOWER_PLATE_Y]]} />
    <CellVertical x={CELL_X} y={90} />
    <Label x={CELL_X + 22} y={94} anchor="start">
      {`${volts} V`}
    </Label>
    <Measure from={[PLATE_RIGHT + 24, UPPER_PLATE_Y]} to={[PLATE_RIGHT + 24, LOWER_PLATE_Y]} label={`d = ${gapMm} mm`} side="right" />
    <Label x={(PLATE_LEFT + PLATE_RIGHT) / 2 + 20} y={UPPER_PLATE_Y + 25}>
      {`plate area A = ${areaCm2} cm²`}
    </Label>
  </Diagram>
);

const dielectricInserted: WorksheetTemplate = (random) => {
  const volts = pick(SUPPLY_VOLTS, random);
  const areaCm2 = pick(PLATE_AREAS_CM2, random);
  const gapMm = pick(PLATE_GAPS_MM, random);
  const [material, relativePermittivity] = pick(DIELECTRICS, random);
  const air: PlateSetup = { relativePermittivity, inserted: 0, areaM2: areaCm2 * SQUARE_CM_IN_SQUARE_M, gapM: gapMm * MM_IN_M };
  const filled: PlateSetup = { ...air, inserted: 1 };
  const before = plateReadings(air, volts, undefined);
  const after = plateReadings(filled, volts, before.charge);

  return {
    subject: 'Parallel plate capacitor',
    context: `Two parallel plates, each of area $${areaCm2}\\,\\text{cm}^{2}$ and $${gapMm}\\,\\text{mm}$ apart in air, are connected across a $${volts}\\,\\text{V}$ cell until fully charged. The cell is then disconnected. A sheet of ${material} (relative permittivity $${relativePermittivity}$) that fills the whole gap is then slid between the plates. Use $\\varepsilon_0 = 8.85 \\times 10^{-12}\\,\\text{F m}^{-1}$.`,
    figure: <PlatesFigure volts={volts} areaCm2={areaCm2} gapMm={gapMm} />,
    parts: [
      {
        question: 'Calculate the capacitance of the plates before the sheet is inserted.',
        model: `$C = \\dfrac{\\varepsilon_0 A}{d} = \\dfrac{${EPSILON_0_TEX} \\times ${texNumber(air.areaM2, 3)}}{${texNumber(air.gapM, 3)}} = ${texNumber(before.capacitance, 3)}\\,\\text{F}$`,
        lines: 4,
      },
      {
        question: 'Calculate the charge on the plates when the cell is disconnected.',
        model: `$Q = CV = ${texNumber(before.capacitance, 3)} \\times ${volts} = ${texNumber(before.charge, 3)}\\,\\text{C}$`,
        lines: 3,
      },
      {
        question: `The sheet is slid in with the cell still disconnected. Calculate the new voltage across the plates and the energy stored, and explain fully why the stored energy changes.`,
        model: `The capacitance rises to $C' = \\varepsilon_r C = ${relativePermittivity} \\times ${texNumber(before.capacitance, 3)} = ${texNumber(after.capacitance, 3)}\\,\\text{F}$. With the cell disconnected the charge cannot leave, so $Q$ stays at $${texNumber(before.charge, 3)}\\,\\text{C}$ and $V' = \\dfrac{Q}{C'} = ${texNumber(after.volts, 3)}\\,\\text{V}$. The energy is $E' = \\tfrac{1}{2}QV' = ${texNumber(after.energy, 3)}\\,\\text{J}$, down from $${texNumber(before.energy, 3)}\\,\\text{J}$. The energy falls because the dielectric is **pulled in** by the plates' field, so the field does work on the sheet and the stored energy is reduced by that amount. The same charge now gives a smaller voltage, so less energy is stored.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `$C = \\varepsilon_0 A/d = ${texNumber(before.capacitance, 3)}\\,\\text{F}$.` },
      { level: 'A', text: `$Q = CV = ${texNumber(before.charge, 3)}\\,\\text{C}$.` },
      { level: 'M', text: `Charge is constant, so $V' = Q/C' = ${texNumber(after.volts, 3)}\\,\\text{V}$.` },
      { level: 'M', text: `New energy $= \\tfrac{1}{2}QV' = ${texNumber(after.energy, 3)}\\,\\text{J}$, less than before.` },
      { level: 'E', text: 'Explains that the field pulls the dielectric in and does work on it, so the stored energy decreases, with the fixed charge and larger capacitance giving a lower voltage.' },
    ],
  };
};

export const capacitorTemplates = [charging, dielectricInserted] as const;
