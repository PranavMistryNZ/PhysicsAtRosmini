import { Arrow, Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { impact } from '../sims/impulseMaths';
import { launchSpeed, predictedHeight, RAMP_ANGLE, storedEnergy } from '../sims/launcherMaths';
import { liftFigures } from '../sims/powerMaths';
import { GRAVITY } from '../sims/signed';
import { circularMomentumTemplates } from './circularMomentumTemplates';

const BALL_MASSES_KG = [0.16, 0.45, 0.058] as const;
const BALL_SPEEDS_MS = [20, 25, 30] as const;
const CONTACT_TIMES_S = [0.02, 0.04, 0.05] as const;
const SPRING_STIFFNESSES_N_PER_M = [200, 300, 400] as const;
const COMPRESSIONS_M = [0.1, 0.15, 0.2] as const;
const TROLLEY_MASSES_KG = [0.1, 0.2, 0.25] as const;
const LOAD_MASSES_KG = [200, 300, 400] as const;
const LIFT_HEIGHTS_M = [10, 15, 20] as const;
const MOTOR_POWERS_W = [3000, 4000, 5000] as const;
const MOTOR_EFFICIENCIES_PERCENT = [60, 75, 80] as const;

const BALL_X = 130;
const BALL_Y = 130;
const BALL_RADIUS = 14;
const HAND_LEFT = 300;

const CATCH_DESCRIPTION = 'A ball moving to the right with speed v towards a hand, which is drawn as a tall rectangle. The hand will bring the ball to rest.';

const CatchFigure = () => (
  <Diagram width={620} height={220} label={CATCH_DESCRIPTION}>
    <circle cx={BALL_X} cy={BALL_Y} r={BALL_RADIUS} fill="none" stroke="currentColor" strokeWidth={2} />
    <Label x={BALL_X} y={BALL_Y + 38}>
      ball
    </Label>
    <Arrow from={[BALL_X + BALL_RADIUS + 6, BALL_Y]} to={[HAND_LEFT - 40, BALL_Y]} />
    <Label x={(BALL_X + HAND_LEFT) / 2 - 10} y={BALL_Y - 12}>
      v
    </Label>
    <rect x={HAND_LEFT} y={BALL_Y - 40} width={40} height={80} fill="none" stroke="currentColor" strokeWidth={2} />
    <Label x={HAND_LEFT + 20} y={BALL_Y + 62}>
      hand
    </Label>
  </Diagram>
);

const caughtBall: WorksheetTemplate = (random) => {
  const mass = pick(BALL_MASSES_KG, random);
  const speed = pick(BALL_SPEEDS_MS, random);
  const contact = pick(CONTACT_TIMES_S, random);
  const { dp, average } = impact(mass, speed, contact, 'stop');
  const slower = impact(mass, speed, 2 * contact, 'stop');

  return {
    subject: 'Catching a fast ball',
    context: `A fielder catches a ball of mass $${mass}\\,\\text{kg}$ travelling at $v = ${speed}\\,\\text{m s}^{-1}$ and brings it to rest in $${contact}\\,\\text{s}$.`,
    figure: <CatchFigure />,
    parts: [
      {
        question: 'Calculate the change in momentum of the ball.',
        model: `$\\Delta p = mv - mu = 0 - ${mass} \\times ${speed}$, so the size of the change is $${texNumber(dp, 3)}\\,\\text{kg m s}^{-1}$, in the direction opposite to the velocity of the ball.`,
        lines: 3,
      },
      {
        question: 'Calculate the average force the hand exerts on the ball.',
        model: `$F = \\dfrac{\\Delta p}{\\Delta t} = \\dfrac{${texNumber(dp, 3)}}{${contact}} = ${texNumber(average, 3)}\\,\\text{N}$.`,
        lines: 3,
      },
      {
        question: 'The fielder now moves their hand back while catching, so the ball takes twice as long to stop. Explain fully what happens to the impulse and to the average force on the ball.',
        model: `The ball still goes from $${speed}\\,\\text{m s}^{-1}$ to rest, so its change in momentum, and therefore the impulse, is unchanged at $${texNumber(slower.dp, 3)}\\,\\text{N s}$. The impulse is $F\\Delta t$, so if the same impulse acts for twice as long, the average force is halved: $${texNumber(slower.average, 3)}\\,\\text{N}$. This is why moving the hand back is less painful.`,
        lines: 6,
      },
    ],
    points: [
      { level: 'A', text: `Change in momentum $${texNumber(dp, 3)}\\,\\text{kg m s}^{-1}$.` },
      { level: 'A', text: `Average force $F = \\dfrac{\\Delta p}{\\Delta t} = ${texNumber(average, 3)}\\,\\text{N}$.` },
      { level: 'M', text: 'Impulse equals the change in momentum, $F\\Delta t = \\Delta p$.' },
      { level: 'M', text: `With twice the time the average force halves to $${texNumber(slower.average, 3)}\\,\\text{N}$.` },
      { level: 'E', text: `The change in momentum (impulse $${texNumber(slower.dp, 3)}\\,\\text{N s}$) is the same, so a longer time means a proportionally smaller force.` },
    ],
  };
};

const FLOOR_Y = 200;
const WALL_X = 20;
const SPRING_END_X = 110;
const BLOCK_WIDTH = 40;
const BLOCK_HEIGHT = 30;
const NATURAL_X = 200;
const MEASURE_Y = 140;
const SPRING_AMPLITUDE = 10;
const SPRING_COILS = 8;
const RAMP_START_X = 330;
const RAMP_PX = 220;
const HEIGHT_PX = 90;

/** A zigzag spring along the floor between two horizontal positions. */
const springLine = (from: number, to: number, y: number) =>
  Array.from({ length: 2 * SPRING_COILS + 1 }, (_, step) => {
    const x = from + ((to - from) * step) / (2 * SPRING_COILS);
    const isEnd = step === 0 || step === 2 * SPRING_COILS;
    const side = step % 2 === 0 ? -1 : 1;
    const offset = isEnd ? 0 : side * SPRING_AMPLITUDE;

    return `${step === 0 ? 'M' : 'L'}${x} ${y + offset}`;
  }).join('');

const LAUNCHER_DESCRIPTION = 'A trolley is held against a compressed spring on a smooth level floor, with a dashed line showing where the trolley would be if the spring were not compressed and the compression x marked. The floor joins a smooth ramp, and the height h up the ramp is marked.';

const LauncherFigure = () => {
  const rampEndX = RAMP_START_X + RAMP_PX * Math.cos(RAMP_ANGLE);
  const rampEndY = FLOOR_Y - RAMP_PX * Math.sin(RAMP_ANGLE);
  const markX = RAMP_START_X + HEIGHT_PX / Math.tan(RAMP_ANGLE);
  const blockLeft = SPRING_END_X;
  const blockFront = blockLeft + BLOCK_WIDTH;

  return (
    <Diagram width={620} height={240} label={LAUNCHER_DESCRIPTION}>
      <path d={`M10 ${FLOOR_Y} L${RAMP_START_X} ${FLOOR_Y} L${rampEndX} ${rampEndY}`} fill="none" stroke="currentColor" strokeWidth={2.4} />
      <line x1={WALL_X} y1={FLOOR_Y - 60} x2={WALL_X} y2={FLOOR_Y} stroke="currentColor" strokeWidth={4} />
      <path d={springLine(WALL_X, SPRING_END_X, FLOOR_Y - BLOCK_HEIGHT / 2)} fill="none" stroke="currentColor" strokeWidth={1.8} />
      <rect x={blockLeft} y={FLOOR_Y - BLOCK_HEIGHT} width={BLOCK_WIDTH} height={BLOCK_HEIGHT} fill="none" stroke="currentColor" strokeWidth={2} />
      <Label x={blockLeft + BLOCK_WIDTH / 2} y={FLOOR_Y - BLOCK_HEIGHT - 8}>
        m
      </Label>
      <line x1={NATURAL_X} y1={FLOOR_Y} x2={NATURAL_X} y2={MEASURE_Y - 10} stroke="currentColor" strokeWidth={1} strokeDasharray="5 4" />
      <Measure from={[blockFront, MEASURE_Y]} to={[NATURAL_X, MEASURE_Y]} label="x" side="above" />
      <Measure from={[markX, FLOOR_Y]} to={[markX, FLOOR_Y - HEIGHT_PX]} label="h" side="right" />
    </Diagram>
  );
};

const springLauncher: WorksheetTemplate = (random) => {
  const stiffness = pick(SPRING_STIFFNESSES_N_PER_M, random);
  const compression = pick(COMPRESSIONS_M, random);
  const mass = pick(TROLLEY_MASSES_KG, random);
  const settings = { k: stiffness, x: compression, m: mass, isRough: false };
  const energy = storedEnergy(settings);
  const speed = launchSpeed(settings);
  const height = predictedHeight(settings);
  const deeper = { ...settings, x: 2 * compression };

  return {
    subject: 'A spring launching a trolley up a ramp',
    context: `A trolley of mass $${mass}\\,\\text{kg}$ is pushed against a spring of spring constant $k = ${stiffness}\\,\\text{N m}^{-1}$ so that the spring is compressed by $x = ${compression}\\,\\text{m}$. It is released and slides along a smooth level floor and then up a smooth ramp. Ignore friction and the mass of the spring. Take $g = ${GRAVITY}\\,\\text{m s}^{-2}$.`,
    figure: <LauncherFigure />,
    parts: [
      {
        question: 'Calculate the energy stored in the compressed spring.',
        model: `$E_{p} = \\tfrac{1}{2}kx^{2} = \\tfrac{1}{2} \\times ${stiffness} \\times ${compression}^{2} = ${texNumber(energy, 3)}\\,\\text{J}$.`,
        lines: 3,
      },
      {
        question: 'Calculate the speed of the trolley as it leaves the spring, and the height $h$ it reaches up the ramp.',
        model: `All the stored energy becomes kinetic energy: $\\tfrac{1}{2}mv^{2} = ${texNumber(energy, 3)}$, so $v = \\sqrt{\\dfrac{2 \\times ${texNumber(energy, 3)}}{${mass}}} = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$. At the highest point all of it is gravitational potential energy: $mgh = ${texNumber(energy, 3)}$, so $h = \\dfrac{${texNumber(energy, 3)}}{${mass} \\times ${GRAVITY}} = ${texNumber(height, 3)}\\,\\text{m}$.`,
        lines: 6,
      },
      {
        question: 'The spring is compressed twice as far. Explain fully what happens to the speed of the trolley as it leaves the spring and to the height it reaches.',
        model: `The stored energy depends on $x^{2}$, so it becomes four times larger: $${texNumber(storedEnergy(deeper), 3)}\\,\\text{J}$. The kinetic energy $\\tfrac{1}{2}mv^{2}$ depends on $v^{2}$, so the speed doubles, to $${texNumber(launchSpeed(deeper), 3)}\\,\\text{m s}^{-1}$. The height $h = \\dfrac{E}{mg}$ is proportional to the energy, so it also becomes four times larger: $${texNumber(predictedHeight(deeper), 3)}\\,\\text{m}$.`,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Stored energy $\\tfrac{1}{2}kx^{2} = ${texNumber(energy, 3)}\\,\\text{J}$.` },
      { level: 'A', text: `Speed from $\\tfrac{1}{2}mv^{2} = E_{p}$: $v = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'M', text: `Kinetic energy becomes gravitational potential energy, $h = \\dfrac{E}{mg} = ${texNumber(height, 3)}\\,\\text{m}$.` },
      { level: 'M', text: `Energy is proportional to $x^{2}$, so it rises by a factor of four to $${texNumber(storedEnergy(deeper), 3)}\\,\\text{J}$.` },
      { level: 'E', text: `Speed is proportional to $x$ so it doubles to $${texNumber(launchSpeed(deeper), 3)}\\,\\text{m s}^{-1}$, while the height is proportional to $x^{2}$ and becomes $${texNumber(predictedHeight(deeper), 3)}\\,\\text{m}$.` },
    ],
  };
};

const CRANE_GROUND_Y = 230;
const CRANE_TOWER_X = 80;
const JIB_Y = 40;
const ROPE_X = 260;
const LOAD_SIZE = 40;
const LIFTED_TOP_Y = 100;
const CRANE_MEASURE_X = 340;

const CRANE_DESCRIPTION = 'A crane lifts a load of mass m. A dashed outline shows where the load started on the ground, and the height h through which it has been lifted is marked.';

const CraneFigure = () => {
  const liftedBottom = LIFTED_TOP_Y + LOAD_SIZE;

  return (
    <Diagram width={620} height={260} label={CRANE_DESCRIPTION}>
      <line x1={20} y1={CRANE_GROUND_Y} x2={420} y2={CRANE_GROUND_Y} stroke="currentColor" strokeWidth={2.4} />
      <line x1={CRANE_TOWER_X} y1={CRANE_GROUND_Y} x2={CRANE_TOWER_X} y2={JIB_Y} stroke="currentColor" strokeWidth={4} />
      <line x1={CRANE_TOWER_X - 20} y1={JIB_Y} x2={300} y2={JIB_Y} stroke="currentColor" strokeWidth={4} />
      <line x1={ROPE_X} y1={JIB_Y} x2={ROPE_X} y2={LIFTED_TOP_Y} stroke="currentColor" strokeWidth={1.4} />
      <rect x={ROPE_X - LOAD_SIZE / 2} y={LIFTED_TOP_Y} width={LOAD_SIZE} height={LOAD_SIZE} fill="none" stroke="currentColor" strokeWidth={2} />
      <Label x={ROPE_X + LOAD_SIZE / 2 + 8} y={LIFTED_TOP_Y + 16} anchor="start">
        m
      </Label>
      <rect x={ROPE_X - LOAD_SIZE / 2} y={CRANE_GROUND_Y - LOAD_SIZE} width={LOAD_SIZE} height={LOAD_SIZE} fill="none" stroke="currentColor" strokeWidth={1.2} strokeDasharray="5 4" />
      <line x1={ROPE_X + LOAD_SIZE / 2} y1={liftedBottom} x2={CRANE_MEASURE_X} y2={liftedBottom} stroke="currentColor" strokeWidth={1} strokeDasharray="5 4" />
      <Measure from={[CRANE_MEASURE_X, CRANE_GROUND_Y]} to={[CRANE_MEASURE_X, liftedBottom]} label="h" side="right" />
    </Diagram>
  );
};

const craneLift: WorksheetTemplate = (random) => {
  const mass = pick(LOAD_MASSES_KG, random);
  const height = pick(LIFT_HEIGHTS_M, random);
  const power = pick(MOTOR_POWERS_W, random);
  const efficiency = pick(MOTOR_EFFICIENCIES_PERCENT, random);
  const { work, useful, time, supplied, waste } = liftFigures({ mass, height, power, efficiency });
  const stronger = liftFigures({ mass, height, power: 2 * power, efficiency });

  return {
    subject: 'A crane motor lifting a load',
    context: `A crane motor takes in electrical energy at a rate of $${power}\\,\\text{W}$ and is $${efficiency}\\%$ efficient. It lifts a load of mass $${mass}\\,\\text{kg}$ through a height of $h = ${height}\\,\\text{m}$ at a steady speed. Take $g = ${GRAVITY}\\,\\text{m s}^{-2}$.`,
    figure: <CraneFigure />,
    parts: [
      {
        question: 'Calculate the work the crane does on the load.',
        model: `$W = Fd = mgh = ${mass} \\times ${GRAVITY} \\times ${height} = ${texNumber(work, 3)}\\,\\text{J}$.`,
        lines: 3,
      },
      {
        question: 'Calculate the useful output power of the motor, and the time the lift takes.',
        model: `$P_{out} = ${power} \\times \\dfrac{${efficiency}}{100} = ${texNumber(useful, 3)}\\,\\text{W}$. $t = \\dfrac{W}{P_{out}} = \\dfrac{${texNumber(work, 3)}}{${texNumber(useful, 3)}} = ${texNumber(time, 3)}\\,\\text{s}$.`,
        lines: 5,
      },
      {
        question: 'The crane is fitted with a motor of twice the input power and the same efficiency. Explain fully how the time for the lift and the energy wasted as heat and sound compare.',
        model: `The work needed is the same, $${texNumber(work, 3)}\\,\\text{J}$, but the useful power is doubled, so the time is halved: $t = \\dfrac{W}{P} = ${texNumber(stronger.time, 3)}\\,\\text{s}$. The energy supplied is $P \\times t$, which is $${texNumber(supplied, 3)}\\,\\text{J}$ in both cases: double the power for half the time. The same fraction of it is useful, so the wasted energy is unchanged at $${texNumber(stronger.waste, 3)}\\,\\text{J}$, transformed to heat and sound.`,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Work done on the load $mgh = ${texNumber(work, 3)}\\,\\text{J}$.` },
      { level: 'A', text: `Useful power $${texNumber(useful, 3)}\\,\\text{W}$.` },
      { level: 'M', text: `Time $t = \\dfrac{W}{P} = ${texNumber(time, 3)}\\,\\text{s}$.` },
      { level: 'M', text: `With twice the power the time halves, to $${texNumber(stronger.time, 3)}\\,\\text{s}$, for the same work.` },
      { level: 'E', text: `Energy supplied ($P \\times t$) and useful energy are the same in both cases, so the waste, $${texNumber(waste, 3)}\\,\\text{J}$ as heat and sound, is unchanged.` },
    ],
  };
};

export const dockTopicTemplates = [circularMomentumTemplates[1], caughtBall, springLauncher, craneLift] as const;

export const dockTopicQuestions = dockTopicTemplates.map((template) => [template] as const);
