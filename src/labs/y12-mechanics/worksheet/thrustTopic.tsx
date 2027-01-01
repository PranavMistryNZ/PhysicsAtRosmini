import { Arrow, Diagram, Label } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { forcesOn, FRICTION, PUSH_SECONDS, runPhases } from '../sims/newtonMaths';
import { rampForces } from '../sims/rampMaths';
import { GRAVITY } from '../sims/signed';
import { forcesTemplates } from './forcesTemplates';

const BLOCK_MASSES_KG = [2, 3, 5] as const;
const SLOPE_ANGLES_DEG = [20, 25, 30] as const;
const SLOPE_FRICTIONS = [0.1, 0.2, 0.3] as const;
const CRATE_MASSES_KG = [30, 40, 50] as const;
const PUSH_FORCES_N = [130, 150, 170] as const;

const SLOPE_START: readonly [number, number] = [60, 220];
const SLOPE_PX = 300;
const BLOCK_ALONG_PX = 150;
const BLOCK_WIDTH = 50;
const BLOCK_HEIGHT = 36;
const BLOCK_LABEL_GAP = 56;

const SLOPE_DESCRIPTION = 'A block of mass m rests on a rough slope that rises to the right at an angle theta to the horizontal, drawn as a right-angled triangle.';

const SlopeFigure = ({ angleDegrees }: { readonly angleDegrees: number }) => {
  const angle = (angleDegrees * Math.PI) / 180;
  const [startX, startY] = SLOPE_START;
  const endX = startX + SLOPE_PX * Math.cos(angle);
  const topY = startY - SLOPE_PX * Math.sin(angle);
  const blockX = startX + BLOCK_ALONG_PX * Math.cos(angle);
  const blockY = startY - BLOCK_ALONG_PX * Math.sin(angle);

  return (
    <Diagram width={620} height={250} label={SLOPE_DESCRIPTION}>
      <polygon points={`${startX},${startY} ${endX},${startY} ${endX},${topY}`} fill="none" stroke="currentColor" strokeWidth={2.4} />
      <g transform={`translate(${blockX} ${blockY}) rotate(${-angleDegrees})`}>
        <rect x={-BLOCK_WIDTH / 2} y={-BLOCK_HEIGHT} width={BLOCK_WIDTH} height={BLOCK_HEIGHT} fill="none" stroke="currentColor" strokeWidth={2} />
      </g>
      <Label x={blockX - BLOCK_LABEL_GAP * Math.sin(angle)} y={blockY - BLOCK_LABEL_GAP * Math.cos(angle)}>
        m
      </Label>
      <Label x={startX + 80} y={startY - 6} anchor="start">
        θ
      </Label>
    </Diagram>
  );
};

const slopeBlock: WorksheetTemplate = (random) => {
  const mass = pick(BLOCK_MASSES_KG, random);
  const angle = pick(SLOPE_ANGLES_DEG, random);
  const friction = pick(SLOPE_FRICTIONS, random);
  const { weight, along, into, limit, net, acceleration } = rampForces(mass, angle, friction);
  const steeper = rampForces(mass, angle + 10, friction);

  return {
    subject: 'A block sliding down a slope',
    context: `A block of mass $${mass}\\,\\text{kg}$ slides down a rough slope at an angle $\\theta = ${angle}^{\\circ}$ to the horizontal. The coefficient of friction between the block and the slope is $\\mu = ${friction}$. Take $g = ${GRAVITY}\\,\\text{m s}^{-2}$.`,
    figure: <SlopeFigure angleDegrees={angle} />,
    parts: [
      {
        question: 'Calculate the weight of the block, and the components of the weight along the slope and into the slope.',
        model: `$W = mg = ${mass} \\times ${GRAVITY} = ${texNumber(weight, 3)}\\,\\text{N}$. Along the slope: $W\\sin\\theta = ${texNumber(weight, 3)} \\times \\sin ${angle}^{\\circ} = ${texNumber(along, 3)}\\,\\text{N}$. Into the slope: $W\\cos\\theta = ${texNumber(weight, 3)} \\times \\cos ${angle}^{\\circ} = ${texNumber(into, 3)}\\,\\text{N}$.`,
        lines: 5,
      },
      {
        question: 'Calculate the friction force on the block, the net force down the slope, and the acceleration of the block.',
        model: `The block does not move into the slope, so the normal force is $N = ${texNumber(into, 3)}\\,\\text{N}$ and $F_{f} = \\mu N = ${friction} \\times ${texNumber(into, 3)} = ${texNumber(limit, 3)}\\,\\text{N}$. $F_{net} = ${texNumber(along, 3)} - ${texNumber(limit, 3)} = ${texNumber(net, 3)}\\,\\text{N}$ down the slope, so $a = \\dfrac{F_{net}}{m} = \\dfrac{${texNumber(net, 3)}}{${mass}} = ${texNumber(acceleration, 3)}\\,\\text{m s}^{-2}$.`,
        lines: 6,
      },
      {
        question: `The slope is made steeper, to $${angle + 10}^{\\circ}$. Explain fully what happens to the friction force and to the acceleration of the block.`,
        model: `The component of the weight into the slope, $W\\cos\\theta$, gets smaller as $\\theta$ increases, so the normal force falls and so does the friction $\\mu N$, to $${texNumber(steeper.limit, 3)}\\,\\text{N}$. The component along the slope, $W\\sin\\theta$, gets larger, to $${texNumber(steeper.along, 3)}\\,\\text{N}$. The net force $W\\sin\\theta - \\mu N$ therefore increases to $${texNumber(steeper.net, 3)}\\,\\text{N}$, so with the same mass the acceleration increases to $${texNumber(steeper.acceleration, 3)}\\,\\text{m s}^{-2}$.`,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Weight $${texNumber(weight, 3)}\\,\\text{N}$ and component along the slope $${texNumber(along, 3)}\\,\\text{N}$.` },
      { level: 'A', text: `Friction $F_{f} = \\mu N = \\mu W\\cos\\theta = ${texNumber(limit, 3)}\\,\\text{N}$.` },
      { level: 'M', text: `Net force $${texNumber(net, 3)}\\,\\text{N}$ and acceleration $a = ${texNumber(acceleration, 3)}\\,\\text{m s}^{-2}$.` },
      { level: 'M', text: `On the steeper slope $W\\cos\\theta$ falls, so the friction falls to $${texNumber(steeper.limit, 3)}\\,\\text{N}$, while $W\\sin\\theta$ rises.` },
      { level: 'E', text: `The driving component rises and the friction falls, so the net force rises to $${texNumber(steeper.net, 3)}\\,\\text{N}$ and $a$ rises to $${texNumber(steeper.acceleration, 3)}\\,\\text{m s}^{-2}$.` },
    ],
  };
};

const FLOOR_Y = 180;
const CRATE_LEFT = 230;
const CRATE_WIDTH = 100;
const CRATE_HEIGHT = 60;
const PUSH_Y = 150;
const FRICTION_Y = 205;

const CRATE_DESCRIPTION = 'A crate of mass m on a level floor. A push force F acts on its left side towards the right, and a friction force f acts along the floor towards the left.';

const CrateFigure = () => (
  <Diagram width={620} height={240} label={CRATE_DESCRIPTION}>
    <line x1={60} y1={FLOOR_Y} x2={560} y2={FLOOR_Y} stroke="currentColor" strokeWidth={2.4} />
    <rect x={CRATE_LEFT} y={FLOOR_Y - CRATE_HEIGHT} width={CRATE_WIDTH} height={CRATE_HEIGHT} fill="none" stroke="currentColor" strokeWidth={2} />
    <Label x={CRATE_LEFT + CRATE_WIDTH / 2} y={FLOOR_Y - CRATE_HEIGHT - 8}>
      m
    </Label>
    <Arrow from={[110, PUSH_Y]} to={[CRATE_LEFT - 2, PUSH_Y]} />
    <Label x={170} y={PUSH_Y - 10}>
      push F
    </Label>
    <Arrow from={[CRATE_LEFT + CRATE_WIDTH, FRICTION_Y]} to={[CRATE_LEFT, FRICTION_Y]} />
    <Label x={CRATE_LEFT + CRATE_WIDTH / 2} y={FRICTION_Y + 20}>
      friction f
    </Label>
  </Diagram>
);

const pushedCrate: WorksheetTemplate = (random) => {
  const mass = pick(CRATE_MASSES_KG, random);
  const push = pick(PUSH_FORCES_N, random);
  const { friction, net } = forcesOn(mass, push, 'wood', 1);
  const { speedingUp, slowingDown, topSpeed, stopTime } = runPhases(mass, push, 'wood');
  const deceleration = -slowingDown;
  const slideTime = stopTime - PUSH_SECONDS;

  return {
    subject: 'A crate pushed along a floor',
    context: `A crate of mass $${mass}\\,\\text{kg}$ is at rest on a level wooden floor. The coefficient of friction between the crate and the floor is $\\mu = ${FRICTION.wood}$. A horizontal push of $F = ${push}\\,\\text{N}$ is applied for $${PUSH_SECONDS}\\,\\text{s}$ and then removed. Take $g = ${GRAVITY}\\,\\text{m s}^{-2}$.`,
    figure: <CrateFigure />,
    parts: [
      {
        question: 'Calculate the friction force on the crate while it slides, and the net force on it while it is pushed.',
        model: `The floor is level, so the normal force equals the weight: $N = mg = ${mass} \\times ${GRAVITY} = ${texNumber(mass * GRAVITY, 3)}\\,\\text{N}$. $f = \\mu N = ${FRICTION.wood} \\times ${texNumber(mass * GRAVITY, 3)} = ${texNumber(friction, 3)}\\,\\text{N}$. $F_{net} = F - f = ${push} - ${texNumber(friction, 3)} = ${texNumber(net, 3)}\\,\\text{N}$.`,
        lines: 5,
      },
      {
        question: 'Calculate the acceleration of the crate while it is pushed, and its speed when the push is removed.',
        model: `$a = \\dfrac{F_{net}}{m} = \\dfrac{${texNumber(net, 3)}}{${mass}} = ${texNumber(speedingUp, 3)}\\,\\text{m s}^{-2}$. Starting from rest, $v = at = ${texNumber(speedingUp, 3)} \\times ${PUSH_SECONDS} = ${texNumber(topSpeed, 3)}\\,\\text{m s}^{-1}$.`,
        lines: 4,
      },
      {
        question: 'Explain fully what happens to the motion of the crate after the push is removed, and calculate how long it takes to stop.',
        model: `Friction still acts, opposite to the motion, and now it is the only horizontal force, so the net force is backwards and the crate slows down. $a = \\dfrac{-f}{m} = \\dfrac{-${texNumber(friction, 3)}}{${mass}} = -${texNumber(deceleration, 3)}\\,\\text{m s}^{-2}$, which is $\\mu g$: the friction is proportional to the mass, so the deceleration does not depend on the mass. The speed falls steadily to zero in $t = \\dfrac{${texNumber(topSpeed, 3)}}{${texNumber(deceleration, 3)}} = ${texNumber(slideTime, 3)}\\,\\text{s}$, and the crate then stays at rest.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Friction $f = \\mu N = ${texNumber(friction, 3)}\\,\\text{N}$.` },
      { level: 'A', text: `Net force $F - f = ${texNumber(net, 3)}\\,\\text{N}$.` },
      { level: 'M', text: `Acceleration $\\dfrac{F_{net}}{m} = ${texNumber(speedingUp, 3)}\\,\\text{m s}^{-2}$.` },
      { level: 'M', text: `Speed at the end of the push $v = at = ${texNumber(topSpeed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'E', text: `Only friction acts, so the net force is backwards and the crate decelerates at $\\mu g = ${texNumber(deceleration, 3)}\\,\\text{m s}^{-2}$ (independent of mass), stopping after $${texNumber(slideTime, 3)}\\,\\text{s}$.` },
    ],
  };
};

export const thrustTopicTemplates = [...forcesTemplates, slopeBlock, pushedCrate] as const;

export const thrustTopicQuestions = thrustTopicTemplates.map((template) => [template] as const);
