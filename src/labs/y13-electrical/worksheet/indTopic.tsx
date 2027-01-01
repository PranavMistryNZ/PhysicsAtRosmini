import { Arrow, Diagram, Label } from '../../../components/content/worksheet/Diagram';
import { oneQuestionEach, pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { RESISTOR_EDGE, ResistorHorizontal, Wire } from '../../../components/content/worksheet/circuitParts';
import { texNumber } from '../../../simulation/texNumber';

import { inductorTemplates } from './inductorTemplates';
import { LoopFigure } from './LoopFigure';
import { backEmf, inductorCurrent, maxCurrent, timeConstant, type LrParts, type LrPhase } from '../sims/lrMaths';
import { storedEnergy } from '../sims/offMaths';

const SUPPLY_VOLTS = [6, 9, 12] as const;
const INDUCTANCES_HENRY = [0.5, 1, 2] as const;
const LR_RESISTANCES_OHM = [10, 20, 50] as const;

const TURNS = [50, 100, 200] as const;
const FLUX_CHANGES_MICROWEBER = [20, 50, 100] as const;
const PUSH_SECONDS = [0.05, 0.1, 0.2] as const;
const CIRCUIT_OHMS = [2, 5, 10] as const;
const MICRO = 1e-6;
const MILLI = 1e-3;

const n = (value: number) => texNumber(value, 3);

const lrSwitchOn: WorksheetTemplate = (random) => {
  const emf = pick(SUPPLY_VOLTS, random);
  const henries = pick(INDUCTANCES_HENRY, random);
  const ohms = pick(LR_RESISTANCES_OHM, random);
  const parts: LrParts = { emf, henries, ohms, innerOhms: 0 };
  const tau = timeConstant(parts);
  const finalAmps = maxCurrent(parts);
  const oneTau: LrPhase = { pos: 'A', t: tau, startAmps: 0 };
  const ampsAtTau = inductorCurrent(oneTau, parts);
  const startBackEmf = backEmf({ ...oneTau, t: 0 }, parts);
  const energy = storedEnergy(parts, finalAmps);

  return {
    subject: 'Inductor in a DC circuit',
    context: `A $${henries}\\,\\text{H}$ inductor of negligible resistance is connected in series with a $${ohms}\\,\\Omega$ resistor, a switch and a $${emf}\\,\\text{V}$ cell of negligible internal resistance, as shown. The switch is closed at $t = 0$.`,
    figure: (
      <LoopFigure
        label={`A series circuit: a ${emf} volt cell, a switch, a ${ohms} ohm resistor and a ${henries} henry inductor in one loop.`}
        source="cell"
        sourceLabels={[`${emf} V`]}
        parts={[
          { kind: 'switch', label: 'switch' },
          { kind: 'resistor', label: `R = ${ohms} Ω` },
          { kind: 'coil', label: `L = ${henries} H` },
        ]}
      />
    ),
    parts: [
      {
        question: 'Calculate the time constant of the circuit, and the current a long time after the switch is closed.',
        model: `$\\tau = \\dfrac{L}{R} = \\dfrac{${henries}}{${ohms}} = ${n(tau)}\\,\\text{s}$. A long time later the current is steady, so there is no induced emf and $I = \\dfrac{V}{R} = \\dfrac{${emf}}{${ohms}} = ${n(finalAmps)}\\,\\text{A}$`,
        lines: 4,
      },
      {
        question: 'Calculate the current one time constant after the switch is closed, and the energy stored in the inductor when the current is steady.',
        model: `The current has risen 63% of the way to its final value: $I = ${n(ampsAtTau)}\\,\\text{A}$. $E = \\tfrac{1}{2}LI^{2} = \\tfrac{1}{2} \\times ${henries} \\times ${n(finalAmps)}^{2} = ${n(energy)}\\,\\text{J}$`,
        lines: 5,
      },
      {
        question: 'Explain fully why the current does not reach its final value as soon as the switch is closed, and state the induced emf in the inductor at $t = 0$.',
        model: `When the switch is closed the current starts to rise, so the magnetic flux through the inductor starts to **increase**. By Faraday's law this induces an emf, and by Lenz's law the emf **opposes** the change that causes it, so it acts against the cell. At $t = 0$ the current is zero, so there is no voltage across the resistor and the induced emf is equal and opposite to the whole supply: $${n(startBackEmf)}\\,\\text{V}$. The current rises, so the voltage across the resistor rises and the induced emf falls, and the current keeps increasing more slowly. The current reaches ${n(finalAmps)} A only when it stops changing, when the induced emf has become zero.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `$\\tau = L/R = ${n(tau)}\\,\\text{s}$.` },
      { level: 'A', text: `Final current $= V/R = ${n(finalAmps)}\\,\\text{A}$, because the induced emf is zero when the current is steady.` },
      { level: 'M', text: `After one $\\tau$ the current is 63% of the final value, $${n(ampsAtTau)}\\,\\text{A}$, and $E = \\tfrac{1}{2}LI^{2} = ${n(energy)}\\,\\text{J}$.` },
      { level: 'M', text: `At $t = 0$ the induced emf equals the supply, $${n(startBackEmf)}\\,\\text{V}$, because the current is zero.` },
      { level: 'E', text: 'Links the rising current to changing flux, the induced emf opposing the change (Lenz), and the emf falling as the current approaches its final value.' },
    ],
  };
};

const MAGNET_LEFT = 60;
const MAGNET_RIGHT = 140;
const MAGNET_TOP = 58;
const MAGNET_HEIGHT = 24;
const COIL_X = 222;
const COIL_Y = (MAGNET_TOP + MAGNET_TOP + MAGNET_HEIGHT) / 2;
const COIL_TURNS = 8;
const TURN_PITCH = 14;
const TURN_RADIUS_X = 13;
const LOOP_HALF_HEIGHT = 22;
const COIL_TOP = COIL_Y - LOOP_HALF_HEIGHT;
const COIL_BOTTOM = COIL_Y + LOOP_HALF_HEIGHT;
const COIL_FIRST_X = COIL_X - (COIL_TURNS * TURN_PITCH) / 2;
const COIL_LAST_X = COIL_X + (COIL_TURNS * TURN_PITCH) / 2;
const LOOP_BOTTOM = 160;
const turnStarts = Array.from({ length: COIL_TURNS }, (_, index) => COIL_FIRST_X + index * TURN_PITCH);
const halfTurn = (fromX: number, fromY: number, toY: number) => `M${fromX},${fromY} A${TURN_RADIUS_X},${LOOP_HALF_HEIGHT} 0 0 0 ${fromX + TURN_PITCH / 2},${toY}`;

/** A helix seen side on: each turn rises across the front and drops back behind, dashed. */
const Solenoid = () => (
  <>
    {turnStarts.map((x) => (
      <g key={x} fill="none" stroke="currentColor">
        <path d={halfTurn(x, COIL_BOTTOM, COIL_TOP)} strokeWidth={1.6} />
        <path d={halfTurn(x + TURN_PITCH / 2, COIL_TOP, COIL_BOTTOM)} strokeWidth={1} strokeDasharray="3 2" />
      </g>
    ))}
  </>
);

const MagnetFigure = ({ turns, ohms }: { readonly turns: number; readonly ohms: number }) => (
  <Diagram width={440} height={200} label={`A bar magnet pushed north pole first along the axis of a solenoid coil of ${turns} turns that is joined to a ${ohms} ohm resistor.`}>
    <rect x={MAGNET_LEFT} y={MAGNET_TOP} width={MAGNET_RIGHT - MAGNET_LEFT} height={MAGNET_HEIGHT} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <line x1={(MAGNET_LEFT + MAGNET_RIGHT) / 2} y1={MAGNET_TOP} x2={(MAGNET_LEFT + MAGNET_RIGHT) / 2} y2={MAGNET_TOP + MAGNET_HEIGHT} stroke="currentColor" strokeWidth={1.6} />
    <Label x={MAGNET_LEFT + 20} y={MAGNET_TOP - 8}>
      S
    </Label>
    <Label x={MAGNET_RIGHT - 20} y={MAGNET_TOP - 8}>
      N
    </Label>
    <Arrow from={[MAGNET_LEFT, 100]} to={[MAGNET_RIGHT, 100]} />
    <Label x={(MAGNET_LEFT + MAGNET_RIGHT) / 2} y={122}>
      magnet pushed in
    </Label>
    <Solenoid />
    <Label x={COIL_X} y={COIL_TOP - 10}>
      {`${turns} turns`}
    </Label>
    <Wire points={[[COIL_FIRST_X, COIL_BOTTOM], [COIL_FIRST_X, LOOP_BOTTOM], [COIL_X - RESISTOR_EDGE, LOOP_BOTTOM]]} />
    <Wire points={[[COIL_X + RESISTOR_EDGE, LOOP_BOTTOM], [COIL_LAST_X, LOOP_BOTTOM], [COIL_LAST_X, COIL_BOTTOM]]} />
    <ResistorHorizontal x={COIL_X} y={LOOP_BOTTOM} />
    <Label x={COIL_X} y={LOOP_BOTTOM + 28}>
      {`R = ${ohms} Ω`}
    </Label>
  </Diagram>
);

const magnetIntoCoil: WorksheetTemplate = (random) => {
  const turns = pick(TURNS, random);
  const microWebers = pick(FLUX_CHANGES_MICROWEBER, random);
  const seconds = pick(PUSH_SECONDS, random);
  const ohms = pick(CIRCUIT_OHMS, random);
  const fluxChange = microWebers * MICRO;
  const emf = (turns * fluxChange) / seconds;
  const amps = emf / ohms;
  const quickerEmf = (turns * fluxChange) / (seconds / 2);

  return {
    subject: 'Electromagnetic induction',
    context: `The north pole of a bar magnet is pushed into a coil of $${turns}$ turns, as shown. The magnetic flux through each turn of the coil increases steadily from zero to $${microWebers}\\,\\mu\\text{Wb}$ in $${seconds}\\,\\text{s}$. The coil is joined to a $${ohms}\\,\\Omega$ resistor, and the resistance of the coil is negligible.`,
    figure: <MagnetFigure turns={turns} ohms={ohms} />,
    parts: [
      {
        question: 'Calculate the average emf induced in the coil.',
        model: `$\\varepsilon = N\\dfrac{\\Delta\\Phi}{\\Delta t} = ${turns} \\times \\dfrac{${microWebers}\\times 10^{-6}}{${seconds}} = ${n(emf)}\\,\\text{V}$`,
        lines: 3,
      },
      {
        question: 'Calculate the current in the resistor.',
        model: `$I = \\dfrac{\\varepsilon}{R} = \\dfrac{${n(emf)}}{${ohms}} = ${n(amps / MILLI)}\\,\\text{mA}$`,
        lines: 3,
      },
      {
        question: 'Explain fully why the face of the coil nearest the magnet behaves as a north pole while the magnet is moving in, and what happens to the emf if the magnet is pushed in again in half the time.',
        model: `As the magnet moves in, the flux through the coil **increases**, which induces an emf and a current. By Lenz's law the induced current must **oppose** the change that causes it, so it flows in the direction that makes the face of the coil nearest the magnet (its left end in the diagram) a **north** pole, which repels the approaching north pole of the magnet. Work must be done pushing the magnet against this repulsion, and that work is the source of the electrical energy. The induced emf depends on the **rate** of change of flux, $\\varepsilon = N\\dfrac{\\Delta\\Phi}{\\Delta t}$. The same flux change in half the time doubles the rate of change, so the emf doubles to $${n(quickerEmf)}\\,\\text{V}$. When the magnet stops, the flux stops changing and the emf is zero.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `$\\varepsilon = N\\Delta\\Phi/\\Delta t = ${n(emf)}\\,\\text{V}$.` },
      { level: 'A', text: `$I = \\varepsilon/R = ${n(amps / MILLI)}\\,\\text{mA}$.` },
      { level: 'M', text: 'The flux through the coil is increasing, so the induced current opposes the increase and makes the face nearest the magnet a north pole.' },
      { level: 'M', text: `In half the time the rate of change of flux is doubled, so the emf is $${n(quickerEmf)}\\,\\text{V}$.` },
      { level: 'E', text: 'Links Lenz\'s law to energy: the repulsion has to be overcome by work on the magnet, and the emf depends on the rate of change of flux so it is zero when the magnet stops.' },
    ],
  };
};

export const indTopicTemplates = [...inductorTemplates, lrSwitchOn, magnetIntoCoil] as const;
export const indTopicQuestions = oneQuestionEach(indTopicTemplates);
