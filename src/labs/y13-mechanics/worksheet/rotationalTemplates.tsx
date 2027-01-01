import { Arrow, Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { G0 } from '../sims/mechCommon';
import { ARM_KG, BODY_INERTIA, MAX_REACH, angularMomentumOf, inertiaAt, kineticAt, omegaAt } from '../sims/spin';
import { BRASS_MASS, WHEEL_INERTIA, accelerationOf, inertia, newRun, toMetres } from '../sims/torque';

const HANGING_MASSES_KG = [0.1, 0.15, 0.2] as const;
const REEL_RADII_CM = [2, 2.5, 3, 4] as const;
const BRASS_DISTANCES_CM = [10, 15, 20, 25] as const;

const WHEEL = { x: 200, y: 140 } as const;
const RIM_RADIUS_PX = 100;
const REEL_RADIUS_PX = 50;
const DISTANCE_MEASURE_X = WHEEL.x - RIM_RADIUS_PX - 25;
const PX_PER_CM = 3.5;
const BRASS_RADIUS_PX = 8;
const MASS_TOP_Y = 260;
const MASS_SIZE_PX = 36;

const WheelFigure = ({ distanceCm }: { readonly distanceCm: number }) => {
  const brassY = WHEEL.y - distanceCm * PX_PER_CM;
  const stringX = WHEEL.x + REEL_RADIUS_PX;

  return (
    <Diagram width={640} height={340} label="A wheel that turns on a horizontal axle. Two brass masses sit on opposite sides of the wheel at a distance d from the axle. A string wound on a reel of radius r passes down to a hanging mass, with its weight mg drawn as an arrow.">
      <circle cx={WHEEL.x} cy={WHEEL.y} r={RIM_RADIUS_PX} fill="none" stroke="currentColor" strokeWidth={2} />
      <circle cx={WHEEL.x} cy={WHEEL.y} r={REEL_RADIUS_PX} fill="none" stroke="currentColor" strokeWidth={1.4} />
      <circle cx={WHEEL.x} cy={WHEEL.y} r={3} fill="currentColor" />
      <circle cx={WHEEL.x} cy={brassY} r={BRASS_RADIUS_PX} fill="currentColor" />
      <circle cx={WHEEL.x} cy={2 * WHEEL.y - brassY} r={BRASS_RADIUS_PX} fill="currentColor" />
      <line x1={WHEEL.x - BRASS_RADIUS_PX} y1={brassY} x2={DISTANCE_MEASURE_X} y2={brassY} stroke="currentColor" strokeWidth={1} strokeDasharray="5 4" />
      <line x1={WHEEL.x} y1={WHEEL.y} x2={DISTANCE_MEASURE_X} y2={WHEEL.y} stroke="currentColor" strokeWidth={1} strokeDasharray="5 4" />
      <Measure from={[DISTANCE_MEASURE_X, WHEEL.y]} to={[DISTANCE_MEASURE_X, brassY]} label="d" side="left" />
      <Measure from={[WHEEL.x, WHEEL.y + 14]} to={[stringX, WHEEL.y + 14]} label="r" side="below" />
      <line x1={stringX} y1={WHEEL.y} x2={stringX} y2={MASS_TOP_Y} stroke="currentColor" strokeWidth={1.4} />
      <rect x={stringX - MASS_SIZE_PX / 2} y={MASS_TOP_Y} width={MASS_SIZE_PX} height={MASS_SIZE_PX} fill="none" stroke="currentColor" strokeWidth={1.6} />
      <Label x={stringX} y={MASS_TOP_Y + MASS_SIZE_PX / 2 + 4}>
        m
      </Label>
      <Arrow from={[stringX, MASS_TOP_Y + MASS_SIZE_PX]} to={[stringX, MASS_TOP_Y + MASS_SIZE_PX + 40]} />
      <Label x={stringX + 12} y={MASS_TOP_Y + MASS_SIZE_PX + 32} anchor="start">
        mg
      </Label>
    </Diagram>
  );
};

const hangingMassOnWheel: WorksheetTemplate = (random) => {
  const mass = pick(HANGING_MASSES_KG, random);
  const reelCm = pick(REEL_RADII_CM, random);
  const distanceCm = pick(BRASS_DISTANCES_CM, random);
  const params = toMetres({ m: mass, r: reelCm, d: distanceCm, friction: false });
  const totalInertia = inertia(params);
  const { alpha, tension } = accelerationOf(newRun(), params);
  const weightTorque = mass * G0 * params.r;

  return {
    subject: 'Rotational motion',
    context: `A wheel has a rotational inertia of $${texNumber(WHEEL_INERTIA)}\\,\\text{kg m}^{2}$ without any added masses. Two brass masses of $${texNumber(BRASS_MASS)}\\,\\text{kg}$ each are fixed on opposite sides of the wheel, each $${distanceCm}\\,\\text{cm}$ from the axle. A string wound on a reel of radius $${reelCm}\\,\\text{cm}$ holds a hanging mass of $${texNumber(mass)}\\,\\text{kg}$. The hanging mass is released from rest, and friction at the axle is negligible. Take $g = ${G0}\\,\\text{m s}^{-2}$.`,
    figure: <WheelFigure distanceCm={distanceCm} />,
    parts: [
      {
        question: 'Calculate the total rotational inertia of the wheel and the two brass masses.',
        model: `$I = I_{\\text{wheel}} + 2m_{b}d^{2} = ${texNumber(WHEEL_INERTIA)} + 2 \\times ${texNumber(BRASS_MASS)} \\times ${texNumber(params.d)}^{2} = ${texNumber(totalInertia, 3)}\\,\\text{kg m}^{2}$`,
        lines: 3,
      },
      {
        question: 'Calculate the angular acceleration of the wheel.',
        model: `$\\alpha = \\dfrac{mgr}{I + mr^{2}} = \\dfrac{${texNumber(mass)} \\times ${G0} \\times ${texNumber(params.r)}}{${texNumber(totalInertia, 3)} + ${texNumber(mass)} \\times ${texNumber(params.r)}^{2}} = ${texNumber(alpha, 3)}\\,\\text{rad s}^{-2}$`,
        lines: 4,
      },
      {
        question: 'Calculate the tension in the string. Explain why it is less than the weight of the hanging mass, and what happens to the angular acceleration if the brass masses are moved further from the axle.',
        model: `$T = m(g - r\\alpha) = ${texNumber(mass)} \\times (${G0} - ${texNumber(params.r)} \\times ${texNumber(alpha, 3)}) = ${texNumber(tension, 3)}\\,\\text{N}$, which is less than $mg = ${texNumber(mass * G0, 3)}\\,\\text{N}$. The hanging mass **accelerates down**, so the net force on it is **downwards**: $mg - T = ma$ with $a > 0$, so $T < mg$. The string torque $Tr$ turns the wheel. Moving the brass masses **further out** increases $d$, so the rotational inertia $I$ is **larger**. The torque is nearly the same, and $\\alpha = \\tau / I$, so the angular acceleration is **smaller**: the wheel is harder to speed up.`,
        lines: 9,
      },
    ],
    points: [
      { level: 'A', text: `Rotational inertia $I = ${texNumber(totalInertia, 3)}\\,\\text{kg m}^{2}$.` },
      { level: 'A', text: `Angular acceleration $\\alpha = ${texNumber(alpha, 3)}\\,\\text{rad s}^{-2}$ (weight torque $${texNumber(weightTorque, 3)}\\,\\text{N m}$).` },
      { level: 'M', text: `Tension $T = m(g - r\\alpha) = ${texNumber(tension, 3)}\\,\\text{N}$.` },
      { level: 'M', text: 'The hanging mass accelerates down, so the net force is down and $T < mg$.' },
      { level: 'E', text: 'Complete link: brass masses further out raise $I$, and for about the same torque $\\alpha = \\tau / I$ falls.' },
    ],
  };
};

const START_TURNS_PER_SECOND = [0.5, 0.8, 1, 1.2] as const;
const PULLED_IN_REACHES_M = [0.2, 0.25, 0.3, 0.4] as const;

const SKATER_PANEL_Y = 130;
const SKATER_PANELS = [
  { x: 170, title: 'arms out' },
  { x: 470, title: 'arms in' },
] as const;
const BODY_RADIUS_PX = 22;
const HAND_RADIUS_PX = 7;
const SKATER_PX_PER_M = 140;

const SkaterFigure = ({ reachInM }: { readonly reachInM: number }) => (
  <Diagram width={640} height={260} label="Two views from above of a skater spinning on ice. On the left the arms are stretched out to a distance r1 from the axis. On the right the arms are pulled in to a smaller distance r2. A curved arrow shows the spin.">
    {SKATER_PANELS.map(({ x, title }, index) => {
      const reachPx = (index === 0 ? MAX_REACH : reachInM) * SKATER_PX_PER_M;

      return (
        <g key={title}>
          <circle cx={x} cy={SKATER_PANEL_Y} r={BODY_RADIUS_PX} fill="none" stroke="currentColor" strokeWidth={1.8} />
          <line x1={x - reachPx} y1={SKATER_PANEL_Y} x2={x + reachPx} y2={SKATER_PANEL_Y} stroke="currentColor" strokeWidth={2} />
          <circle cx={x - reachPx} cy={SKATER_PANEL_Y} r={HAND_RADIUS_PX} fill="currentColor" />
          <circle cx={x + reachPx} cy={SKATER_PANEL_Y} r={HAND_RADIUS_PX} fill="currentColor" />
          <path d={`M ${x - 40} ${SKATER_PANEL_Y - 60} A 40 40 0 0 1 ${x + 40} ${SKATER_PANEL_Y - 60}`} fill="none" stroke="currentColor" strokeWidth={1.4} />
          <Arrow from={[x + 30, SKATER_PANEL_Y - 87]} to={[x + 40, SKATER_PANEL_Y - 60]} />
          <Measure from={[x, SKATER_PANEL_Y + 40]} to={[x + reachPx, SKATER_PANEL_Y + 40]} label={index === 0 ? 'r₁' : 'r₂'} side="below" />
          <Label x={x} y={SKATER_PANEL_Y + 90}>
            {title}
          </Label>
        </g>
      );
    })}
  </Diagram>
);

const spinningSkater: WorksheetTemplate = (random) => {
  const turnsPerSecond = pick(START_TURNS_PER_SECOND, random);
  const reach = pick(PULLED_IN_REACHES_M, random);
  const skater = { startRevs: turnsPerSecond, hasWeights: false };
  const inertiaOut = inertiaAt(MAX_REACH, skater);
  const inertiaIn = inertiaAt(reach, skater);
  const momentum = angularMomentumOf(skater);
  const omegaOut = turnsPerSecond * 2 * Math.PI;
  const omegaIn = omegaAt(reach, skater);
  const energyOut = kineticAt(MAX_REACH, skater);
  const energyIn = kineticAt(reach, skater);

  return {
    subject: 'Rotational motion',
    context: `A skater spins on smooth ice with no external torque. The skater's body and legs have a rotational inertia of $${texNumber(BODY_INERTIA)}\\,\\text{kg m}^{2}$ about the spin axis. Each arm can be treated as a mass of $${texNumber(ARM_KG)}\\,\\text{kg}$ at the hand. With the arms stretched out, the hands are $${texNumber(MAX_REACH)}\\,\\text{m}$ from the axis and the skater turns at $${texNumber(turnsPerSecond)}$ turns per second. The skater then pulls the hands in to $${texNumber(reach)}\\,\\text{m}$ from the axis.`,
    figure: <SkaterFigure reachInM={reach} />,
    parts: [
      {
        question: 'Calculate the rotational inertia of the skater with the arms out and with the arms pulled in.',
        model: `$I = I_{\\text{body}} + 2mr^{2}$. Arms out: $I_1 = ${texNumber(BODY_INERTIA)} + 2 \\times ${texNumber(ARM_KG)} \\times ${texNumber(MAX_REACH)}^{2} = ${texNumber(inertiaOut, 3)}\\,\\text{kg m}^{2}$. Arms in: $I_2 = ${texNumber(BODY_INERTIA)} + 2 \\times ${texNumber(ARM_KG)} \\times ${texNumber(reach)}^{2} = ${texNumber(inertiaIn, 3)}\\,\\text{kg m}^{2}$`,
        lines: 5,
      },
      {
        question: 'Calculate the angular speed of the skater once the arms are pulled in.',
        model: `$\\omega_1 = 2\\pi f = ${texNumber(omegaOut, 3)}\\,\\text{rad s}^{-1}$. Angular momentum is conserved: $I_1\\omega_1 = I_2\\omega_2$, so $\\omega_2 = \\dfrac{${texNumber(inertiaOut, 3)} \\times ${texNumber(omegaOut, 3)}}{${texNumber(inertiaIn, 3)}} = ${texNumber(omegaIn, 3)}\\,\\text{rad s}^{-1}$`,
        lines: 4,
      },
      {
        question: 'Calculate the change in the skater\'s kinetic energy. Explain why the kinetic energy changes when no external torque acts, and why the angular speed increases.',
        model: `Arms out: $E_k = \\tfrac{1}{2}I_1\\omega_1^{2} = ${texNumber(energyOut, 3)}\\,\\text{J}$. Arms in: $E_k = \\tfrac{1}{2}I_2\\omega_2^{2} = ${texNumber(energyIn, 3)}\\,\\text{J}$. The change is $${texNumber(energyIn - energyOut, 3)}\\,\\text{J}$. With **no external torque**, the angular momentum $L = I\\omega = ${texNumber(momentum, 3)}\\,\\text{kg m}^{2}\\text{s}^{-1}$ is **conserved**. Pulling the arms in moves mass closer to the axis, so $I$ **falls**, and since $L$ is constant $\\omega$ must **rise**. Kinetic energy is not conserved: the skater's muscles do **work** pulling the arms inwards, and this work becomes extra rotational kinetic energy.`,
        lines: 9,
      },
    ],
    points: [
      { level: 'A', text: `Rotational inertia $I_1 = ${texNumber(inertiaOut, 3)}\\,\\text{kg m}^{2}$ and $I_2 = ${texNumber(inertiaIn, 3)}\\,\\text{kg m}^{2}$.` },
      { level: 'A', text: `Angular speed $\\omega_2 = ${texNumber(omegaIn, 3)}\\,\\text{rad s}^{-1}$ from $I_1\\omega_1 = I_2\\omega_2$.` },
      { level: 'M', text: `Kinetic energy rises from $${texNumber(energyOut, 3)}\\,\\text{J}$ to $${texNumber(energyIn, 3)}\\,\\text{J}$.` },
      { level: 'M', text: 'No external torque, so $L = I\\omega$ is conserved; $I$ falls so $\\omega$ rises.' },
      { level: 'E', text: 'Complete answer: the extra kinetic energy comes from the work the skater does pulling the arms in, so energy is not conserved although angular momentum is.' },
    ],
  };
};

export const rotationalTemplates = [hangingMassOnWheel, spinningSkater] as const;
