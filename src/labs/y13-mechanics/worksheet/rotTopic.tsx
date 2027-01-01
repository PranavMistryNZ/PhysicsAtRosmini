import { Arrow, Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { G0 } from '../sims/mechCommon';
import { RAMP_ANGLE, SHAPES, bottomSpeed, type Shape } from '../sims/roll';
import { rotationalTemplates } from './rotationalTemplates';
import { oneQuestionEach } from './topicQuestions';

const ROLLING_SHAPES = [SHAPES[0], SHAPES[1], SHAPES[2], SHAPES[3]] as const;
const ROLLING_MASSES_KG = [0.5, 1, 2] as const;
const RAMP_HEIGHTS_M = [0.5, 0.8, 1, 1.5] as const;

const RAMP_BOTTOM = { x: 560, y: 280 } as const;
const RAMP_SLOPE_PX = 450;
const ROLLER_RADIUS_PX = 22;
const ROLLER_START_PX = 80;

const RampFigure = () => {
  const [sin, cos] = [Math.sin(RAMP_ANGLE), Math.cos(RAMP_ANGLE)];
  const top = { x: RAMP_BOTTOM.x - RAMP_SLOPE_PX * cos, y: RAMP_BOTTOM.y - RAMP_SLOPE_PX * sin };
  const roller = { x: top.x + ROLLER_START_PX * cos + ROLLER_RADIUS_PX * sin, y: top.y + ROLLER_START_PX * sin - ROLLER_RADIUS_PX * cos };

  return (
    <Diagram width={640} height={330} label="A round object rolling down a ramp that slopes down to the right at angle theta. The vertical height h of the top of the ramp above the bottom is marked on the left.">
      <path d={`M ${top.x} ${top.y} L ${RAMP_BOTTOM.x} ${RAMP_BOTTOM.y} L ${top.x} ${RAMP_BOTTOM.y} Z`} fill="none" stroke="currentColor" strokeWidth={2} />
      <circle cx={roller.x} cy={roller.y} r={ROLLER_RADIUS_PX} fill="none" stroke="currentColor" strokeWidth={1.8} />
      <circle cx={roller.x} cy={roller.y} r={3} fill="currentColor" />
      <Measure from={[top.x - 20, top.y]} to={[top.x - 20, RAMP_BOTTOM.y]} label="h" side="left" />
      <Label x={RAMP_BOTTOM.x - 70} y={RAMP_BOTTOM.y - 4} anchor="start">
        θ
      </Label>
      <Label x={(top.x + RAMP_BOTTOM.x) / 2} y={RAMP_BOTTOM.y + 28}>
        rolls without slipping
      </Label>
    </Diagram>
  );
};

const rollingDownRamp: WorksheetTemplate = (random) => {
  const shape = pick<Shape>(ROLLING_SHAPES, random);
  const mass = pick(ROLLING_MASSES_KG, random);
  const height = pick(RAMP_HEIGHTS_M, random);
  const speed = bottomSpeed(shape, height);
  const slidingSpeed = Math.sqrt(2 * G0 * height);
  const energy = mass * G0 * height;
  const translational = 0.5 * mass * speed ** 2;
  const rotational = energy - translational;
  const degrees = Math.round((RAMP_ANGLE * 180) / Math.PI);

  return {
    subject: 'Rotational motion',
    context: `A ${shape.name.toLowerCase()} of mass $${texNumber(mass)}\\,\\text{kg}$ is released from rest at the top of a ramp that slopes at $${degrees}^{\\circ}$. The top of the ramp is $${texNumber(height)}\\,\\text{m}$ above the bottom. It rolls down without slipping. Its rotational inertia is $I = ${shape.kTex}mr^{2}$. Take $g = ${G0}\\,\\text{m s}^{-2}$.`,
    figure: <RampFigure />,
    parts: [
      {
        question: 'Calculate the speed of the object at the bottom of the ramp.',
        model: `Rolling without slipping means $\\omega = v/r$, so $\\tfrac{1}{2}I\\omega^{2} = \\tfrac{1}{2} \\times ${shape.kTex}mr^{2} \\times \\dfrac{v^{2}}{r^{2}} = \\tfrac{1}{2} \\times ${shape.kTex}mv^{2}$. Energy: $mgh = \\tfrac{1}{2}mv^{2}(1 + ${shape.kTex})$, so $v = \\sqrt{\\dfrac{2gh}{1 + ${shape.kTex}}} = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$`,
        lines: 5,
      },
      {
        question: 'Calculate the translational and the rotational kinetic energy of the object at the bottom.',
        model: `$E_{\\text{trans}} = \\tfrac{1}{2}mv^{2} = \\tfrac{1}{2} \\times ${texNumber(mass)} \\times ${texNumber(speed, 3)}^{2} = ${texNumber(translational, 3)}\\,\\text{J}$. The total is $mgh = ${texNumber(energy, 3)}\\,\\text{J}$, so $E_{\\text{rot}} = ${texNumber(energy, 3)} - ${texNumber(translational, 3)} = ${texNumber(rotational, 3)}\\,\\text{J}$`,
        lines: 5,
      },
      {
        question: 'A frictionless block of the same mass slides down the same ramp. Calculate its speed at the bottom, and explain why the rolling object is slower.',
        model: `For the block all the energy is translational: $v = \\sqrt{2gh} = ${texNumber(slidingSpeed, 3)}\\,\\text{m s}^{-1}$. The rolling object starts with the **same** gravitational potential energy $mgh$, but a share of it becomes **rotational kinetic energy**, $${texNumber(rotational, 3)}\\,\\text{J}$. Less energy is left as translational kinetic energy, so its **speed is lower**, $${texNumber(speed, 3)}\\,\\text{m s}^{-1}$. Friction at the contact point makes the object turn but does **no work** while there is no slipping, so no energy is lost. A larger share of mass at the rim means a larger $I$ and a **larger share** of the energy goes into rotation.`,
        lines: 9,
      },
    ],
    points: [
      { level: 'A', text: `Speed at the bottom $v = \\sqrt{2gh/(1 + k)} = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'A', text: `Translational $${texNumber(translational, 3)}\\,\\text{J}$ and rotational $${texNumber(rotational, 3)}\\,\\text{J}$ kinetic energy.` },
      { level: 'M', text: `Block speed $\\sqrt{2gh} = ${texNumber(slidingSpeed, 3)}\\,\\text{m s}^{-1}$, greater than the rolling speed.` },
      { level: 'M', text: 'Energy is conserved, and part of $mgh$ goes to rotational kinetic energy.' },
      { level: 'E', text: 'Complete link: the same $mgh$ is shared between translation and rotation, so less is translational and the speed is lower; a larger $I$ gives a larger rotational share.' },
    ],
  };
};

const DISC_MASSES_KG = [4, 6, 8, 10] as const;
const DISC_RADII_M = [0.15, 0.2, 0.25] as const;
const START_TURNS_PER_MINUTE = [600, 900, 1200] as const;
const BRAKE_FORCES_N = [10, 15, 20] as const;

const SECONDS_PER_MINUTE = 60;
const DISC = { x: 220, y: 150 } as const;
const DISC_RADIUS_PX = 90;
const PAD_WIDTH_PX = 26;
const PAD_HALF_HEIGHT_PX = 25;
const FRICTION_X_PX = 352;

const BrakeFigure = () => (
  <Diagram width={640} height={260} label="A solid disc turning clockwise on a fixed axle. A brake pad presses on the rim on the right side and a friction force F acts upwards along the rim, opposing the motion. The radius R of the disc is marked.">
    <circle cx={DISC.x} cy={DISC.y} r={DISC_RADIUS_PX} fill="none" stroke="currentColor" strokeWidth={2} />
    <circle cx={DISC.x} cy={DISC.y} r={3} fill="currentColor" />
    <path d={`M ${DISC.x - 40} ${DISC.y - 40} A 40 40 0 0 1 ${DISC.x + 40} ${DISC.y - 40}`} fill="none" stroke="currentColor" strokeWidth={1.4} />
    <Arrow from={[DISC.x + 40, DISC.y - 52]} to={[DISC.x + 40, DISC.y - 38]} />
    <Measure from={[DISC.x, DISC.y]} to={[DISC.x - DISC_RADIUS_PX, DISC.y]} label="R" side="above" />
    <rect x={DISC.x + DISC_RADIUS_PX} y={DISC.y - PAD_HALF_HEIGHT_PX} width={PAD_WIDTH_PX} height={2 * PAD_HALF_HEIGHT_PX} fill="none" stroke="currentColor" strokeWidth={1.8} />
    <Arrow from={[FRICTION_X_PX, DISC.y + 35]} to={[FRICTION_X_PX, DISC.y - 35]} />
    <Label x={FRICTION_X_PX + 10} y={DISC.y + 4} anchor="start">
      F
    </Label>
    <Label x={DISC.x + DISC_RADIUS_PX + 10} y={DISC.y + 70} anchor="start">
      brake pad
    </Label>
  </Diagram>
);

const brakedDisc: WorksheetTemplate = (random) => {
  const mass = pick(DISC_MASSES_KG, random);
  const radius = pick(DISC_RADII_M, random);
  const turnsPerMinute = pick(START_TURNS_PER_MINUTE, random);
  const force = pick(BRAKE_FORCES_N, random);
  const omega = (turnsPerMinute * 2 * Math.PI) / SECONDS_PER_MINUTE;
  const inertia = 0.5 * mass * radius ** 2;
  const torque = force * radius;
  const alpha = torque / inertia;
  const stopTime = omega / alpha;
  const angle = omega ** 2 / (2 * alpha);
  const turns = angle / (2 * Math.PI);
  const energy = 0.5 * inertia * omega ** 2;
  const ringStopTime = (mass * radius ** 2 * omega) / torque;

  return {
    subject: 'Rotational motion',
    context: `A uniform solid disc of mass $${mass}\\,\\text{kg}$ and radius $${texNumber(radius)}\\,\\text{m}$ turns at $${turnsPerMinute}$ revolutions per minute on a fixed axle. A brake pad presses on the rim and gives a constant friction force of $${force}\\,\\text{N}$ along the rim, as shown. A solid disc has $I = \\tfrac{1}{2}mr^{2}$.`,
    figure: <BrakeFigure />,
    parts: [
      {
        question: 'Calculate the rotational inertia of the disc and the torque of the brake.',
        model: `$I = \\tfrac{1}{2}mr^{2} = \\tfrac{1}{2} \\times ${mass} \\times ${texNumber(radius)}^{2} = ${texNumber(inertia, 3)}\\,\\text{kg m}^{2}$ and $\\tau = Fr = ${force} \\times ${texNumber(radius)} = ${texNumber(torque, 3)}\\,\\text{N m}$`,
        lines: 4,
      },
      {
        question: 'Calculate the time the disc takes to stop, and the number of revolutions it makes while stopping.',
        model: `$\\omega = \\dfrac{${turnsPerMinute} \\times 2\\pi}{60} = ${texNumber(omega, 3)}\\,\\text{rad s}^{-1}$ and $\\alpha = \\dfrac{\\tau}{I} = ${texNumber(alpha, 3)}\\,\\text{rad s}^{-2}$. $t = \\dfrac{\\omega}{\\alpha} = ${texNumber(stopTime, 3)}\\,\\text{s}$. The angle turned is $\\theta = \\dfrac{\\omega^{2}}{2\\alpha} = ${texNumber(angle, 3)}\\,\\text{rad}$, which is $${texNumber(turns, 3)}$ revolutions.`,
        lines: 6,
      },
      {
        question: 'Show that the work done by the brake equals the kinetic energy the disc loses, and explain why a ring of the same mass and radius would take longer to stop with the same brake force.',
        model: `$E_k = \\tfrac{1}{2}I\\omega^{2} = ${texNumber(energy, 3)}\\,\\text{J}$ and the work done by the brake is $\\tau\\theta = ${texNumber(torque, 3)} \\times ${texNumber(angle, 3)} = ${texNumber(torque * angle, 3)}\\,\\text{J}$, so the two are **equal**: the kinetic energy becomes **thermal energy** in the pad and rim. A ring has its mass at the rim, so its rotational inertia $mr^{2}$ is **twice as large**. The torque is the same, and $\\alpha = \\tau / I$, so the angular deceleration is **half as big** and the stopping time is **doubled** to $${texNumber(ringStopTime, 3)}\\,\\text{s}$.`,
        lines: 9,
      },
    ],
    points: [
      { level: 'A', text: `Rotational inertia $I = ${texNumber(inertia, 3)}\\,\\text{kg m}^{2}$ and torque $\\tau = ${texNumber(torque, 3)}\\,\\text{N m}$.` },
      { level: 'A', text: `Stopping time $t = ${texNumber(stopTime, 3)}\\,\\text{s}$ from $\\alpha = \\tau / I$.` },
      { level: 'M', text: `The disc turns $${texNumber(turns, 3)}$ revolutions while stopping.` },
      { level: 'M', text: `Work $\\tau\\theta = ${texNumber(torque * angle, 3)}\\,\\text{J}$ equals the kinetic energy lost $\\tfrac{1}{2}I\\omega^{2}$.` },
      { level: 'E', text: `Complete link: the ring has twice the rotational inertia, so for the same torque $\\alpha$ is halved and the stopping time doubles to $${texNumber(ringStopTime, 3)}\\,\\text{s}$.` },
    ],
  };
};

export const rotTopicTemplates = [...rotationalTemplates, rollingDownRamp, brakedDisc] as const;

export const rotTopicQuestions = oneQuestionEach(rotTopicTemplates);
