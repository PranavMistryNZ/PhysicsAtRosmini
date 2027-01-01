import { Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { G0 } from '../sims/mechCommon';
import { derive, periodOf } from '../sims/shm';
import { oscillationTemplates } from './oscillationTemplates';
import { oneQuestionEach } from './topicQuestions';

const HANGING_MASSES_KG = [0.2, 0.3, 0.4, 0.5] as const;
const EXTENSIONS_M = [0.04, 0.05, 0.06, 0.08] as const;
const PULL_DOWNS_M = [0.02, 0.03] as const;

const HANG_X_PX = 200;
const CEILING_Y_PX = 20;
const NATURAL_END_Y_PX = 120;
const EXTENSION_SCALE_PX_PER_M = 1000;
const HANG_COILS = 12;
const HANG_COIL_HALF_WIDTH_PX = 12;
const HANG_BLOCK_WIDTH_PX = 60;
const HANG_BLOCK_HEIGHT_PX = 40;

/** A zigzag spring hanging from the ceiling down to `endY`. */
const hangingSpringPath = (endY: number) =>
  Array.from({ length: HANG_COILS * 2 + 1 }, (_, step) => {
    const y = CEILING_Y_PX + ((endY - CEILING_Y_PX) * step) / (HANG_COILS * 2);
    const x = step === 0 || step === HANG_COILS * 2 ? HANG_X_PX : HANG_X_PX + (step % 2 === 0 ? -HANG_COIL_HALF_WIDTH_PX : HANG_COIL_HALF_WIDTH_PX);

    return `${x},${y}`;
  }).join(' ');

const HangingFigure = ({ extensionM }: { readonly extensionM: number }) => {
  const restY = NATURAL_END_Y_PX + extensionM * EXTENSION_SCALE_PX_PER_M;

  return (
    <Diagram width={640} height={260} label="A mass hanging at rest from the lower end of a spring fixed to a ceiling. A dashed line marks where the end of the spring would be with no mass attached, and the extension e between that line and the end of the spring with the mass attached is marked.">
      <line x1={HANG_X_PX - 50} y1={CEILING_Y_PX} x2={HANG_X_PX + 50} y2={CEILING_Y_PX} stroke="currentColor" strokeWidth={3} />
      <polyline points={hangingSpringPath(restY)} fill="none" stroke="currentColor" strokeWidth={1.6} />
      <rect x={HANG_X_PX - HANG_BLOCK_WIDTH_PX / 2} y={restY} width={HANG_BLOCK_WIDTH_PX} height={HANG_BLOCK_HEIGHT_PX} fill="none" stroke="currentColor" strokeWidth={1.8} />
      <Label x={HANG_X_PX + HANG_BLOCK_WIDTH_PX / 2 + 10} y={restY + HANG_BLOCK_HEIGHT_PX / 2 + 4} anchor="start">
        m
      </Label>
      <line x1={HANG_X_PX - 60} y1={NATURAL_END_Y_PX} x2={HANG_X_PX + 140} y2={NATURAL_END_Y_PX} stroke="currentColor" strokeWidth={1} strokeDasharray="5 4" />
      <Label x={HANG_X_PX + 150} y={NATURAL_END_Y_PX + 4} anchor="start">
        end of spring with no mass
      </Label>
      <Measure from={[HANG_X_PX + 100, NATURAL_END_Y_PX]} to={[HANG_X_PX + 100, restY]} label="e" side="right" />
    </Diagram>
  );
};

const hangingSpring: WorksheetTemplate = (random) => {
  const mass = pick(HANGING_MASSES_KG, random);
  const extension = pick(EXTENSIONS_M, random);
  const pullDown = pick(PULL_DOWNS_M, random);
  const weight = mass * G0;
  const stiffness = weight / extension;
  const motion = derive({ mode: 'spring', m: mass, k: stiffness, l: 1, A: pullDown, b: 0 });
  const period = periodOf(motion);
  const maxSpeed = pullDown * motion.w;
  const periodFromExtension = 2 * Math.PI * Math.sqrt(extension / G0);

  return {
    subject: 'Simple harmonic motion',
    context: `A mass of $${texNumber(mass)}\\,\\text{kg}$ hangs at rest from a vertical spring, which stretches it by $${texNumber(extension * 100)}\\,\\text{cm}$, as shown. The mass is then pulled a further $${texNumber(pullDown * 100)}\\,\\text{cm}$ downwards and released, and it oscillates with simple harmonic motion. Take $g = ${G0}\\,\\text{m s}^{-2}$.`,
    figure: <HangingFigure extensionM={extension} />,
    parts: [
      {
        question: 'Calculate the spring constant of the spring.',
        model: `At rest the forces balance: $kx = mg$, so $k = \\dfrac{mg}{x} = \\dfrac{${texNumber(mass)} \\times ${G0}}{${texNumber(extension)}} = ${texNumber(stiffness, 3)}\\,\\text{N m}^{-1}$`,
        lines: 3,
      },
      {
        question: 'Calculate the period of the oscillation and the greatest speed of the mass.',
        model: `$T = 2\\pi\\sqrt{\\dfrac{m}{k}} = 2\\pi\\sqrt{\\dfrac{${texNumber(mass)}}{${texNumber(stiffness, 3)}}} = ${texNumber(period, 3)}\\,\\text{s}$. $\\omega = \\dfrac{2\\pi}{T} = ${texNumber(motion.w, 3)}\\,\\text{rad s}^{-1}$, so $v_{\\text{max}} = A\\omega = ${texNumber(pullDown)} \\times ${texNumber(motion.w, 3)} = ${texNumber(maxSpeed, 3)}\\,\\text{m s}^{-1}$`,
        lines: 5,
      },
      {
        question: 'Explain why the mass oscillates about its rest position in the stretched spring and not about the natural length of the spring, and show that the period could also be found from the extension alone.',
        model: `At the rest position the spring force $kx$ **balances** the weight $mg$. If the mass is displaced a further distance $y$ downwards the spring force is $k(x + y)$, so the net force is $mg - k(x + y) = -ky$. The **weight is cancelled by part of the spring force**, so the net force is **proportional to the displacement from the rest position** and acts **towards it**: this is the condition for SHM, so the centre of the motion is the rest position. Since $kx = mg$, $\\dfrac{m}{k} = \\dfrac{x}{g}$ and $T = 2\\pi\\sqrt{\\dfrac{x}{g}} = 2\\pi\\sqrt{\\dfrac{${texNumber(extension)}}{${G0}}} = ${texNumber(periodFromExtension, 3)}\\,\\text{s}$.`,
        lines: 9,
      },
    ],
    points: [
      { level: 'A', text: `Spring constant $k = mg/x = ${texNumber(stiffness, 3)}\\,\\text{N m}^{-1}$.` },
      { level: 'A', text: `Period $T = 2\\pi\\sqrt{m/k} = ${texNumber(period, 3)}\\,\\text{s}$.` },
      { level: 'M', text: `Greatest speed $v_{\\text{max}} = A\\omega = ${texNumber(maxSpeed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'M', text: 'At the rest position $kx = mg$, and below it the net force is $-ky$, towards the rest position.' },
      { level: 'E', text: `Complete link: the weight only moves the centre of the motion, so $T = 2\\pi\\sqrt{m/k} = 2\\pi\\sqrt{x/g} = ${texNumber(periodFromExtension, 3)}\\,\\text{s}$.` },
    ],
  };
};

const BODY_MASSES_KG = [800, 1000, 1200] as const;
const SUSPENSION_STIFFNESSES_N_PER_M = [50000, 60000, 80000] as const;
const BUMP_SPACINGS_M = [4, 5, 6, 8] as const;

const ROAD_Y_PX = 200;
const FIRST_BUMP_X_PX = 120;
const BUMP_HALF_WIDTH_PX = 15;
const BUMP_SPACING_PX_PER_M = 40;
const WHEEL_RADIUS_PX = 14;
const BODY_HALF_WIDTH_PX = 60;
const BODY_TOP_Y_PX = 60;
const BODY_HEIGHT_PX = 40;
const SUSPENSION_COILS = 8;
const SUSPENSION_HALF_WIDTH_PX = 10;

const suspensionPath = (x: number, topY: number, bottomY: number) =>
  Array.from({ length: SUSPENSION_COILS * 2 + 1 }, (_, step) => {
    const y = topY + ((bottomY - topY) * step) / (SUSPENSION_COILS * 2);
    const offset = step === 0 || step === SUSPENSION_COILS * 2 ? 0 : (step % 2 === 0 ? -1 : 1) * SUSPENSION_HALF_WIDTH_PX;

    return `${x + offset},${y}`;
  }).join(' ');

const BumpFigure = ({ spacingM }: { readonly spacingM: number }) => {
  const spacingPx = spacingM * BUMP_SPACING_PX_PER_M;
  const secondBumpX = FIRST_BUMP_X_PX + spacingPx;
  const wheelX = FIRST_BUMP_X_PX + spacingPx / 2;
  const wheelTopY = ROAD_Y_PX - 2 * WHEEL_RADIUS_PX;
  const bodyBottomY = BODY_TOP_Y_PX + BODY_HEIGHT_PX;

  return (
    <Diagram width={640} height={260} label="A car driving along a road with evenly spaced bumps. The distance d between two bumps is marked below the road. The car body of mass m rests on a suspension spring of spring constant k above a wheel.">
      <line x1={40} y1={ROAD_Y_PX} x2={600} y2={ROAD_Y_PX} stroke="currentColor" strokeWidth={1.6} />
      {[FIRST_BUMP_X_PX, secondBumpX].map((x) => (
        <path key={x} d={`M ${x - BUMP_HALF_WIDTH_PX} ${ROAD_Y_PX} A ${BUMP_HALF_WIDTH_PX} ${BUMP_HALF_WIDTH_PX} 0 0 1 ${x + BUMP_HALF_WIDTH_PX} ${ROAD_Y_PX}`} fill="none" stroke="currentColor" strokeWidth={1.6} />
      ))}
      <circle cx={wheelX} cy={ROAD_Y_PX - WHEEL_RADIUS_PX} r={WHEEL_RADIUS_PX} fill="none" stroke="currentColor" strokeWidth={1.8} />
      <polyline points={suspensionPath(wheelX, bodyBottomY, wheelTopY)} fill="none" stroke="currentColor" strokeWidth={1.6} />
      <rect x={wheelX - BODY_HALF_WIDTH_PX} y={BODY_TOP_Y_PX} width={2 * BODY_HALF_WIDTH_PX} height={BODY_HEIGHT_PX} fill="none" stroke="currentColor" strokeWidth={1.8} />
      <Label x={wheelX + BODY_HALF_WIDTH_PX + 10} y={BODY_TOP_Y_PX + BODY_HEIGHT_PX / 2 + 4} anchor="start">
        car body, mass m
      </Label>
      <Label x={wheelX + SUSPENSION_HALF_WIDTH_PX + 10} y={(bodyBottomY + wheelTopY) / 2 + 4} anchor="start">
        spring k
      </Label>
      <Measure from={[FIRST_BUMP_X_PX, ROAD_Y_PX + 25]} to={[secondBumpX, ROAD_Y_PX + 25]} label="d" side="below" />
    </Diagram>
  );
};

const bumpyRoad: WorksheetTemplate = (random) => {
  const mass = pick(BODY_MASSES_KG, random);
  const stiffness = pick(SUSPENSION_STIFFNESSES_N_PER_M, random);
  const spacing = pick(BUMP_SPACINGS_M, random);
  const period = 2 * Math.PI * Math.sqrt(mass / stiffness);
  const naturalFrequency = 1 / period;
  const resonantSpeed = naturalFrequency * spacing;
  const resonantKmPerHour = resonantSpeed * 3.6;

  return {
    subject: 'Simple harmonic motion',
    context: `The body of a car has an effective mass of $${mass}\\,\\text{kg}$ and rests on suspension springs with a combined spring constant of $${texNumber(stiffness)}\\,\\text{N m}^{-1}$. The car drives along a road with bumps spaced $${spacing}\\,\\text{m}$ apart, as shown. Each bump gives the body a small push up.`,
    figure: <BumpFigure spacingM={spacing} />,
    parts: [
      {
        question: 'Calculate the natural frequency of the car body on its springs.',
        model: `$T = 2\\pi\\sqrt{\\dfrac{m}{k}} = 2\\pi\\sqrt{\\dfrac{${mass}}{${texNumber(stiffness)}}} = ${texNumber(period, 3)}\\,\\text{s}$, so $f_0 = \\dfrac{1}{T} = ${texNumber(naturalFrequency, 3)}\\,\\text{Hz}$`,
        lines: 4,
      },
      {
        question: 'Calculate the speed of the car at which the bumps make the body oscillate with the greatest amplitude.',
        model: `The bumps push the body once each time the car travels $d$, so the driving frequency is $f = \\dfrac{v}{d}$. The amplitude is greatest when the driving frequency equals the natural frequency, $f = f_0$: $v = f_0 d = ${texNumber(naturalFrequency, 3)} \\times ${spacing} = ${texNumber(resonantSpeed, 3)}\\,\\text{m s}^{-1}$, which is $${texNumber(resonantKmPerHour, 3)}\\,\\text{km h}^{-1}$`,
        lines: 5,
      },
      {
        question: 'Explain why the amplitude is greatest at this speed, and what the shock absorbers (damping) in the suspension do to the amplitude and to the energy of the body.',
        model: `When the bumps arrive at the **natural frequency** of the body, each push comes at the **same point in every oscillation**, in step with the motion. The driver does **positive work** every cycle and the energy of the body **builds up**, so the amplitude grows: this is **resonance**. Shock absorbers provide a **damping force** that opposes the motion and does negative work, so they **remove energy** from the oscillating body as thermal energy. With damping the energy supplied per cycle is balanced by the energy removed, so the amplitude at resonance stays **smaller** and the oscillation dies away quickly after the bumps stop.`,
        lines: 9,
      },
    ],
    points: [
      { level: 'A', text: `Natural frequency $f_0 = \\dfrac{1}{2\\pi}\\sqrt{k/m} = ${texNumber(naturalFrequency, 3)}\\,\\text{Hz}$.` },
      { level: 'A', text: `Resonant speed $v = f_0 d = ${texNumber(resonantSpeed, 3)}\\,\\text{m s}^{-1}$ $(${texNumber(resonantKmPerHour, 3)}\\,\\text{km h}^{-1})$.` },
      { level: 'M', text: 'The driving frequency is $f = v/d$, and resonance needs $f = f_0$.' },
      { level: 'M', text: 'At resonance each push is in step with the motion, so energy builds up and the amplitude grows.' },
      { level: 'E', text: 'Complete link: damping removes energy each cycle as thermal energy, so the amplitude at resonance is limited and the motion dies away quickly.' },
    ],
  };
};

export const oscTopicTemplates = [...oscillationTemplates, hangingSpring, bumpyRoad] as const;

export const oscTopicQuestions = oneQuestionEach(oscTopicTemplates);
