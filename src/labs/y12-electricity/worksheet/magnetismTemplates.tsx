import { RESISTOR_EDGE, ResistorHorizontal, Wire } from '../../../components/content/worksheet/circuitParts';
import { Arrow, Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { forcePointsUp, wireForce } from '../magneticForce';
import { GRAVITY } from '../millikan';
import { currentIsUp, rodReadings } from '../slidingRod';
import { FieldSymbols } from './FieldSymbols';

const OHM = '\\,\\Omega';
const FIELDS_T = [0.2, 0.4, 0.5, 0.8] as const;
const G_PER_KG = 1000;
const ARROW_LENGTH = 70;

const WIRE_CURRENTS_A = [2, 3, 4, 5] as const;
const WIRE_LENGTHS_M = [0.1, 0.15, 0.2, 0.25] as const;
const WIRE_MASSES_G = [2, 3, 4, 5] as const;
const CURRENT_DIRECTIONS = ['right', 'left'] as const;
const WIRE_LEFT_X = 130;
const WIRE_RIGHT_X = 390;
const WIRE_Y = 120;
const WIRE_FIELD_XS = [140, 200, 260, 320, 380] as const;
const WIRE_FIELD_YS = [70, 175] as const;

const WireFigure = ({ isFieldIntoPage, direction, fieldT, amps, lengthM }: { readonly isFieldIntoPage: boolean; readonly direction: 'right' | 'left'; readonly fieldT: number; readonly amps: number; readonly lengthM: number }) => {
  const centre = (WIRE_LEFT_X + WIRE_RIGHT_X) / 2;
  const [arrowFrom, arrowTo] = direction === 'right' ? [centre - ARROW_LENGTH / 2, centre + ARROW_LENGTH / 2] : [centre + ARROW_LENGTH / 2, centre - ARROW_LENGTH / 2];

  return (
    <Diagram width={520} height={250} label={`A horizontal wire of length ${lengthM} metres carrying a current of ${amps} amps to the ${direction}, in a uniform magnetic field of ${fieldT} tesla that points ${isFieldIntoPage ? 'into' : 'out of'} the page.`}>
      <FieldSymbols xs={WIRE_FIELD_XS} ys={WIRE_FIELD_YS} isIntoPage={isFieldIntoPage} />
      <line x1={WIRE_LEFT_X} y1={WIRE_Y} x2={WIRE_RIGHT_X} y2={WIRE_Y} stroke="currentColor" strokeWidth={4} />
      <Wire points={[[WIRE_LEFT_X - 70, WIRE_Y], [WIRE_LEFT_X, WIRE_Y]]} />
      <Wire points={[[WIRE_RIGHT_X, WIRE_Y], [WIRE_RIGHT_X + 70, WIRE_Y]]} />
      <Arrow from={[arrowFrom, WIRE_Y - 16]} to={[arrowTo, WIRE_Y - 16]} />
      <Label x={centre} y={WIRE_Y - 24}>{`I = ${amps} A`}</Label>
      <Measure from={[WIRE_LEFT_X, WIRE_Y + 26]} to={[WIRE_RIGHT_X, WIRE_Y + 26]} label={`L = ${lengthM} m`} side="below" />
      <Label x={WIRE_RIGHT_X + 70} y={WIRE_FIELD_YS[0]} anchor="end">{`B = ${fieldT} T`}</Label>
    </Diagram>
  );
};

export const forceOnWire:WorksheetTemplate = (random) => {
  const fieldT = pick(FIELDS_T, random);
  const amps = pick(WIRE_CURRENTS_A, random);
  const lengthM = pick(WIRE_LENGTHS_M, random);
  const massG = pick(WIRE_MASSES_G, random);
  const direction = pick(CURRENT_DIRECTIONS, random);
  const isFieldIntoPage = forcePointsUp('wire', true, direction, 'electron');
  const fieldWords = isFieldIntoPage ? 'into the page' : 'out of the page';
  const force = wireForce(fieldT, amps, lengthM);
  const massKg = massG / G_PER_KG;
  const weight = massKg * GRAVITY;
  const floatingAmps = weight / (fieldT * lengthM);
  const doubledForce = wireForce(fieldT, 2 * floatingAmps, lengthM);
  const acceleration = (doubledForce - weight) / massKg;

  return {
    subject: 'Force on a current-carrying wire',
    context: `A straight wire of length $${lengthM}\\,\\text{m}$ and mass $${massG}\\,\\text{g}$ lies across a uniform magnetic field of $${fieldT}\\,\\text{T}$ that points ${fieldWords}. It carries a current of $${amps}\\,\\text{A}$ to the ${direction}, as shown. Take $g = ${GRAVITY}\\,\\text{m s}^{-2}$.`,
    figure: <WireFigure isFieldIntoPage={isFieldIntoPage} direction={direction} fieldT={fieldT} amps={amps} lengthM={lengthM} />,
    parts: [
      {
        question: 'Calculate the size of the magnetic force on the wire, and state its direction.',
        model: `$F = BIL = ${fieldT} \\times ${amps} \\times ${lengthM} = ${texNumber(force, 3)}\\,\\text{N}$. Using the slap rule with the field ${fieldWords} and the current to the ${direction}, the force is **up the page**.`,
        lines: 5,
      },
      {
        question: 'The current is changed until the wire floats, with the magnetic force equal to its weight. Calculate the weight of the wire and the current needed.',
        model: `$W = mg = ${texNumber(massKg, 3)} \\times ${GRAVITY} = ${texNumber(weight, 3)}\\,\\text{N}$. $F = W$, so $I = \\dfrac{W}{BL} = \\dfrac{${texNumber(weight, 3)}}{${fieldT} \\times ${lengthM}} = ${texNumber(floatingAmps, 3)}\\,\\text{A}$.`,
        lines: 5,
      },
      {
        question: 'The current is now doubled. Explain fully what happens to the wire, and calculate its acceleration.',
        model: `The magnetic force is proportional to the current ($F = BIL$), so it **doubles** to $${texNumber(doubledForce, 3)}\\,\\text{N}$. The weight does not change, so there is a **net upward force** of $${texNumber(doubledForce - weight, 3)}\\,\\text{N}$ and the wire accelerates upward. $a = \\dfrac{F_{net}}{m} = \\dfrac{${texNumber(doubledForce - weight, 3)}}{${texNumber(massKg, 3)}} = ${texNumber(acceleration, 3)}\\,\\text{m s}^{-2}$.`,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Force $= ${texNumber(force, 3)}\\,\\text{N}$.` },
      { level: 'A', text: 'Direction of the force: up the page.' },
      { level: 'M', text: `Weight $= ${texNumber(weight, 3)}\\,\\text{N}$.` },
      { level: 'M', text: `Current to float $= ${texNumber(floatingAmps, 3)}\\,\\text{A}$.` },
      { level: 'E', text: `Doubling the current doubles the force, so the net force equals the weight, upward, and $a = ${texNumber(acceleration, 3)}\\,\\text{m s}^{-2}$ upward.` },
    ],
  };
};

const ROD_SPEEDS = [2, 3, 4, 5] as const;
const ROD_LENGTHS_M = [0.2, 0.3, 0.4, 0.5] as const;
const ROD_RESISTANCES_OHMS = [2, 4, 5, 10] as const;
const RAIL_LEFT_X = 40;
const RAIL_RIGHT_X = 560;
const RAIL_TOP_Y = 70;
const RAIL_BOTTOM_Y = 190;
const RESISTOR_X = 110;
const ROD_X = 330;
const ROD_OVERHANG = 10;
const ROD_FIELD_XS = [170, 240, 410, 480] as const;
const ROD_FIELD_YS = [100, 160] as const;
const ROD_MIDDLE_Y = (RAIL_TOP_Y + RAIL_BOTTOM_Y) / 2;

type RodFigureProps = { readonly isFieldIntoPage: boolean; readonly isPushedRight: boolean; readonly fieldT: number; readonly speed: number; readonly lengthM: number; readonly ohms: number };

const RodFigure = ({ isFieldIntoPage, isPushedRight, fieldT, speed, lengthM, ohms }: RodFigureProps) => {
  const direction = isPushedRight ? 'right' : 'left';
  const sign = isPushedRight ? 1 : -1;
  // L goes on the trailing side of the rod so it never crosses the velocity arrow.
  const measureX = ROD_X - sign * 20;
  const measureSide = isPushedRight ? 'left' : 'right';

  return (
    <Diagram width={600} height={250} label={`Two horizontal rails joined at the left end through a ${ohms} ohm resistor. A metal rod of length ${lengthM} metres rests across the rails and moves to the ${direction} at ${speed} metres per second in a uniform magnetic field of ${fieldT} tesla that points ${isFieldIntoPage ? 'into' : 'out of'} the page.`}>
      <FieldSymbols xs={ROD_FIELD_XS} ys={ROD_FIELD_YS} isIntoPage={isFieldIntoPage} />
      <Wire points={[[RAIL_LEFT_X, RAIL_BOTTOM_Y], [RAIL_RIGHT_X, RAIL_BOTTOM_Y]]} />
      <Wire points={[[RAIL_LEFT_X, RAIL_TOP_Y], [RAIL_LEFT_X, RAIL_BOTTOM_Y]]} />
      <Wire points={[[RAIL_LEFT_X, RAIL_TOP_Y], [RESISTOR_X - RESISTOR_EDGE, RAIL_TOP_Y]]} />
      <Wire points={[[RESISTOR_X + RESISTOR_EDGE, RAIL_TOP_Y], [RAIL_RIGHT_X, RAIL_TOP_Y]]} />
      <ResistorHorizontal x={RESISTOR_X} y={RAIL_TOP_Y} />
      <Label x={RESISTOR_X} y={RAIL_TOP_Y - 20}>{`R = ${ohms} Ω`}</Label>
      <line x1={ROD_X} y1={RAIL_TOP_Y - ROD_OVERHANG} x2={ROD_X} y2={RAIL_BOTTOM_Y + ROD_OVERHANG} stroke="currentColor" strokeWidth={5} />
      <Arrow from={[ROD_X + sign * 10, ROD_MIDDLE_Y]} to={[ROD_X + sign * (10 + ARROW_LENGTH), ROD_MIDDLE_Y]} />
      <Label x={ROD_X + sign * 45} y={ROD_MIDDLE_Y + 20}>{`v = ${speed} m s⁻¹`}</Label>
      <Measure from={[measureX, RAIL_TOP_Y]} to={[measureX, RAIL_BOTTOM_Y]} label={`L = ${lengthM} m`} side={measureSide} />
      <Label x={RAIL_RIGHT_X} y={RAIL_TOP_Y - 30} anchor="end">{`B = ${fieldT} T`}</Label>
    </Diagram>
  );
};

export const slidingRod:WorksheetTemplate = (random) => {
  const fieldT = pick(FIELDS_T, random);
  const speed = pick(ROD_SPEEDS, random);
  const lengthM = pick(ROD_LENGTHS_M, random);
  const ohms = pick(ROD_RESISTANCES_OHMS, random);
  const isFieldIntoPage = pick([true, false], random);
  const isPushedRight = pick([true, false], random);
  const { volts, amps, force, power } = rodReadings(fieldT, speed, lengthM, ohms);
  const fieldWords = isFieldIntoPage ? 'into the page' : 'out of the page';
  const pushWords = isPushedRight ? 'to the right' : 'to the left';
  const currentWords = currentIsUp(isFieldIntoPage, isPushedRight) ? 'up the page' : 'down the page';

  return {
    subject: 'Electromagnetic induction',
    context: `A metal rod of length $${lengthM}\\,\\text{m}$ is pulled ${pushWords} at a constant $${speed}\\,\\text{m s}^{-1}$ along two horizontal rails in a uniform magnetic field of $${fieldT}\\,\\text{T}$ that points ${fieldWords}. The rails are joined by a resistor of $${ohms}${OHM}$, as shown. The rails and rod have negligible resistance.`,
    figure: <RodFigure isFieldIntoPage={isFieldIntoPage} isPushedRight={isPushedRight} fieldT={fieldT} speed={speed} lengthM={lengthM} ohms={ohms} />,
    parts: [
      {
        question: 'Calculate the emf induced in the rod and the current in the resistor.',
        model: `$\\varepsilon = BvL = ${fieldT} \\times ${speed} \\times ${lengthM} = ${texNumber(volts, 3)}\\,\\text{V}$. $I = \\dfrac{\\varepsilon}{R} = \\dfrac{${texNumber(volts, 3)}}{${ohms}} = ${texNumber(amps, 3)}\\,\\text{A}$.`,
        lines: 4,
      },
      {
        question: 'Calculate the magnetic force on the rod, and state the direction of the current in the rod.',
        model: `$F = BIL = ${fieldT} \\times ${texNumber(amps, 3)} \\times ${lengthM} = ${texNumber(force, 3)}\\,\\text{N}$. The rod moves ${pushWords} in a field ${fieldWords}, so the slap rule gives a current **${currentWords}** in the rod.`,
        lines: 5,
      },
      {
        question: 'Explain fully why a steady pull is needed to keep the rod moving at constant speed. Show that the rate at which the pull does work equals the rate at which energy is dissipated in the resistor.',
        model: `The induced current is in the rod, which is in the field, so the field pushes on the rod with a force of $${texNumber(force, 3)}\\,\\text{N}$. This force **opposes the motion** of the rod. For constant speed the net force is zero, so the pull must **equal** the magnetic force, $${texNumber(force, 3)}\\,\\text{N}$. Power of the pull: $P = Fv = ${texNumber(force, 3)} \\times ${speed} = ${texNumber(power, 3)}\\,\\text{W}$. Power in the resistor: $P = I^{2}R = ${texNumber(amps, 3)}^{2} \\times ${ohms} = ${texNumber(power, 3)}\\,\\text{W}$. The two are equal, so the work done by the pull is **all transferred** to the resistor as heat.`,
        lines: 9,
      },
    ],
    points: [
      { level: 'A', text: `Induced emf $= ${texNumber(volts, 3)}\\,\\text{V}$.` },
      { level: 'A', text: `Current $= ${texNumber(amps, 3)}\\,\\text{A}$.` },
      { level: 'M', text: `Magnetic force $= ${texNumber(force, 3)}\\,\\text{N}$.` },
      { level: 'M', text: `Current in the rod is ${currentWords}.` },
      { level: 'E', text: `The magnetic force opposes the motion, so the pull equals it; $Fv = I^{2}R = ${texNumber(power, 3)}\\,\\text{W}$, so all the work becomes heat.` },
    ],
  };
};

export const magnetismTemplates = [forceOnWire, slidingRod] as const;
