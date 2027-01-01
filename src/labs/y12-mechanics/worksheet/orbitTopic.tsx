import { Arrow, Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { oneQuestionEach, pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { circularFigures, EARTH_GM, EARTH_RADIUS } from '../sims/circularMaths';
import { circularMomentumTemplates } from './circularMomentumTemplates';

const BALL_MASSES_KG = [0.2, 0.3, 0.5] as const;
const STRING_LENGTHS_M = [0.4, 0.6, 0.8] as const;
const BALL_SPEEDS_MS = [3, 4, 5] as const;
const BLOCK_MASSES_KG = [0.05, 0.1, 0.2] as const;
const TURNTABLE_RADII_M = [0.1, 0.15, 0.2] as const;
const TURNTABLE_PERIODS_S = [1, 1.25, 1.5] as const;
const ORBIT_ALTITUDES_KM = [400, 800, 1500, 2000] as const;
const SATELLITE_MASSES_KG = [500, 1000, 2000] as const;

const METRES_PER_KM = 1000;
const HIGHER_ORBIT_M = 1e6;

const CENTRE: readonly [number, number] = [310, 130];
const STRING_PX = 100;
const BALL_RADIUS_PX = 10;

const STRING_DESCRIPTION = 'A view from above of a ball on the end of a string of length r, moving in a horizontal circle. The centre of the circle is marked and an arrow shows the velocity of the ball, along the tangent.';

const StringFigure = () => {
  const [centreX, centreY] = CENTRE;
  const ballX = centreX + STRING_PX;

  return (
    <Diagram width={620} height={260} label={STRING_DESCRIPTION}>
      <circle cx={centreX} cy={centreY} r={STRING_PX} fill="none" stroke="currentColor" strokeWidth={1.4} strokeDasharray="7 5" />
      <circle cx={centreX} cy={centreY} r={3} fill="currentColor" />
      <Measure from={CENTRE} to={[ballX - BALL_RADIUS_PX, centreY]} label="r" side="above" />
      <circle cx={ballX} cy={centreY} r={BALL_RADIUS_PX} fill="none" stroke="currentColor" strokeWidth={2} />
      <Arrow from={[ballX, centreY - BALL_RADIUS_PX - 2]} to={[ballX, centreY - 75]} />
      <Label x={ballX + 12} y={centreY - 60} anchor="start">
        v
      </Label>
      <Label x={ballX + BALL_RADIUS_PX + 8} y={centreY + 5} anchor="start">
        ball
      </Label>
    </Diagram>
  );
};

const ballOnString: WorksheetTemplate = (random) => {
  const mass = pick(BALL_MASSES_KG, random);
  const radius = pick(STRING_LENGTHS_M, random);
  const speed = pick(BALL_SPEEDS_MS, random);
  const { acceleration, force, period } = circularFigures(mass, radius, speed);

  return {
    subject: 'A ball whirled on a string',
    context: `A ball of mass $${mass}\\,\\text{kg}$ is whirled at a constant speed of $${speed}\\,\\text{m s}^{-1}$ in a horizontal circle on the end of a string of length $r = ${radius}\\,\\text{m}$. Ignore the weight of the ball.`,
    figure: <StringFigure />,
    parts: [
      {
        question: 'Calculate the time the ball takes to go once round the circle, and its centripetal acceleration.',
        model: `$T = \\dfrac{2\\pi r}{v} = \\dfrac{2\\pi \\times ${radius}}{${speed}} = ${texNumber(period, 3)}\\,\\text{s}$. $a = \\dfrac{v^{2}}{r} = \\dfrac{${speed}^{2}}{${radius}} = ${texNumber(acceleration, 3)}\\,\\text{m s}^{-2}$.`,
        lines: 4,
      },
      {
        question: 'Calculate the tension in the string, and state which way the net force on the ball points.',
        model: `The tension provides the net force: $T_{string} = ma = ${mass} \\times ${texNumber(acceleration, 3)} = ${texNumber(force, 3)}\\,\\text{N}$, directed towards the centre of the circle. No force acts outwards on the ball.`,
        lines: 4,
      },
      {
        question: 'The string breaks at the instant shown in the diagram. Explain fully the path the ball follows afterwards.',
        model: `When the string breaks there is no longer a net force on the ball (the weight is ignored). By Newton's first law it keeps moving with the velocity it had at that instant: a constant speed of $${speed}\\,\\text{m s}^{-1}$ in a straight line along the tangent to the circle, at right angles to the string. Without the centripetal force the direction of the velocity cannot change, so the ball does not continue round the circle.`,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Period $T = \\dfrac{2\\pi r}{v} = ${texNumber(period, 3)}\\,\\text{s}$.` },
      { level: 'A', text: `Centripetal acceleration $\\dfrac{v^{2}}{r} = ${texNumber(acceleration, 3)}\\,\\text{m s}^{-2}$.` },
      { level: 'M', text: `Tension $ma = ${texNumber(force, 3)}\\,\\text{N}$.` },
      { level: 'M', text: 'The net force, provided by the tension, points towards the centre of the circle.' },
      { level: 'E', text: `With no net force the ball keeps its velocity (Newton's first law): a straight line along the tangent at $${speed}\\,\\text{m s}^{-1}$.` },
    ],
  };
};

const TABLE_RADIUS_PX = 110;
const BLOCK_SIZE_PX = 24;
const BLOCK_ORBIT_PX = 70;

const TURNTABLE_DESCRIPTION = 'A view from above of a turntable with a small block on it at a distance r from the centre. An arrow shows the velocity of the block, along the tangent.';

const TurntableFigure = () => {
  const [centreX, centreY] = CENTRE;
  const blockX = centreX + BLOCK_ORBIT_PX;

  return (
    <Diagram width={620} height={280} label={TURNTABLE_DESCRIPTION}>
      <circle cx={centreX} cy={centreY} r={TABLE_RADIUS_PX} fill="none" stroke="currentColor" strokeWidth={2} />
      <circle cx={centreX} cy={centreY} r={3} fill="currentColor" />
      <Measure from={CENTRE} to={[blockX - BLOCK_SIZE_PX / 2, centreY]} label="r" side="above" />
      <rect x={blockX - BLOCK_SIZE_PX / 2} y={centreY - BLOCK_SIZE_PX / 2} width={BLOCK_SIZE_PX} height={BLOCK_SIZE_PX} fill="none" stroke="currentColor" strokeWidth={2} />
      <Arrow from={[blockX, centreY - BLOCK_SIZE_PX / 2 - 2]} to={[blockX, centreY - 70]} />
      <Label x={blockX + 10} y={centreY - 55} anchor="start">
        v
      </Label>
      <Label x={blockX} y={centreY + 34}>
        block
      </Label>
      <Label x={centreX} y={centreY + TABLE_RADIUS_PX + 22}>
        turntable
      </Label>
    </Diagram>
  );
};

const turntableBlock: WorksheetTemplate = (random) => {
  const mass = pick(BLOCK_MASSES_KG, random);
  const radius = pick(TURNTABLE_RADII_M, random);
  const period = pick(TURNTABLE_PERIODS_S, random);
  const speed = (2 * Math.PI * radius) / period;
  const { acceleration, force } = circularFigures(mass, radius, speed);
  const wider = circularFigures(mass, 2 * radius, 2 * speed);

  return {
    subject: 'A block on a turntable',
    context: `A small block of mass $${mass}\\,\\text{kg}$ sits on a horizontal turntable at a distance $r = ${radius}\\,\\text{m}$ from the centre. The turntable turns at a steady rate, taking $${period}\\,\\text{s}$ for one full turn, and the block does not slide.`,
    figure: <TurntableFigure />,
    parts: [
      {
        question: 'Calculate the speed of the block, and the force needed to keep it moving in its circle.',
        model: `$v = \\dfrac{2\\pi r}{T} = \\dfrac{2\\pi \\times ${radius}}{${period}} = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$. $F = \\dfrac{mv^{2}}{r} = \\dfrac{${mass} \\times ${texNumber(speed, 3)}^{2}}{${radius}} = ${texNumber(force, 3)}\\,\\text{N}$.`,
        lines: 5,
      },
      {
        question: 'Name the force that provides this net force, and state its direction.',
        model: `The **friction** between the block and the turntable provides it. It acts towards the centre of the turntable, with a size of $${texNumber(force, 3)}\\,\\text{N}$ (centripetal acceleration $${texNumber(acceleration, 3)}\\,\\text{m s}^{-2}$).`,
        lines: 3,
      },
      {
        question: 'The block is moved to twice the distance from the centre, and the turntable still takes the same time for one turn. Explain fully what happens to the force needed, and why the block may now slide.',
        model: `In the same time the block goes round a circle of twice the circumference, so its speed doubles to $${texNumber(2 * speed, 3)}\\,\\text{m s}^{-1}$. The force $F = \\dfrac{mv^{2}}{r}$ becomes $\\dfrac{4}{2} = 2$ times larger: $${texNumber(wider.force, 3)}\\,\\text{N}$. Friction can only supply up to a maximum value that depends on the block and the surface, and it does not change with the position. If the force needed is larger than that maximum, the block cannot follow the circle and slides outwards.`,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Speed $v = \\dfrac{2\\pi r}{T} = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'A', text: `Force needed $\\dfrac{mv^{2}}{r} = ${texNumber(force, 3)}\\,\\text{N}$.` },
      { level: 'M', text: 'Names friction between the block and the turntable, directed towards the centre.' },
      { level: 'M', text: `At twice the radius the speed doubles, so the force needed is twice as large, $${texNumber(wider.force, 3)}\\,\\text{N}$.` },
      { level: 'E', text: 'Friction has a maximum value; when the force needed is larger than it, the block cannot follow the circle and slides outwards.' },
    ],
  };
};

const EARTH_CENTRE: readonly [number, number] = [230, 130];
const EARTH_PX = 40;
const ORBIT_PX = 110;
const SATELLITE_SIZE_PX = 16;

const SATELLITE_DESCRIPTION = 'A view from above of a satellite on a circular orbit of radius r about the centre of the Earth. An arrow shows the velocity of the satellite, along the tangent. Not to scale.';

const SatelliteFigure = () => {
  const [centreX, centreY] = EARTH_CENTRE;
  const satelliteX = centreX + ORBIT_PX;

  return (
    <Diagram width={620} height={260} label={SATELLITE_DESCRIPTION}>
      <circle cx={centreX} cy={centreY} r={EARTH_PX} fill="none" stroke="currentColor" strokeWidth={2} />
      <circle cx={centreX} cy={centreY} r={ORBIT_PX} fill="none" stroke="currentColor" strokeWidth={1.4} strokeDasharray="7 5" />
      <circle cx={centreX} cy={centreY} r={3} fill="currentColor" />
      <Label x={centreX} y={centreY + 24}>
        Earth
      </Label>
      <Measure from={EARTH_CENTRE} to={[satelliteX - SATELLITE_SIZE_PX / 2, centreY]} label="r" side="above" />
      <rect x={satelliteX - SATELLITE_SIZE_PX / 2} y={centreY - SATELLITE_SIZE_PX / 2} width={SATELLITE_SIZE_PX} height={SATELLITE_SIZE_PX} fill="none" stroke="currentColor" strokeWidth={2} />
      <Arrow from={[satelliteX, centreY - SATELLITE_SIZE_PX / 2 - 2]} to={[satelliteX, centreY - 60]} />
      <Label x={satelliteX + 10} y={centreY - 45} anchor="start">
        v
      </Label>
      <Label x={satelliteX + 16} y={centreY + 22} anchor="start">
        satellite
      </Label>
    </Diagram>
  );
};

const satelliteOrbit: WorksheetTemplate = (random) => {
  const altitude = pick(ORBIT_ALTITUDES_KM, random);
  const mass = pick(SATELLITE_MASSES_KG, random);
  const radius = EARTH_RADIUS + altitude * METRES_PER_KM;
  const field = EARTH_GM / (radius * radius);
  const speed = Math.sqrt(field * radius);
  const { force, period } = circularFigures(mass, radius, speed);
  const higherRadius = radius + HIGHER_ORBIT_M;
  const higherSpeed = Math.sqrt(EARTH_GM / higherRadius);
  const higherPeriod = circularFigures(mass, higherRadius, higherSpeed).period;

  return {
    subject: 'A satellite in a circular orbit',
    context: `A satellite of mass $${mass}\\,\\text{kg}$ orbits the Earth at a constant height of $${altitude}\\,\\text{km}$ above the surface. The radius of the Earth is $${texNumber(EARTH_RADIUS, 3)}\\,\\text{m}$. At this height the gravitational field strength is $g = ${texNumber(field, 3)}\\,\\text{N kg}^{-1}$, and gravity is the only force on the satellite.`,
    figure: <SatelliteFigure />,
    parts: [
      {
        question: 'Calculate the radius $r$ of the orbit, and the gravitational force on the satellite.',
        model: `$r = ${texNumber(EARTH_RADIUS, 3)} + ${altitude} \\times 1000 = ${texNumber(radius, 3)}\\,\\text{m}$, measured from the centre of the Earth. $F = mg = ${mass} \\times ${texNumber(field, 3)} = ${texNumber(force, 3)}\\,\\text{N}$.`,
        lines: 4,
      },
      {
        question: 'Calculate the speed of the satellite, and the time it takes to complete one orbit.',
        model: `Gravity provides the centripetal force: $g = \\dfrac{v^{2}}{r}$, so $v = \\sqrt{gr} = \\sqrt{${texNumber(field, 3)} \\times ${texNumber(radius, 3)}} = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$. $T = \\dfrac{2\\pi r}{v} = \\dfrac{2\\pi \\times ${texNumber(radius, 3)}}{${texNumber(speed, 3)}} = ${texNumber(period, 3)}\\,\\text{s}$.`,
        lines: 6,
      },
      {
        question: 'The satellite is moved to a circular orbit $1000\\,\\text{km}$ higher. Explain fully what happens to its speed and to the time for one orbit.',
        model: `The radius increases to $${texNumber(higherRadius, 3)}\\,\\text{m}$, where gravity is weaker. Less centripetal force is needed for a larger circle, so the satellite moves more slowly, at $v = \\sqrt{\\dfrac{GM}{r}} = ${texNumber(higherSpeed, 3)}\\,\\text{m s}^{-1}$. It is also slower and has a longer path, $2\\pi r$, so the time for one orbit increases to $${texNumber(higherPeriod, 3)}\\,\\text{s}$.`,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Orbit radius $r = ${texNumber(radius, 3)}\\,\\text{m}$, from the centre of the Earth.` },
      { level: 'A', text: `Gravitational force $mg = ${texNumber(force, 3)}\\,\\text{N}$.` },
      { level: 'M', text: `Gravity is the centripetal force, so $v = \\sqrt{gr} = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'M', text: `Period $T = \\dfrac{2\\pi r}{v} = ${texNumber(period, 3)}\\,\\text{s}$.` },
      { level: 'E', text: `A larger radius means weaker gravity and a lower speed, $${texNumber(higherSpeed, 3)}\\,\\text{m s}^{-1}$, on a longer path, so the period increases to $${texNumber(higherPeriod, 3)}\\,\\text{s}$.` },
    ],
  };
};

export const orbitTopicTemplates = [circularMomentumTemplates[0], ballOnString, turntableBlock, satelliteOrbit] as const;

export const orbitTopicQuestions = oneQuestionEach(orbitTopicTemplates);
