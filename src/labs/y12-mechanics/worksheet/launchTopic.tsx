import { Arrow, Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { launchOf, xAt, yAt, type Launch } from '../sims/projectileMaths';
import { GRAVITY } from '../sims/signed';
import { motionTemplates } from './motionTemplates';

const KICK_ANGLES_DEG = [30, 35, 40] as const;
const KICK_SPEEDS_MS = [15, 20, 25] as const;
const THROW_SPEEDS_MS = [10, 14, 18, 20] as const;

const GROUND_Y = 200;
const ORIGIN_X = 40;
const RANGE_PX = 480;
const ARROW_PX = 80;
const TRAJECTORY_STEPS = 40;

const KICK_DESCRIPTION = 'A ball is kicked from level ground at an angle theta above the horizontal with speed u, follows a curved path and lands a horizontal distance R from where it was kicked. Not to scale.';

const KickFigure = ({ launch }: { readonly launch: Launch }) => {
  const scale = RANGE_PX / launch.range;
  const path = Array.from({ length: TRAJECTORY_STEPS + 1 }, (_, step) => {
    const t = (launch.flight * step) / TRAJECTORY_STEPS;
    const x = ORIGIN_X + xAt(launch, t) * scale;
    const y = GROUND_Y - yAt(launch, t) * scale;

    return `${step === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join('');
  const tip: [number, number] = [ORIGIN_X + ARROW_PX * Math.cos(launch.angle), GROUND_Y - ARROW_PX * Math.sin(launch.angle)];

  return (
    <Diagram width={620} height={260} label={KICK_DESCRIPTION}>
      <line x1={10} y1={GROUND_Y} x2={590} y2={GROUND_Y} stroke="currentColor" strokeWidth={2.4} />
      <path d={path} fill="none" stroke="currentColor" strokeWidth={1.6} strokeDasharray="6 4" />
      <Arrow from={[ORIGIN_X, GROUND_Y]} to={tip} />
      <Label x={tip[0] + 8} y={tip[1] - 4} anchor="start">
        u
      </Label>
      <Label x={ORIGIN_X + 60} y={GROUND_Y - 6} anchor="start">
        θ
      </Label>
      <Measure from={[ORIGIN_X, GROUND_Y + 26]} to={[ORIGIN_X + RANGE_PX, GROUND_Y + 26]} label="R" side="below" />
    </Diagram>
  );
};

const angledKick: WorksheetTemplate = (random) => {
  const speed = pick(KICK_SPEEDS_MS, random);
  const angle = pick(KICK_ANGLES_DEG, random);
  const launch = launchOf(angle, speed, 0);
  const steeper = launchOf(90 - angle, speed, 0);
  const { vx, vy, flight, range, maxHeight } = launch;

  return {
    subject: 'A ball kicked at an angle',
    context: `A ball is kicked from level ground with speed $u = ${speed}\\,\\text{m s}^{-1}$ at an angle $\\theta = ${angle}^{\\circ}$ above the horizontal, and lands a horizontal distance $R$ away. Ignore air resistance. Take $g = ${GRAVITY}\\,\\text{m s}^{-2}$.`,
    figure: <KickFigure launch={launch} />,
    parts: [
      {
        question: 'Calculate the horizontal and vertical components of the initial velocity of the ball.',
        model: `$v_{x} = u\\cos\\theta = ${speed} \\times \\cos ${angle}^{\\circ} = ${texNumber(vx, 3)}\\,\\text{m s}^{-1}$ and $v_{y} = u\\sin\\theta = ${speed} \\times \\sin ${angle}^{\\circ} = ${texNumber(vy, 3)}\\,\\text{m s}^{-1}$.`,
        lines: 4,
      },
      {
        question: 'Calculate the time the ball is in the air, and the distance $R$.',
        model: `The ball lands at the height it started, so the vertical velocity reverses: $t = \\dfrac{2v_{y}}{g} = \\dfrac{2 \\times ${texNumber(vy, 3)}}{${GRAVITY}} = ${texNumber(flight, 3)}\\,\\text{s}$. The horizontal velocity is constant, so $R = v_{x}t = ${texNumber(vx, 3)} \\times ${texNumber(flight, 3)} = ${texNumber(range, 3)}\\,\\text{m}$.`,
        lines: 5,
      },
      {
        question: `The ball is now kicked at the same speed at $${90 - angle}^{\\circ}$ to the horizontal. Explain fully how the distance $R$, the greatest height and the time in the air compare with the first kick.`,
        model: `$R = \\dfrac{u^{2}\\sin 2\\theta}{g}$, and $\\sin 2\\theta$ is the same for $${angle}^{\\circ}$ and $${90 - angle}^{\\circ}$, so $R$ is unchanged at $${texNumber(steeper.range, 3)}\\,\\text{m}$. The vertical component is larger, $${texNumber(steeper.vy, 3)}\\,\\text{m s}^{-1}$, so the ball rises higher, $${texNumber(steeper.maxHeight, 3)}\\,\\text{m}$ instead of $${texNumber(maxHeight, 3)}\\,\\text{m}$, and stays in the air longer, $${texNumber(steeper.flight, 3)}\\,\\text{s}$ instead of $${texNumber(flight, 3)}\\,\\text{s}$. The horizontal component is smaller, but it acts for longer, so the distance is the same.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Components $v_{x} = ${texNumber(vx, 3)}\\,\\text{m s}^{-1}$ and $v_{y} = ${texNumber(vy, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'A', text: `Time in the air $t = ${texNumber(flight, 3)}\\,\\text{s}$ from $\\dfrac{2v_{y}}{g}$.` },
      { level: 'M', text: `Distance $R = v_{x}t = ${texNumber(range, 3)}\\,\\text{m}$.` },
      { level: 'M', text: `The steeper kick has a larger vertical component, so it rises to $${texNumber(steeper.maxHeight, 3)}\\,\\text{m}$ and stays up for $${texNumber(steeper.flight, 3)}\\,\\text{s}$.` },
      { level: 'E', text: `The larger time in the air is matched by the smaller horizontal velocity, so $R$ stays $${texNumber(steeper.range, 3)}\\,\\text{m}$ (equal for $\\theta$ and $90^{\\circ} - \\theta$).` },
    ],
  };
};

const BALL_X = 310;
const BALL_RADIUS = 10;
const TOP_Y = 60;
const BALL_START_Y = GROUND_Y + 18;
const HEIGHT_X = 400;

const THROW_DESCRIPTION = 'A ball is thrown straight up from the ground with speed u. A dashed circle marks the highest point, and the height h of that point above the ground is marked. Not to scale.';

const ThrowFigure = () => (
  <Diagram width={620} height={260} label={THROW_DESCRIPTION}>
    <line x1={150} y1={BALL_START_Y + BALL_RADIUS} x2={470} y2={BALL_START_Y + BALL_RADIUS} stroke="currentColor" strokeWidth={2.4} />
    <circle cx={BALL_X} cy={BALL_START_Y} r={BALL_RADIUS} fill="none" stroke="currentColor" strokeWidth={2} />
    <Arrow from={[BALL_X, BALL_START_Y - 16]} to={[BALL_X, 150]} />
    <Label x={BALL_X + 10} y={175} anchor="start">
      u
    </Label>
    <circle cx={BALL_X} cy={TOP_Y} r={BALL_RADIUS} fill="none" stroke="currentColor" strokeWidth={1.4} strokeDasharray="4 3" />
    <line x1={BALL_X + BALL_RADIUS} y1={TOP_Y} x2={HEIGHT_X} y2={TOP_Y} stroke="currentColor" strokeWidth={1} strokeDasharray="5 4" />
    <Label x={BALL_X + 20} y={TOP_Y - 8} anchor="start">
      highest point
    </Label>
    <Measure from={[HEIGHT_X, BALL_START_Y + BALL_RADIUS]} to={[HEIGHT_X, TOP_Y]} label="h" side="right" />
  </Diagram>
);

const verticalThrow: WorksheetTemplate = (random) => {
  const speed = pick(THROW_SPEEDS_MS, random);
  const launch = launchOf(90, speed, 0);
  const faster = launchOf(90, 2 * speed, 0);
  const { apexTime, maxHeight, flight, landingSpeed } = launch;

  return {
    subject: 'A ball thrown straight up',
    context: `A ball is thrown vertically upwards from the ground with an initial speed of $u = ${speed}\\,\\text{m s}^{-1}$. Ignore air resistance. Take $g = ${GRAVITY}\\,\\text{m s}^{-2}$.`,
    figure: <ThrowFigure />,
    parts: [
      {
        question: 'Calculate the time the ball takes to reach its highest point, and the height $h$ of that point.',
        model: `At the top the velocity is zero: $t = \\dfrac{v - u}{a} = \\dfrac{0 - ${speed}}{-${GRAVITY}} = ${texNumber(apexTime, 3)}\\,\\text{s}$. $h = \\dfrac{u^{2}}{2g} = \\dfrac{${speed}^{2}}{2 \\times ${GRAVITY}} = ${texNumber(maxHeight, 3)}\\,\\text{m}$.`,
        lines: 5,
      },
      {
        question: 'Calculate the total time the ball is in the air, and the speed with which it returns to the ground.',
        model: `The fall takes as long as the rise, so the total time is $2 \\times ${texNumber(apexTime, 3)} = ${texNumber(flight, 3)}\\,\\text{s}$. The ball falls $${texNumber(maxHeight, 3)}\\,\\text{m}$ from rest: $v = gt = ${GRAVITY} \\times ${texNumber(apexTime, 3)} = ${texNumber(landingSpeed, 3)}\\,\\text{m s}^{-1}$, the same as the throwing speed.`,
        lines: 5,
      },
      {
        question: 'A second ball is thrown up at twice the speed. Explain fully how the time it is in the air and the greatest height it reaches compare with the first ball.',
        model: `The time to stop rising is $t = \\dfrac{u}{g}$, which is proportional to $u$, so the time in the air doubles to $${texNumber(faster.flight, 3)}\\,\\text{s}$. The height is $h = \\dfrac{u^{2}}{2g}$, which is proportional to $u^{2}$, so it becomes four times as large: $${texNumber(faster.maxHeight, 3)}\\,\\text{m}$ instead of $${texNumber(maxHeight, 3)}\\,\\text{m}$. The ball goes twice as fast at the start and slows at the same rate, so it rises for twice as long at a greater average speed.`,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Time to the top $t = ${texNumber(apexTime, 3)}\\,\\text{s}$ (final velocity zero).` },
      { level: 'A', text: `Greatest height $h = ${texNumber(maxHeight, 3)}\\,\\text{m}$.` },
      { level: 'M', text: `Total time $${texNumber(flight, 3)}\\,\\text{s}$, because the fall takes as long as the rise.` },
      { level: 'M', text: `Returns at $${texNumber(landingSpeed, 3)}\\,\\text{m s}^{-1}$, the same speed as it left (in the opposite direction).` },
      { level: 'E', text: `Time doubles (proportional to $u$) to $${texNumber(faster.flight, 3)}\\,\\text{s}$ but height quadruples (proportional to $u^{2}$) to $${texNumber(faster.maxHeight, 3)}\\,\\text{m}$.` },
    ],
  };
};

export const launchTopicTemplates = [...motionTemplates, angledKick, verticalThrow] as const;

export const launchTopicQuestions = launchTopicTemplates.map((template) => [template] as const);
