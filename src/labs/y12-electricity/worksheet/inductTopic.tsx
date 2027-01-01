import { RESISTOR_EDGE, ResistorHorizontal, Wire } from '../../../components/content/worksheet/circuitParts';
import { Arrow, Diagram, Label, Measure, type Point } from '../../../components/content/worksheet/Diagram';
import { oneQuestionEach, pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { generatorVolts } from '../coil';
import { LOOP_OHMS, loopReadings } from '../loopField';
import { GRAVITY } from '../millikan';
import { currentIsUp } from '../slidingRod';
import { FieldSymbols } from './FieldSymbols';
import { slidingRod } from './magnetismTemplates';

const DOUBLING = 2;
const TWO_PI = 2 * Math.PI;
const OHM = '\\,\\Omega';

const GENERATOR_TURNS = [50, 100, 200] as const;
const GENERATOR_FIELDS_T = [0.1, 0.2, 0.4] as const;
const GENERATOR_LENGTHS_M = [0.1, 0.15] as const;
const GENERATOR_WIDTHS_M = [0.08, 0.1] as const;
const GENERATOR_FREQUENCIES_HZ = [10, 20, 25, 50] as const;
const GRAPH_AXIS_X = 70;
const GRAPH_TIME_Y = 120;
const GRAPH_AMPLITUDE = 70;
const GRAPH_PERIOD = 200;
const GRAPH_CYCLES = 2;
const GRAPH_STEPS = 80;
const GRAPH_TOP_Y = 15;
const GRAPH_BOTTOM_Y = 225;
const GRAPH_END_X = 500;

const graphPoints = Array.from({ length: GRAPH_STEPS * GRAPH_CYCLES + 1 }, (_, step): Point => {
  const fraction = step / GRAPH_STEPS;

  return [GRAPH_AXIS_X + fraction * GRAPH_PERIOD, GRAPH_TIME_Y - GRAPH_AMPLITUDE * Math.cos(fraction * TWO_PI)];
});

const GeneratorFigure = ({ turns, frequency }: { readonly turns: number; readonly frequency: number }) => (
  <Diagram width={540} height={240} label={`A graph of the emf from a generator coil of ${turns} turns against time for two cycles. It is a cosine curve that starts at its positive peak, crosses zero, reaches a negative peak and returns. The time for one cycle, T, is marked. The coil turns ${frequency} times each second.`}>
    <Arrow from={[GRAPH_AXIS_X, GRAPH_BOTTOM_Y]} to={[GRAPH_AXIS_X, GRAPH_TOP_Y]} />
    <Arrow from={[GRAPH_AXIS_X, GRAPH_TIME_Y]} to={[GRAPH_END_X, GRAPH_TIME_Y]} />
    <polyline points={graphPoints.map((point) => point.join(',')).join(' ')} fill="none" stroke="currentColor" strokeWidth={1.8} />
    <Label x={GRAPH_AXIS_X + 10} y={GRAPH_TOP_Y + 5} anchor="start">
      emf
    </Label>
    <Label x={GRAPH_END_X} y={GRAPH_TIME_Y + 20} anchor="end">
      time
    </Label>
    <Label x={GRAPH_AXIS_X - 8} y={GRAPH_TIME_Y - GRAPH_AMPLITUDE + 5} anchor="end">
      V₀
    </Label>
    <Label x={GRAPH_AXIS_X - 8} y={GRAPH_TIME_Y + GRAPH_AMPLITUDE + 5} anchor="end">
      −V₀
    </Label>
    <Measure from={[GRAPH_AXIS_X, GRAPH_TOP_Y + 35]} to={[GRAPH_AXIS_X + GRAPH_PERIOD, GRAPH_TOP_Y + 35]} label="T" side="above" />
  </Diagram>
);

const generatorOutput: WorksheetTemplate = (random) => {
  const turns = pick(GENERATOR_TURNS, random);
  const fieldT = pick(GENERATOR_FIELDS_T, random);
  const lengthM = pick(GENERATOR_LENGTHS_M, random);
  const widthM = pick(GENERATOR_WIDTHS_M, random);
  const frequency = pick(GENERATOR_FREQUENCIES_HZ, random);
  const spin = TWO_PI * frequency;
  const period = 1 / frequency;
  const { coil: peakVolts } = generatorVolts(turns, fieldT, lengthM, widthM, 0, spin, 'slip');
  const { coil: fasterPeakVolts } = generatorVolts(turns, fieldT, lengthM, widthM, 0, DOUBLING * spin, 'slip');

  return {
    subject: 'AC generator output',
    context: `A rectangular coil of $${turns}$ turns, $${lengthM}\\,\\text{m}$ by $${widthM}\\,\\text{m}$, is turned at a steady $${frequency}$ complete turns each second between the poles of a magnet. The uniform field is $${fieldT}\\,\\text{T}$. The coil is connected to the outside circuit through slip rings. The graph shows how the emf varies with time. It starts at its positive peak $V_0$, and $T$ is the time for one cycle.`,
    figure: <GeneratorFigure turns={turns} frequency={frequency} />,
    parts: [
      {
        question: 'Calculate the period $T$ of the emf and the angular speed $\\omega$ of the coil.',
        model: `$T = \\dfrac{1}{f} = \\dfrac{1}{${frequency}} = ${texNumber(period, 3)}\\,\\text{s}$. $\\omega = 2\\pi f = 2\\pi \\times ${frequency} = ${texNumber(spin, 3)}\\,\\text{rad s}^{-1}$.`,
        lines: 4,
      },
      {
        question: 'Calculate the peak emf $V_0$. State the position of the coil, compared with the field, when the emf is zero.',
        model: `$V_0 = NBLw\\omega = ${turns} \\times ${fieldT} \\times ${lengthM} \\times ${widthM} \\times ${texNumber(spin, 3)} = ${texNumber(peakVolts, 3)}\\,\\text{V}$. The emf is zero when the sides of the coil are moving **along** the field lines, so they cut no field lines. That is when the plane of the coil is **at right angles to the field**, and the flux through it is a maximum but is not changing.`,
        lines: 7,
      },
      {
        question: 'The coil is now turned twice as fast. Explain fully how the graph changes, and calculate the new peak emf.',
        model: `The flux through the coil now changes **twice as quickly**, and the induced emf is proportional to the rate of change of flux, so the emf from each side is $BLv$ with $v$ doubled. The peak emf **doubles** to $${texNumber(fasterPeakVolts, 3)}\\,\\text{V}$, since $V_0 \\propto \\omega$. Each turn takes half as long, so the period **halves** to $${texNumber(period / DOUBLING, 3)}\\,\\text{s}$: the graph is taller and has twice as many cycles in the same time.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Period $= ${texNumber(period, 3)}\\,\\text{s}$.` },
      { level: 'A', text: `Peak emf $= ${texNumber(peakVolts, 3)}\\,\\text{V}$.` },
      { level: 'M', text: 'The emf is zero when the coil is at right angles to the field, because its sides move along the field and cut no field lines.' },
      { level: 'M', text: `The new peak emf is $${texNumber(fasterPeakVolts, 3)}\\,\\text{V}$.` },
      { level: 'E', text: `Doubling the speed doubles the rate of change of flux, so the peak emf doubles and the period halves to $${texNumber(period / DOUBLING, 3)}\\,\\text{s}$.` },
    ],
  };
};

const LOOP_FIELDS_T = [0.2, 0.4, 0.5] as const;
const LOOP_SIDES_M = [0.05, 0.1, 0.15] as const;
const LOOP_SPEEDS = [0.1, 0.2, 0.3] as const;
const LOOP_ENTERING = 0.3;
const LOOP_LEAVING = 0.62;
const REGION_LEFT_X = 200;
const REGION_RIGHT_X = 420;
const REGION_TOP_Y = 40;
const REGION_BOTTOM_Y = 210;
const REGION_FIELD_XS = [270, 330, 390] as const;
const REGION_FIELD_YS = [60, 110, 150] as const;
const LOOP_LEFT_X = 150;
const LOOP_RIGHT_X = 240;
const LOOP_TOP_Y = 85;
const LOOP_BOTTOM_Y = 175;
const LOOP_MEASURE_X = 135;

type LoopFigureProps = { readonly isFieldIntoPage: boolean; readonly fieldT: number; readonly speed: number; readonly lengthM: number };

const LoopFigure = ({ isFieldIntoPage, fieldT, speed, lengthM }: LoopFigureProps) => (
  <Diagram width={520} height={230} label={`A square wire loop of side ${lengthM} metres moves to the right at ${speed} metres per second towards a region, shown by a dashed rectangle, where there is a uniform magnetic field of ${fieldT} tesla that points ${isFieldIntoPage ? 'into' : 'out of'} the page. The front edge of the loop has just entered the field.`}>
    <rect x={REGION_LEFT_X} y={REGION_TOP_Y} width={REGION_RIGHT_X - REGION_LEFT_X} height={REGION_BOTTOM_Y - REGION_TOP_Y} fill="none" stroke="currentColor" strokeWidth={1.2} strokeDasharray="6 4" />
    <FieldSymbols xs={REGION_FIELD_XS} ys={REGION_FIELD_YS} isIntoPage={isFieldIntoPage} />
    <rect x={LOOP_LEFT_X} y={LOOP_TOP_Y} width={LOOP_RIGHT_X - LOOP_LEFT_X} height={LOOP_BOTTOM_Y - LOOP_TOP_Y} fill="none" stroke="currentColor" strokeWidth={2.4} />
    <Arrow from={[40, 60]} to={[110, 60]} />
    <Label x={40} y={78} anchor="start">{`v = ${speed} m s⁻¹`}</Label>
    <Measure from={[LOOP_MEASURE_X, LOOP_TOP_Y]} to={[LOOP_MEASURE_X, LOOP_BOTTOM_Y]} label={`L = ${lengthM} m`} side="left" />
    <Label x={REGION_RIGHT_X} y={REGION_TOP_Y - 8} anchor="end">{`B = ${fieldT} T`}</Label>
  </Diagram>
);

const loopThroughField: WorksheetTemplate = (random) => {
  const fieldT = pick(LOOP_FIELDS_T, random);
  const lengthM = pick(LOOP_SIDES_M, random);
  const speed = pick(LOOP_SPEEDS, random);
  const isFieldIntoPage = pick([true, false], random);
  const entering = loopReadings(LOOP_ENTERING, speed, fieldT, lengthM, isFieldIntoPage);
  const leaving = loopReadings(LOOP_LEAVING, speed, fieldT, lengthM, isFieldIntoPage);
  const fieldWords = isFieldIntoPage ? 'into the page' : 'out of the page';
  const inducedFieldWords = isFieldIntoPage ? 'out of the page' : 'into the page';
  const enteringWords = entering.isAnticlockwise ? 'anticlockwise' : 'clockwise';
  const leavingWords = leaving.isAnticlockwise ? 'anticlockwise' : 'clockwise';
  const leavingInducedWords = isFieldIntoPage ? 'into the page' : 'out of the page';
  const emf = texNumber(entering.volts, 3);
  const amps = texNumber(entering.amps, 3);
  const force = texNumber(entering.force, 3);

  return {
    subject: 'Loop moving through a magnetic field',
    context: `A square loop of wire with sides of $${lengthM}\\,\\text{m}$ and a resistance of $${LOOP_OHMS}${OHM}$ moves to the right at a constant $${speed}\\,\\text{m s}^{-1}$. It passes through a region of uniform magnetic field of $${fieldT}\\,\\text{T}$ that points ${fieldWords}, as shown. The region is wider than the loop.`,
    figure: <LoopFigure isFieldIntoPage={isFieldIntoPage} fieldT={fieldT} speed={speed} lengthM={lengthM} />,
    parts: [
      {
        question: 'While the loop is entering the field, calculate the emf induced in it and the current in it.',
        model: `Only the front side of the loop is cutting field lines, so $\\varepsilon = BvL = ${fieldT} \\times ${speed} \\times ${lengthM} = ${emf}\\,\\text{V}$. $I = \\dfrac{\\varepsilon}{R} = \\dfrac{${emf}}{${LOOP_OHMS}} = ${amps}\\,\\text{A}$.`,
        lines: 5,
      },
      {
        question: 'State the direction of the current while the loop is entering the field. State the emf when the loop is completely inside the field, and give a reason.',
        model: `The flux into the loop from the field (${fieldWords}) is increasing. By Lenz's law the induced current opposes this change, so it makes a field **${inducedFieldWords}** inside the loop. By the right-hand grip rule the current is **${enteringWords}**. When the loop is completely inside the field, the flux through it is constant, so the rate of change of flux is zero and the emf is **zero**. (Both the front and back sides cut field lines, but their emfs are equal and opposite round the loop, so they cancel.)`,
        lines: 8,
      },
      {
        question: 'Explain fully why a force is needed to keep the loop moving at constant speed while it is leaving the field. State the direction of the current and calculate the size of the force.',
        model: `While the loop leaves, the flux through it is decreasing, so by Lenz's law the induced current makes a field **${leavingInducedWords}** inside the loop and flows **${leavingWords}**: this is the reverse of the current when entering. The current is in the back side of the loop, which is in the field, so it feels a force $F = BIL = ${fieldT} \\times ${texNumber(leaving.amps, 3)} \\times ${lengthM} = ${texNumber(leaving.force, 3)}\\,\\text{N}$. By Lenz's law this force is **to the left, opposing the motion** that causes the current. For constant speed the net force must be zero, so an outside force of $${force}\\,\\text{N}$ to the **right** is needed, and the energy that it transfers is dissipated as heat in the loop.`,
        lines: 9,
      },
    ],
    points: [
      { level: 'A', text: `Emf $= ${emf}\\,\\text{V}$.` },
      { level: 'A', text: `Current $= ${amps}\\,\\text{A}$.` },
      { level: 'M', text: `Current is ${enteringWords} when entering, by Lenz's law (the induced field is ${inducedFieldWords}).` },
      { level: 'M', text: 'The emf is zero when the loop is completely inside the field because the flux is not changing.' },
      { level: 'E', text: `When leaving, the current is ${leavingWords} and the force $BIL = ${force}\\,\\text{N}$ opposes the motion, so an equal outside force is needed for constant speed.` },
    ],
  };
};

const MASSES_KG = [0.01, 0.02, 0.05] as const;
const FALLING_FIELDS_T = [0.8, 1, 1.2] as const;
const FALLING_LENGTHS_M = [0.5, 0.6] as const;
const FALLING_RESISTANCES_OHMS = [1, 2] as const;
const TRACK_LEFT_X = 60;
const TRACK_RIGHT_X = 440;
const TRACK_TOP_Y = 70;
const TRACK_BOTTOM_Y = 190;
const TRACK_RESISTOR_X = 130;
const TRACK_ROD_X = 260;
const TRACK_ROD_OVERHANG = 10;
const STRING_Y = 118;
const PULLEY_X = 480;
const PULLEY_Y = 130;
const PULLEY_RADIUS = 12;
const HANGING_X = PULLEY_X + PULLEY_RADIUS;
const HANGING_TOP_Y = 160;
const HANGING_SIZE = 30;
const TRACK_FIELD_XS = [200, 320, 390] as const;
const TRACK_FIELD_YS = [95, 160] as const;

type FallingFigureProps = { readonly isFieldIntoPage: boolean; readonly fieldT: number; readonly lengthM: number; readonly ohms: number; readonly massKg: number };

const FallingFigure = ({ isFieldIntoPage, fieldT, lengthM, ohms, massKg }: FallingFigureProps) => (
  <Diagram width={640} height={250} label={`Two horizontal rails joined at the left end through a ${ohms} ohm resistor. A metal rod of length ${lengthM} metres rests across the rails in a uniform magnetic field of ${fieldT} tesla that points ${isFieldIntoPage ? 'into' : 'out of'} the page. A string from the rod passes over a pulley and supports a hanging mass of ${massKg} kilograms, which pulls the rod to the right.`}>
    <FieldSymbols xs={TRACK_FIELD_XS} ys={TRACK_FIELD_YS} isIntoPage={isFieldIntoPage} />
    <Wire points={[[TRACK_LEFT_X, TRACK_BOTTOM_Y], [TRACK_RIGHT_X, TRACK_BOTTOM_Y]]} />
    <Wire points={[[TRACK_LEFT_X, TRACK_TOP_Y], [TRACK_LEFT_X, TRACK_BOTTOM_Y]]} />
    <Wire points={[[TRACK_LEFT_X, TRACK_TOP_Y], [TRACK_RESISTOR_X - RESISTOR_EDGE, TRACK_TOP_Y]]} />
    <Wire points={[[TRACK_RESISTOR_X + RESISTOR_EDGE, TRACK_TOP_Y], [TRACK_RIGHT_X, TRACK_TOP_Y]]} />
    <ResistorHorizontal x={TRACK_RESISTOR_X} y={TRACK_TOP_Y} />
    <Label x={TRACK_RESISTOR_X} y={TRACK_TOP_Y - 20}>{`R = ${ohms} Ω`}</Label>
    <line x1={TRACK_ROD_X} y1={TRACK_TOP_Y - TRACK_ROD_OVERHANG} x2={TRACK_ROD_X} y2={TRACK_BOTTOM_Y + TRACK_ROD_OVERHANG} stroke="currentColor" strokeWidth={5} />
    <Measure from={[TRACK_ROD_X - 20, TRACK_TOP_Y]} to={[TRACK_ROD_X - 20, TRACK_BOTTOM_Y]} label={`L = ${lengthM} m`} side="left" />
    <line x1={TRACK_ROD_X} y1={STRING_Y} x2={PULLEY_X} y2={STRING_Y} stroke="currentColor" strokeWidth={1.2} />
    <circle cx={PULLEY_X} cy={PULLEY_Y} r={PULLEY_RADIUS} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <line x1={HANGING_X} y1={PULLEY_Y} x2={HANGING_X} y2={HANGING_TOP_Y} stroke="currentColor" strokeWidth={1.2} />
    <rect x={HANGING_X - HANGING_SIZE / 2} y={HANGING_TOP_Y} width={HANGING_SIZE} height={HANGING_SIZE} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={HANGING_X + HANGING_SIZE / 2 + 8} y={HANGING_TOP_Y + 20} anchor="start">{`m = ${massKg} kg`}</Label>
    <Label x={TRACK_RIGHT_X} y={TRACK_TOP_Y - 30} anchor="end">{`B = ${fieldT} T`}</Label>
  </Diagram>
);

const fallingMassRod: WorksheetTemplate = (random) => {
  const massKg = pick(MASSES_KG, random);
  const fieldT = pick(FALLING_FIELDS_T, random);
  const lengthM = pick(FALLING_LENGTHS_M, random);
  const ohms = pick(FALLING_RESISTANCES_OHMS, random);
  const isFieldIntoPage = pick([true, false], random);
  const weight = massKg * GRAVITY;
  const amps = weight / (fieldT * lengthM);
  const volts = amps * ohms;
  const speed = volts / (fieldT * lengthM);
  const fieldWords = isFieldIntoPage ? 'into the page' : 'out of the page';
  const currentWords = currentIsUp(isFieldIntoPage, true) ? 'up the page' : 'down the page';

  return {
    subject: 'Rod pulled by a falling mass',
    context: `A metal rod of length $${lengthM}\\,\\text{m}$ rests across two horizontal rails joined by a resistor of $${ohms}${OHM}$, in a uniform magnetic field of $${fieldT}\\,\\text{T}$ that points ${fieldWords}. A light string joins the rod to a hanging mass of $${massKg}\\,\\text{kg}$ over a pulley, as shown. The mass is released and the rod soon reaches a steady speed. Take $g = ${GRAVITY}\\,\\text{m s}^{-2}$. Ignore friction and the resistance of the rails and rod.`,
    figure: <FallingFigure isFieldIntoPage={isFieldIntoPage} fieldT={fieldT} lengthM={lengthM} ohms={ohms} massKg={massKg} />,
    parts: [
      {
        question: 'When the rod moves at a steady speed, calculate the current in the rod, and state its direction.',
        model: `At a steady speed the net force is zero, so the magnetic force on the rod equals the weight of the mass: $BIL = mg$. $I = \\dfrac{mg}{BL} = \\dfrac{${massKg} \\times ${GRAVITY}}{${fieldT} \\times ${lengthM}} = ${texNumber(amps, 3)}\\,\\text{A}$. The rod moves to the right in a field ${fieldWords}, so the slap rule gives a current **${currentWords}** in the rod.`,
        lines: 6,
      },
      {
        question: 'Calculate the steady speed of the rod.',
        model: `$\\varepsilon = IR = ${texNumber(amps, 3)} \\times ${ohms} = ${texNumber(volts, 3)}\\,\\text{V}$. Since $\\varepsilon = BvL$, $v = \\dfrac{\\varepsilon}{BL} = \\dfrac{${texNumber(volts, 3)}}{${fieldT} \\times ${lengthM}} = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$.`,
        lines: 5,
      },
      {
        question: 'Explain fully why the rod stops speeding up and reaches a steady speed, and show that the rate at which the weight of the mass does work equals the rate at which energy is dissipated in the resistor.',
        model: `At first the rod accelerates, so the emf $BvL$ and the current grow. The current is in the field, so the magnetic force $BIL$ on the rod grows too. By Lenz's law it **opposes** the motion, to the left. When this force becomes **equal** to the weight $mg$, the net force is zero and the rod moves at constant speed. Power of the weight: $P = mgv = ${massKg} \\times ${GRAVITY} \\times ${texNumber(speed, 3)} = ${texNumber(weight * speed, 3)}\\,\\text{W}$. Power in the resistor: $P = I^{2}R = ${texNumber(amps, 3)}^{2} \\times ${ohms} = ${texNumber(amps * amps * ohms, 3)}\\,\\text{W}$. These are **equal**, so all the energy the falling mass loses becomes heat in the resistor.`,
        lines: 10,
      },
    ],
    points: [
      { level: 'A', text: `Current $= ${texNumber(amps, 3)}\\,\\text{A}$.` },
      { level: 'A', text: `Direction of the current in the rod: ${currentWords}.` },
      { level: 'M', text: `Emf $IR = ${texNumber(volts, 3)}\\,\\text{V}$.` },
      { level: 'M', text: `Steady speed $v = \\varepsilon / (BL) = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'E', text: `The magnetic force grows with speed and opposes the motion until it equals $mg$; then $mgv = I^{2}R = ${texNumber(weight * speed, 3)}\\,\\text{W}$, so all the energy becomes heat.` },
    ],
  };
};

export const inductTopicTemplates = [slidingRod, generatorOutput, loopThroughField, fallingMassRod] as const;

export const inductTopicQuestions = oneQuestionEach(inductTopicTemplates);
