import { Arrow, Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { circularFigures } from '../sims/circularMaths';
import { solveCollision } from '../sims/collideMaths';

const CAR_MASSES_KG = [800, 1000, 1200, 1500] as const;
const BEND_RADII_M = [25, 40, 50, 80] as const;
const CAR_SPEEDS_MS = [10, 12, 15, 18] as const;
const TROLLEY_MASSES_KG = [0.5, 1, 1.5, 2] as const;
const TROLLEY_SPEEDS_MS = [2, 3, 4, 5] as const;

const CENTRE: readonly [number, number] = [310, 130];
const BEND_RADIUS_PX = 100;
const CAR_WIDTH = 26;
const CAR_HEIGHT = 16;

const BEND_DESCRIPTION = 'A view from above of a car travelling anticlockwise round a circular bend of radius r. The centre of the circle is marked and an arrow shows the velocity of the car, along the tangent.';

const BendFigure = () => {
  const [centreX, centreY] = CENTRE;
  const carX = centreX + BEND_RADIUS_PX;

  return (
    <Diagram width={620} height={260} label={BEND_DESCRIPTION}>
      <circle cx={centreX} cy={centreY} r={BEND_RADIUS_PX} fill="none" stroke="currentColor" strokeWidth={1.4} strokeDasharray="7 5" />
      <circle cx={centreX} cy={centreY} r={3} fill="currentColor" />
      <Measure from={CENTRE} to={[carX - CAR_HEIGHT / 2, centreY]} label="r" side="above" />
      <rect x={carX - CAR_HEIGHT / 2} y={centreY - CAR_WIDTH / 2} width={CAR_HEIGHT} height={CAR_WIDTH} fill="none" stroke="currentColor" strokeWidth={2} />
      <Arrow from={[carX, centreY - CAR_WIDTH / 2]} to={[carX, centreY - 75]} />
      <Label x={carX + 12} y={centreY - 60} anchor="start">
        v
      </Label>
    </Diagram>
  );
};

const carOnBend: WorksheetTemplate = (random) => {
  const mass = pick(CAR_MASSES_KG, random);
  const radius = pick(BEND_RADII_M, random);
  const speed = pick(CAR_SPEEDS_MS, random);
  const { acceleration, force } = circularFigures(mass, radius, speed);
  const faster = circularFigures(mass, radius, 2 * speed);

  return {
    subject: 'A car on a circular bend',
    context: `A car of mass $${mass}\\,\\text{kg}$ travels at a constant speed of $${speed}\\,\\text{m s}^{-1}$ round a flat circular bend of radius $r = ${radius}\\,\\text{m}$.`,
    figure: <BendFigure />,
    parts: [
      {
        question: 'Calculate the centripetal acceleration of the car.',
        model: `$a = \\dfrac{v^{2}}{r} = \\dfrac{${speed}^{2}}{${radius}} = ${texNumber(acceleration, 3)}\\,\\text{m s}^{-2}$, directed towards the centre of the circle.`,
        lines: 3,
      },
      {
        question: 'Calculate the net force on the car, and name the force that provides it.',
        model: `$F = ma = ${mass} \\times ${texNumber(acceleration, 3)} = ${texNumber(force, 3)}\\,\\text{N}$ towards the centre. On a flat road the only horizontal force is the **friction** between the tyres and the road, so friction provides this force.`,
        lines: 4,
      },
      {
        question: 'The car now goes round the same bend at twice the speed. Explain fully why it may skid.',
        model: `The force needed is $F = \\dfrac{mv^{2}}{r}$, which depends on $v^{2}$, so doubling the speed needs four times the force: $${texNumber(faster.force, 3)}\\,\\text{N}$. Friction can only supply up to a maximum value set by the tyres and the road. If the force needed is larger than that maximum, friction cannot keep the car on the circle, so the car continues in a straight line along its velocity (a tangent to the bend) and skids outwards.`,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Centripetal acceleration $${texNumber(acceleration, 3)}\\,\\text{m s}^{-2}$.` },
      { level: 'A', text: `Net force $F = ma = ${texNumber(force, 3)}\\,\\text{N}$ towards the centre.` },
      { level: 'M', text: 'Names friction between the tyres and the road as the force that provides it, directed towards the centre.' },
      { level: 'M', text: `Force needed is proportional to $v^{2}$, so it becomes four times larger, $${texNumber(faster.force, 3)}\\,\\text{N}$.` },
      { level: 'E', text: 'Friction has a maximum value; when the force needed is greater, the car cannot follow the circle and moves along the tangent, so it skids.' },
    ],
  };
};

const BOX_WIDTH = 90;
const BOX_HEIGHT = 44;
const BEFORE_Y = 50;
const AFTER_Y = 160;
const TROLLEY_A_X = 90;
const TROLLEY_B_X = 330;
const JOINED_X = 330;

const COLLISION_DESCRIPTION = 'Two trolleys on a track. Before the collision trolley A moves right towards trolley B, which is at rest. After the collision the two trolleys are stuck together and move right with speed v.';

const Trolley = ({ x, y, name, width = BOX_WIDTH }: { readonly x: number; readonly y: number; readonly name: string; readonly width?: number }) => (
  <>
    <rect x={x} y={y} width={width} height={BOX_HEIGHT} fill="none" stroke="currentColor" strokeWidth={2} />
    <Label x={x + width / 2} y={y + BOX_HEIGHT / 2 + 5}>
      {name}
    </Label>
  </>
);

const CollisionFigure = () => (
  <Diagram width={620} height={250} label={COLLISION_DESCRIPTION}>
    <Label x={20} y={BEFORE_Y + BOX_HEIGHT / 2 + 5} anchor="start">
      before
    </Label>
    <Trolley x={TROLLEY_A_X} y={BEFORE_Y} name="A" />
    <Trolley x={TROLLEY_B_X} y={BEFORE_Y} name="B" />
    <Arrow from={[TROLLEY_A_X + BOX_WIDTH / 2, BEFORE_Y - 12]} to={[TROLLEY_A_X + BOX_WIDTH / 2 + 70, BEFORE_Y - 12]} />
    <Label x={TROLLEY_A_X + BOX_WIDTH / 2 + 78} y={BEFORE_Y - 8} anchor="start">
      u
    </Label>
    <Label x={20} y={AFTER_Y + BOX_HEIGHT / 2 + 5} anchor="start">
      after
    </Label>
    <Trolley x={JOINED_X} y={AFTER_Y} name="A + B" width={2 * BOX_WIDTH} />
    <Arrow from={[JOINED_X + BOX_WIDTH, AFTER_Y - 12]} to={[JOINED_X + BOX_WIDTH + 70, AFTER_Y - 12]} />
    <Label x={JOINED_X + BOX_WIDTH + 78} y={AFTER_Y - 8} anchor="start">
      v
    </Label>
  </Diagram>
);

const stickingTrolleys: WorksheetTemplate = (random) => {
  const massA = pick(TROLLEY_MASSES_KG, random);
  const massB = pick(TROLLEY_MASSES_KG, random);
  const speed = pick(TROLLEY_SPEEDS_MS, random);
  const { fa: finalSpeed, pBefore, ekBefore, ekAfter } = solveCollision({ mA: massA, vA: speed, mB: massB, vB: 0 }, 'stick');
  const lost = ekBefore - ekAfter;

  return {
    subject: 'A collision between trolleys',
    context: `Trolley A of mass $${massA}\\,\\text{kg}$ moves at $u = ${speed}\\,\\text{m s}^{-1}$ along a level track and hits trolley B, of mass $${massB}\\,\\text{kg}$, which is at rest. The trolleys stick together and move off with speed $v$. Friction is negligible.`,
    figure: <CollisionFigure />,
    parts: [
      {
        question: 'Calculate the total momentum of the two trolleys before the collision.',
        model: `$p = m_{A}u + m_{B} \\times 0 = ${massA} \\times ${speed} = ${texNumber(pBefore, 3)}\\,\\text{kg m s}^{-1}$.`,
        lines: 3,
      },
      {
        question: 'Calculate the speed $v$ of the joined trolleys, and state the physics principle you used.',
        model: `No external horizontal force acts on the two trolleys, so **momentum is conserved**: $(m_{A} + m_{B})v = ${texNumber(pBefore, 3)}$, so $v = \\dfrac{${texNumber(pBefore, 3)}}{${massA + massB}} = ${texNumber(finalSpeed, 3)}\\,\\text{m s}^{-1}$.`,
        lines: 5,
      },
      {
        question: 'Show that the kinetic energy changes in the collision, and explain fully why this happens even though momentum is conserved.',
        model: `Before: $E_{k} = \\tfrac{1}{2}m_{A}u^{2} = ${texNumber(ekBefore, 3)}\\,\\text{J}$. After: $E_{k} = \\tfrac{1}{2}(m_{A} + m_{B})v^{2} = ${texNumber(ekAfter, 3)}\\,\\text{J}$. So $${texNumber(lost, 3)}\\,\\text{J}$ is lost. Momentum is conserved because the forces the trolleys exert on each other are equal and opposite and act for the same time. Kinetic energy is not conserved because the collision is inelastic: the work done deforming and joining the trolleys is transformed into heat and sound.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Momentum before $${texNumber(pBefore, 3)}\\,\\text{kg m s}^{-1}$.` },
      { level: 'A', text: `Speed after $v = ${texNumber(finalSpeed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'M', text: 'States that momentum is conserved because there is no external horizontal force.' },
      { level: 'M', text: `Kinetic energy before $${texNumber(ekBefore, 3)}\\,\\text{J}$ and after $${texNumber(ekAfter, 3)}\\,\\text{J}$, so energy is lost.` },
      { level: 'E', text: 'Internal forces are equal and opposite for the same time, so momentum is unchanged, but the collision is inelastic: kinetic energy becomes heat and sound and deformation.' },
    ],
  };
};

export const circularMomentumTemplates = [carOnBend, stickingTrolleys] as const;
