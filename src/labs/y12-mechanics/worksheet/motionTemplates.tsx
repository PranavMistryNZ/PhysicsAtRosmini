import { Arrow, Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { launchOf, vyAt, xAt, yAt } from '../sims/projectileMaths';
import { GRAVITY } from '../sims/signed';
import { stopOf } from '../sims/stoppingMaths';

const CLIFF_HEIGHTS_M = [20, 30, 45] as const;
const KICK_SPEEDS_MS = [4, 6, 8, 10] as const;
const CAR_SPEEDS_KMH = [40, 50, 60, 70] as const;
const REACTION_TIMES_S = [0.6, 0.8, 1, 1.2] as const;
const ROADS = ['dry', 'wet'] as const;

const CLIFF_LEFT = 10;
const CLIFF_EDGE_X = 110;
const GROUND_Y = 220;
const CLIFF_PX = 140;
const RANGE_PX = 380;
const TRAJECTORY_STEPS = 40;

const CLIFF_DESCRIPTION = 'A ball leaves the top of a cliff of height H moving horizontally with speed u, and follows a curved path to the level ground a horizontal distance R from the base of the cliff. Not to scale.';

const CliffFigure = ({ speed, height }: { readonly speed: number; readonly height: number }) => {
  const launch = launchOf(0, speed, height);
  const top = GROUND_Y - CLIFF_PX;
  const path = Array.from({ length: TRAJECTORY_STEPS + 1 }, (_, step) => {
    const t = (launch.flight * step) / TRAJECTORY_STEPS;
    const x = CLIFF_EDGE_X + (xAt(launch, t) / launch.range) * RANGE_PX;
    const y = GROUND_Y - (yAt(launch, t) / height) * CLIFF_PX;

    return `${step === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join('');

  return (
    <Diagram width={620} height={270} label={CLIFF_DESCRIPTION}>
      <path d={`M${CLIFF_LEFT} ${GROUND_Y} L${CLIFF_LEFT} ${top} L${CLIFF_EDGE_X} ${top} L${CLIFF_EDGE_X} ${GROUND_Y} L600 ${GROUND_Y}`} fill="none" stroke="currentColor" strokeWidth={2.4} />
      <path d={path} fill="none" stroke="currentColor" strokeWidth={1.6} strokeDasharray="6 4" />
      <Arrow from={[CLIFF_EDGE_X, top - 20]} to={[CLIFF_EDGE_X + 60, top - 20]} />
      <Label x={CLIFF_EDGE_X + 66} y={top - 16} anchor="start">
        u
      </Label>
      <Measure from={[CLIFF_EDGE_X - 20, top]} to={[CLIFF_EDGE_X - 20, GROUND_Y]} label="H" side="left" />
      <Measure from={[CLIFF_EDGE_X, GROUND_Y + 28]} to={[CLIFF_EDGE_X + RANGE_PX, GROUND_Y + 28]} label="R" side="below" />
    </Diagram>
  );
};

const cliffKick: WorksheetTemplate = (random) => {
  const speed = pick(KICK_SPEEDS_MS, random);
  const height = pick(CLIFF_HEIGHTS_M, random);
  const launch = launchOf(0, speed, height);
  const { flight, range, landingSpeed } = launch;
  const verticalSpeed = Math.abs(vyAt(launch, flight));
  const faster = launchOf(0, 2 * speed, height);

  return {
    subject: 'Projectile motion off a cliff',
    context: `A ball is kicked horizontally with speed $u = ${speed}\\,\\text{m s}^{-1}$ from the top of a cliff of height $H = ${height}\\,\\text{m}$, and lands on level ground at a horizontal distance $R$ from the base of the cliff. Ignore air resistance. Take $g = ${GRAVITY}\\,\\text{m s}^{-2}$.`,
    figure: <CliffFigure speed={speed} height={height} />,
    parts: [
      {
        question: 'Calculate the time the ball takes to reach the ground.',
        model: `Vertically the ball starts with zero speed: $H = \\tfrac{1}{2}gt^{2}$, so $t = \\sqrt{\\dfrac{2H}{g}} = \\sqrt{\\dfrac{2 \\times ${height}}{${GRAVITY}}} = ${texNumber(flight, 3)}\\,\\text{s}$.`,
        lines: 4,
      },
      {
        question: 'Calculate the horizontal distance $R$, and the speed at which the ball hits the ground.',
        model: `$R = ut = ${speed} \\times ${texNumber(flight, 3)} = ${texNumber(range, 3)}\\,\\text{m}$. Vertical speed on landing: $v_y = gt = ${GRAVITY} \\times ${texNumber(flight, 3)} = ${texNumber(verticalSpeed, 3)}\\,\\text{m s}^{-1}$. The horizontal speed is still $${speed}\\,\\text{m s}^{-1}$, so $v = \\sqrt{${speed}^{2} + ${texNumber(verticalSpeed, 3)}^{2}} = ${texNumber(landingSpeed, 3)}\\,\\text{m s}^{-1}$.`,
        lines: 6,
      },
      {
        question: 'The ball is now kicked twice as fast from the same cliff. Explain fully how the time in the air, the distance $R$ and the landing speed change.',
        model: `The vertical motion does not depend on the horizontal speed: the ball still starts with zero vertical speed and falls $H$, so the time stays $${texNumber(flight, 3)}\\,\\text{s}$. The horizontal speed is constant, so $R = ut$ doubles to $${texNumber(faster.range, 3)}\\,\\text{m}$. The vertical speed on landing is unchanged at $${texNumber(verticalSpeed, 3)}\\,\\text{m s}^{-1}$, but the horizontal speed doubles, so the landing speed is $${texNumber(faster.landingSpeed, 3)}\\,\\text{m s}^{-1}$: it increases, but does not double.`,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Time of fall $t = ${texNumber(flight, 3)}\\,\\text{s}$ from $H = \\tfrac{1}{2}gt^{2}$.` },
      { level: 'A', text: `Distance $R = ut = ${texNumber(range, 3)}\\,\\text{m}$.` },
      { level: 'M', text: `Vertical speed on landing $v_y = gt = ${texNumber(verticalSpeed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'M', text: `Combines the perpendicular components: landing speed $${texNumber(landingSpeed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'E', text: `Time unchanged (vertical motion is independent), $R$ doubles, and the landing speed rises to $${texNumber(faster.landingSpeed, 3)}\\,\\text{m s}^{-1}$ without doubling because only the horizontal component doubles.` },
    ],
  };
};

const GRAPH_LEFT = 70;
const GRAPH_RIGHT = 560;
const GRAPH_TOP = 40;
const GRAPH_BOTTOM = 200;

const STOPPING_DESCRIPTION = 'A speed against time graph for a car. The speed stays constant during the reaction time of the driver, then falls in a straight line to zero while the car brakes.';

const StoppingGraph = ({ reaction, totalTime }: { readonly reaction: number; readonly totalTime: number }) => {
  const reactionX = GRAPH_LEFT + ((GRAPH_RIGHT - 40 - GRAPH_LEFT) * reaction) / totalTime;
  const stopX = GRAPH_RIGHT - 40;

  return (
    <Diagram width={620} height={250} label={STOPPING_DESCRIPTION}>
      <Arrow from={[GRAPH_LEFT, GRAPH_BOTTOM]} to={[GRAPH_LEFT, GRAPH_TOP - 15]} />
      <Arrow from={[GRAPH_LEFT, GRAPH_BOTTOM]} to={[GRAPH_RIGHT, GRAPH_BOTTOM]} />
      <polyline points={`${GRAPH_LEFT},${GRAPH_TOP} ${reactionX},${GRAPH_TOP} ${stopX},${GRAPH_BOTTOM}`} fill="none" stroke="currentColor" strokeWidth={2} />
      <line x1={reactionX} y1={GRAPH_TOP} x2={reactionX} y2={GRAPH_BOTTOM} stroke="currentColor" strokeWidth={1} strokeDasharray="5 4" />
      <Label x={GRAPH_LEFT - 8} y={GRAPH_TOP + 4} anchor="end">
        v
      </Label>
      <Label x={GRAPH_LEFT + 8} y={GRAPH_TOP - 22} anchor="start">
        speed
      </Label>
      <Label x={GRAPH_RIGHT} y={GRAPH_BOTTOM + 20} anchor="end">
        time
      </Label>
      <Label x={reactionX} y={GRAPH_BOTTOM + 20}>
        brakes applied
      </Label>
      <Label x={stopX} y={GRAPH_BOTTOM + 20}>
        stopped
      </Label>
    </Diagram>
  );
};

const carStopping: WorksheetTemplate = (random) => {
  const kmh = pick(CAR_SPEEDS_KMH, random);
  const reaction = pick(REACTION_TIMES_S, random);
  const road = pick(ROADS, random);
  const stop = stopOf(kmh, reaction, road, 0);
  const faster = stopOf(2 * kmh, reaction, road, 0);
  const { speed, deceleration, thinking, braking, stopping } = stop;

  return {
    subject: 'A car stopping',
    context: `A driver sees a hazard while driving at $${kmh}\\,\\text{km h}^{-1}$ on a ${road} road. The car keeps its speed for a reaction time of $${reaction}\\,\\text{s}$, then the brakes give a constant deceleration of $${deceleration}\\,\\text{m s}^{-2}$ until the car stops. The graph shows the speed of the car from the moment the driver sees the hazard.`,
    figure: <StoppingGraph reaction={reaction} totalTime={stop.totalTime} />,
    parts: [
      {
        question: 'Calculate the speed of the car in $\\text{m s}^{-1}$, and the distance it travels during the reaction time.',
        model: `$v = \\dfrac{${kmh}}{3.6} = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$. Constant speed: $d = vt = ${texNumber(speed, 3)} \\times ${reaction} = ${texNumber(thinking, 3)}\\,\\text{m}$.`,
        lines: 4,
      },
      {
        question: 'Calculate the distance the car travels while braking, and its total stopping distance.',
        model: `$v^{2} = u^{2} + 2as$ with final speed 0: $s = \\dfrac{v^{2}}{2a} = \\dfrac{${texNumber(speed, 3)}^{2}}{2 \\times ${deceleration}} = ${texNumber(braking, 3)}\\,\\text{m}$. Total: $${texNumber(thinking, 3)} + ${texNumber(braking, 3)} = ${texNumber(stopping, 3)}\\,\\text{m}$.`,
        lines: 5,
      },
      {
        question: 'Explain fully why doubling the speed of the car more than doubles its stopping distance.',
        model: `The reaction distance is $d = vt$ at a constant speed, so doubling $v$ doubles it to $${texNumber(faster.thinking, 3)}\\,\\text{m}$. The braking distance is $s = \\dfrac{v^{2}}{2a}$, so doubling $v$ makes it four times larger, $${texNumber(faster.braking, 3)}\\,\\text{m}$, because the car must lose twice the speed at the same deceleration and takes twice as long while travelling faster. The total is $${texNumber(faster.stopping, 3)}\\,\\text{m}$, which is more than double $${texNumber(stopping, 3)}\\,\\text{m}$.`,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Speed $${texNumber(speed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'A', text: `Reaction distance $vt = ${texNumber(thinking, 3)}\\,\\text{m}$.` },
      { level: 'M', text: `Braking distance $\\dfrac{v^{2}}{2a} = ${texNumber(braking, 3)}\\,\\text{m}$ (or the area under the sloping line).` },
      { level: 'M', text: `Total stopping distance $${texNumber(stopping, 3)}\\,\\text{m}$, the sum of both stages.` },
      { level: 'E', text: `Reaction distance doubles (proportional to $v$) but braking distance quadruples (proportional to $v^{2}$), so the total, $${texNumber(faster.stopping, 3)}\\,\\text{m}$, is more than double.` },
    ],
  };
};

export const motionTemplates = [cliffKick, carStopping] as const;
