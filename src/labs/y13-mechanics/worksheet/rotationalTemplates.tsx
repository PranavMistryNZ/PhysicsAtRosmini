import { Arrow, Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { G0 } from '../sims/mechCommon';
import { BRASS_MASS, WHEEL_INERTIA, accelerationOf, inertia, newRun, toMetres } from '../sims/torque';

const HANGING_MASSES_KG = [0.1, 0.15, 0.2] as const;
const REEL_RADII_CM = [2, 2.5, 3, 4] as const;
const BRASS_DISTANCES_CM = [10, 15, 20, 25] as const;

const WHEEL = { x: 200, y: 140 } as const;
const RIM_RADIUS_PX = 100;
const REEL_RADIUS_PX = 30;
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
      <Measure from={[WHEEL.x - 25, WHEEL.y]} to={[WHEEL.x - 25, brassY]} label="d" side="left" />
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

export const rotationalTemplates = [hangingMassOnWheel] as const;
