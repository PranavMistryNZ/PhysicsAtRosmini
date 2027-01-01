import { Arrow, Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { centreOf, type GridPoint } from '../sims/centreOfMass';
import { G0 } from '../sims/mechCommon';
import { oneQuestionEach } from './topicQuestions';

const TRACK_LEFT_PX = 40;
const TRACK_RIGHT_PX = 600;
const TROLLEY_SIZE_PX = 70;
const TROLLEY_HEIGHT_PX = 40;
const ROW_TITLE_X_PX = 40;

const TROLLEY_MASSES_KG = [1, 1.5, 2, 2.5] as const;
const TROLLEY_SPEEDS_M_PER_S = [2, 3, 4, 5] as const;
const STUCK_MASSES_KG = [0.5, 1, 1.5, 2] as const;

const BEFORE_TRACK_Y = 100;
const AFTER_TRACK_Y = 230;

const Track = ({ y, title }: { readonly y: number; readonly title: string }) => (
  <>
    <line x1={TRACK_LEFT_PX} y1={y} x2={TRACK_RIGHT_PX} y2={y} stroke="currentColor" strokeWidth={1} />
    <Label x={ROW_TITLE_X_PX} y={y - 62} anchor="start">
      {title}
    </Label>
  </>
);

const Trolley = ({ x, y, label }: { readonly x: number; readonly y: number; readonly label: string }) => (
  <>
    <rect x={x} y={y - TROLLEY_HEIGHT_PX} width={TROLLEY_SIZE_PX} height={TROLLEY_HEIGHT_PX} fill="none" stroke="currentColor" strokeWidth={1.8} />
    <Label x={x + TROLLEY_SIZE_PX / 2} y={y - TROLLEY_HEIGHT_PX - 8}>
      {label}
    </Label>
  </>
);

const StickFigure = () => (
  <Diagram width={640} height={270} label="Two trolleys on a level track. Before the collision the first trolley of mass m1 moves right at speed u towards a second trolley of mass m2 that is at rest. After the collision the trolleys are joined and move right together at speed v.">
    <Track y={BEFORE_TRACK_Y} title="before" />
    <Trolley x={120} y={BEFORE_TRACK_Y} label="m₁" />
    <Arrow from={[200, BEFORE_TRACK_Y - 20]} to={[260, BEFORE_TRACK_Y - 20]} />
    <Label x={230} y={BEFORE_TRACK_Y - 28}>
      u
    </Label>
    <Trolley x={340} y={BEFORE_TRACK_Y} label="m₂" />
    <Label x={375} y={BEFORE_TRACK_Y + 22}>
      at rest
    </Label>
    <Track y={AFTER_TRACK_Y} title="after" />
    <Trolley x={250} y={AFTER_TRACK_Y} label="m₁" />
    <Trolley x={250 + TROLLEY_SIZE_PX} y={AFTER_TRACK_Y} label="m₂" />
    <Arrow from={[400, AFTER_TRACK_Y - 20]} to={[460, AFTER_TRACK_Y - 20]} />
    <Label x={430} y={AFTER_TRACK_Y - 28}>
      v
    </Label>
  </Diagram>
);

const trolleysStick: WorksheetTemplate = (random) => {
  const movingMass = pick(TROLLEY_MASSES_KG, random);
  const restingMass = pick(STUCK_MASSES_KG, random);
  const speed = pick(TROLLEY_SPEEDS_M_PER_S, random);
  const totalMass = movingMass + restingMass;
  const momentum = movingMass * speed;
  const finalSpeed = momentum / totalMass;
  const energyBefore = 0.5 * movingMass * speed ** 2;
  const energyAfter = 0.5 * totalMass * finalSpeed ** 2;
  const energyLost = energyBefore - energyAfter;

  return {
    subject: 'Translational motion',
    context: `A trolley of mass $${texNumber(movingMass)}\\,\\text{kg}$ moves along a level track at $${speed}\\,\\text{m s}^{-1}$ and hits a stationary trolley of mass $${texNumber(restingMass)}\\,\\text{kg}$. The trolleys have Velcro on their ends, so they stick together. Friction is negligible.`,
    figure: <StickFigure />,
    parts: [
      {
        question: 'Calculate the speed of the joined trolleys after the collision.',
        model: `Momentum is conserved: $m_1 u = (m_1 + m_2)v$, so $v = \\dfrac{${texNumber(movingMass)} \\times ${speed}}{${texNumber(totalMass)}} = ${texNumber(finalSpeed, 3)}\\,\\text{m s}^{-1}$`,
        lines: 4,
      },
      {
        question: 'Calculate the kinetic energy lost in the collision.',
        model: `Before: $E_k = \\tfrac{1}{2}m_1u^{2} = ${texNumber(energyBefore, 3)}\\,\\text{J}$. After: $E_k = \\tfrac{1}{2}(m_1 + m_2)v^{2} = ${texNumber(energyAfter, 3)}\\,\\text{J}$. Energy lost $= ${texNumber(energyLost, 3)}\\,\\text{J}$`,
        lines: 5,
      },
      {
        question: 'Explain why the momentum of the two trolleys is conserved in this collision but their kinetic energy is not.',
        model: `During the collision each trolley pushes on the other with a force of the **same size** and **opposite direction** for the **same time**, so the two **impulses** are equal and opposite. The change in momentum of one trolley is cancelled by the change of the other, and no external horizontal force acts, so the **total momentum** stays $${texNumber(momentum, 3)}\\,\\text{kg m s}^{-1}$. Kinetic energy is not conserved because the collision is **inelastic**: $${texNumber(energyLost, 3)}\\,\\text{J}$ is changed to **sound and thermal energy** and to deformation of the Velcro as the trolleys stick.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Final speed $v = m_1u/(m_1 + m_2) = ${texNumber(finalSpeed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'A', text: `Kinetic energy falls from $${texNumber(energyBefore, 3)}\\,\\text{J}$ to $${texNumber(energyAfter, 3)}\\,\\text{J}$, a loss of $${texNumber(energyLost, 3)}\\,\\text{J}$.` },
      { level: 'M', text: `Total momentum before and after is $${texNumber(momentum, 3)}\\,\\text{kg m s}^{-1}$, with no external horizontal force.` },
      { level: 'M', text: 'The lost kinetic energy becomes sound and thermal energy, so the collision is inelastic.' },
      { level: 'E', text: 'Complete link: equal and opposite forces for the same time give equal and opposite impulses, so momentum is conserved; the trolleys stick so energy is dissipated and kinetic energy is not.' },
    ],
  };
};

const BALL_MASSES_KG = [0.15, 0.25, 0.4] as const;
const BALL_SPEEDS_IN_M_PER_S = [12, 15, 20] as const;
const BALL_SPEEDS_OUT_M_PER_S = [4, 6, 8] as const;
const CONTACT_TIMES_S = [0.005, 0.01, 0.02] as const;

const WALL_X_PX = 520;
const BALL_X_PX = 260;
const BALL_RADIUS_PX = 12;
const BALL_IN_Y_PX = 70;
const BALL_OUT_Y_PX = 170;

const WallFigure = () => (
  <Diagram width={640} height={250} label="A ball moves to the right towards a vertical wall at speed v1. Below it, the same ball rebounds to the left from the wall at a smaller speed v2.">
    <line x1={WALL_X_PX} y1={30} x2={WALL_X_PX} y2={210} stroke="currentColor" strokeWidth={4} />
    <Label x={WALL_X_PX} y={232}>
      wall
    </Label>
    <circle cx={BALL_X_PX} cy={BALL_IN_Y_PX} r={BALL_RADIUS_PX} fill="currentColor" />
    <Arrow from={[BALL_X_PX + 20, BALL_IN_Y_PX]} to={[BALL_X_PX + 120, BALL_IN_Y_PX]} />
    <Label x={BALL_X_PX + 70} y={BALL_IN_Y_PX - 12}>
      v₁ (before)
    </Label>
    <circle cx={BALL_X_PX} cy={BALL_OUT_Y_PX} r={BALL_RADIUS_PX} fill="currentColor" />
    <Arrow from={[BALL_X_PX - 20, BALL_OUT_Y_PX]} to={[BALL_X_PX - 120, BALL_OUT_Y_PX]} />
    <Label x={BALL_X_PX - 70} y={BALL_OUT_Y_PX - 12}>
      v₂ (after)
    </Label>
  </Diagram>
);

const ballRebound: WorksheetTemplate = (random) => {
  const mass = pick(BALL_MASSES_KG, random);
  const speedIn = pick(BALL_SPEEDS_IN_M_PER_S, random);
  const speedOut = pick(BALL_SPEEDS_OUT_M_PER_S, random);
  const contactTime = pick(CONTACT_TIMES_S, random);
  const impulse = mass * (speedIn + speedOut);
  const force = impulse / contactTime;
  const longerForce = impulse / (2 * contactTime);

  return {
    subject: 'Translational motion',
    context: `A ball of mass $${texNumber(mass)}\\,\\text{kg}$ hits a vertical wall at $${speedIn}\\,\\text{m s}^{-1}$, as shown, and rebounds along the same line at $${speedOut}\\,\\text{m s}^{-1}$. The ball is in contact with the wall for $${texNumber(contactTime * 1000)}\\,\\text{ms}$.`,
    figure: <WallFigure />,
    parts: [
      {
        question: 'Calculate the impulse the wall gives the ball. State its direction.',
        model: `Take towards the wall as positive, so $v_1 = +${speedIn}\\,\\text{m s}^{-1}$ and $v_2 = -${speedOut}\\,\\text{m s}^{-1}$. $J = \\Delta p = m(v_2 - v_1) = ${texNumber(mass)} \\times (-${speedOut} - ${speedIn}) = -${texNumber(impulse, 3)}\\,\\text{N s}$, which is ${texNumber(impulse, 3)} N s **away from the wall**.`,
        lines: 5,
      },
      {
        question: 'Calculate the average force the wall exerts on the ball.',
        model: `$F = \\dfrac{\\Delta p}{\\Delta t} = \\dfrac{${texNumber(impulse, 3)}}{${texNumber(contactTime)}} = ${texNumber(force, 3)}\\,\\text{N}$ away from the wall`,
        lines: 3,
      },
      {
        question: 'Explain why the ball exerts a force on the wall of the same size, and what happens to the average force if the contact time is doubled but the speeds stay the same.',
        model: `By **Newton's third law** the ball pushes on the wall with a force of the **same size** and **opposite direction** to the force of the wall on the ball, so the wall feels $${texNumber(force, 3)}\\,\\text{N}$ **towards** the wall. The impulse $F\\Delta t = \\Delta p$ depends only on the **change in momentum**, which is the same. If $\\Delta t$ is doubled the average force is **halved**: $F = ${texNumber(impulse, 3)} \\div ${texNumber(2 * contactTime)} = ${texNumber(longerForce, 3)}\\,\\text{N}$. A longer contact time spreads the same momentum change over more time.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Impulse $= \\Delta p = m(v_2 - v_1) = ${texNumber(impulse, 3)}\\,\\text{N s}$ away from the wall.` },
      { level: 'A', text: `Average force $F = \\Delta p / \\Delta t = ${texNumber(force, 3)}\\,\\text{N}$.` },
      { level: 'M', text: 'The velocity reverses, so $v_2$ is negative when $v_1$ is positive and the momentum change is $m(v_1 + |v_2|)$.' },
      { level: 'M', text: 'Newton\'s third law: the force of the ball on the wall is equal in size and opposite in direction.' },
      { level: 'E', text: `Complete link: $F\\Delta t = \\Delta p$ with the same $\\Delta p$, so doubling $\\Delta t$ halves the average force to $${texNumber(longerForce, 3)}\\,\\text{N}$.` },
    ],
  };
};

const SKATER_MASSES_KG = [50, 60, 70] as const;
const PARTNER_MASSES_KG = [40, 45, 55] as const;
const SKATER_SPEEDS_M_PER_S = [1, 1.5, 2, 2.5] as const;

const SKATER_RADIUS_PX = 22;
const SKATER_BEFORE_Y_PX = 70;
const SKATER_AFTER_Y_PX = 180;

const PushFigure = () => (
  <Diagram width={640} height={240} label="Two skaters on ice seen from above. Before they push, skaters A and B stand touching and at rest. After they push, skater A moves left at speed v1 and skater B moves right at speed v2.">
    <Label x={ROW_TITLE_X_PX} y={SKATER_BEFORE_Y_PX - 40} anchor="start">
      before
    </Label>
    <circle cx={298} cy={SKATER_BEFORE_Y_PX} r={SKATER_RADIUS_PX} fill="none" stroke="currentColor" strokeWidth={1.8} />
    <circle cx={342} cy={SKATER_BEFORE_Y_PX} r={SKATER_RADIUS_PX} fill="none" stroke="currentColor" strokeWidth={1.8} />
    <Label x={298} y={SKATER_BEFORE_Y_PX - 32}>
      A
    </Label>
    <Label x={342} y={SKATER_BEFORE_Y_PX - 32}>
      B
    </Label>
    <Label x={ROW_TITLE_X_PX} y={SKATER_AFTER_Y_PX - 40} anchor="start">
      after
    </Label>
    <circle cx={180} cy={SKATER_AFTER_Y_PX} r={SKATER_RADIUS_PX} fill="none" stroke="currentColor" strokeWidth={1.8} />
    <Label x={180} y={SKATER_AFTER_Y_PX - 32}>
      A
    </Label>
    <Arrow from={[155, SKATER_AFTER_Y_PX]} to={[95, SKATER_AFTER_Y_PX]} />
    <Label x={125} y={SKATER_AFTER_Y_PX - 10}>
      v₁
    </Label>
    <circle cx={460} cy={SKATER_AFTER_Y_PX} r={SKATER_RADIUS_PX} fill="none" stroke="currentColor" strokeWidth={1.8} />
    <Label x={460} y={SKATER_AFTER_Y_PX - 32}>
      B
    </Label>
    <Arrow from={[485, SKATER_AFTER_Y_PX]} to={[545, SKATER_AFTER_Y_PX]} />
    <Label x={515} y={SKATER_AFTER_Y_PX - 10}>
      v₂
    </Label>
  </Diagram>
);

const skatersPushApart: WorksheetTemplate = (random) => {
  const massA = pick(SKATER_MASSES_KG, random);
  const massB = pick(PARTNER_MASSES_KG, random);
  const speedA = pick(SKATER_SPEEDS_M_PER_S, random);
  const momentum = massA * speedA;
  const speedB = momentum / massB;
  const energyA = 0.5 * massA * speedA ** 2;
  const energyB = 0.5 * massB * speedB ** 2;
  const energyGained = energyA + energyB;

  return {
    subject: 'Translational motion',
    context: `Two skaters stand at rest on smooth ice, touching. Skater A has a mass of $${massA}\\,\\text{kg}$ and skater B has a mass of $${massB}\\,\\text{kg}$. They push each other apart, and A moves away at $${texNumber(speedA)}\\,\\text{m s}^{-1}$, as shown. Friction is negligible.`,
    figure: <PushFigure />,
    parts: [
      {
        question: 'Calculate the speed of skater B after the push.',
        model: `The total momentum is zero before and after: $m_Av_A = m_Bv_B$, so $v_B = \\dfrac{${massA} \\times ${texNumber(speedA)}}{${massB}} = ${texNumber(speedB, 3)}\\,\\text{m s}^{-1}$`,
        lines: 3,
      },
      {
        question: 'Calculate the total kinetic energy of the two skaters after the push.',
        model: `$E_A = \\tfrac{1}{2} \\times ${massA} \\times ${texNumber(speedA)}^{2} = ${texNumber(energyA, 3)}\\,\\text{J}$ and $E_B = \\tfrac{1}{2} \\times ${massB} \\times ${texNumber(speedB, 3)}^{2} = ${texNumber(energyB, 3)}\\,\\text{J}$. Total $= ${texNumber(energyGained, 3)}\\,\\text{J}$`,
        lines: 5,
      },
      {
        question: 'Explain why the skaters move in opposite directions, why the lighter skater moves faster, and where the kinetic energy comes from.',
        model: `The skaters were at rest, so the **total momentum** was **zero**. No external horizontal force acts, so it must still be zero: the momentum of A is $${texNumber(momentum, 3)}\\,\\text{kg m s}^{-1}$ one way and the momentum of B is the **same size** the other way. The skaters push each other with **equal and opposite forces** for the **same time**, so they gain **equal and opposite impulses**. For the same momentum $p = mv$, the skater with the **smaller mass** must have the **larger speed**. The kinetic energy of $${texNumber(energyGained, 3)}\\,\\text{J}$ comes from **chemical energy** in the skaters' muscles, so kinetic energy is not conserved even though momentum is.`,
        lines: 9,
      },
    ],
    points: [
      { level: 'A', text: `Speed of B $= m_Av_A / m_B = ${texNumber(speedB, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'A', text: `Total kinetic energy $= ${texNumber(energyA, 3)} + ${texNumber(energyB, 3)} = ${texNumber(energyGained, 3)}\\,\\text{J}$.` },
      { level: 'M', text: 'Total momentum is zero before and after, so the two momenta are equal in size and opposite in direction.' },
      { level: 'M', text: 'For equal momentum $p = mv$, the smaller mass has the larger speed.' },
      { level: 'E', text: 'Complete link: equal and opposite impulses keep the total momentum at zero, and the kinetic energy gained comes from chemical energy in the muscles.' },
    ],
  };
};

const ROD_MASSES_KG = [1, 2, 3] as const;
const MIDDLE_POSITIONS_M = [0.4, 0.5, 0.6] as const;
const END_POSITIONS_M = [0.9, 1, 1.2] as const;

const ROD_LEFT_PX = 60;
const ROD_Y_PX = 60;
const ROD_PX_PER_M = 400;
const ROD_BEAD_RADIUS_PX = 9;

type RodBead = { readonly name: string; readonly mass: number; readonly position: number };

const xOfPosition = (position: number) => ROD_LEFT_PX + position * ROD_PX_PER_M;

const RodFigure = ({ beads }: { readonly beads: readonly RodBead[] }) => {
  const endPosition = Math.max(...beads.map(({ position }) => position));
  const middlePosition = beads.find(({ name }) => name === 'm₂')?.position ?? 0;

  return (
    <Diagram width={640} height={190} label="A light horizontal rod with three masses fixed on it. The left mass m1 is at the left end of the rod. The distances x2 and x3 from the left end to the other two masses are marked below the rod.">
      <line x1={xOfPosition(0)} y1={ROD_Y_PX} x2={xOfPosition(endPosition)} y2={ROD_Y_PX} stroke="currentColor" strokeWidth={2} />
      {beads.map(({ name, mass, position }) => (
        <g key={name}>
          <circle cx={xOfPosition(position)} cy={ROD_Y_PX} r={ROD_BEAD_RADIUS_PX} fill="currentColor" />
          <Label x={xOfPosition(position)} y={ROD_Y_PX - 22}>
            {`${name} = ${texNumber(mass)} kg`}
          </Label>
        </g>
      ))}
      <Measure from={[xOfPosition(0), ROD_Y_PX + 40]} to={[xOfPosition(middlePosition), ROD_Y_PX + 40]} label="x₂" side="below" />
      <Measure from={[xOfPosition(0), ROD_Y_PX + 90]} to={[xOfPosition(endPosition), ROD_Y_PX + 90]} label="x₃" side="below" />
    </Diagram>
  );
};

const lightRodMasses: WorksheetTemplate = (random) => {
  const beads: readonly RodBead[] = [
    { name: 'm₁', mass: pick(ROD_MASSES_KG, random), position: 0 },
    { name: 'm₂', mass: pick(ROD_MASSES_KG, random), position: pick(MIDDLE_POSITIONS_M, random) },
    { name: 'm₃', mass: pick(ROD_MASSES_KG, random), position: pick(END_POSITIONS_M, random) },
  ];
  const [first, second, third] = beads;
  const centre = centreOf(
    beads.map(({ mass }) => mass),
    beads.map(({ position }): GridPoint => [position, 0]),
  );
  if (!first || !second || !third || !centre) throw new Error('centre of mass of three masses on a rod');

  const { total, x: centreX } = centre;
  const weight = total * G0;
  const torques = beads.map(({ mass, position }) => mass * G0 * (position - centreX));
  const leftTorque = -torques.filter((torque) => torque < 0).reduce((sum, torque) => sum + torque, 0);
  const rightTorque = torques.filter((torque) => torque > 0).reduce((sum, torque) => sum + torque, 0);

  return {
    subject: 'Translational motion',
    context: `Three small masses of $${texNumber(first.mass)}\\,\\text{kg}$, $${texNumber(second.mass)}\\,\\text{kg}$ and $${texNumber(third.mass)}\\,\\text{kg}$ are fixed to a light rod at $0$, $${texNumber(second.position)}\\,\\text{m}$ and $${texNumber(third.position)}\\,\\text{m}$ from its left end, as shown. The mass of the rod can be ignored. Take $g = ${G0}\\,\\text{m s}^{-2}$.`,
    figure: <RodFigure beads={beads} />,
    parts: [
      {
        question: 'Calculate the distance of the centre of mass of the three masses from the left end of the rod.',
        model: `$x_{\\text{cm}} = \\dfrac{\\sum mx}{\\sum m} = \\dfrac{${texNumber(first.mass)} \\times 0 + ${texNumber(second.mass)} \\times ${texNumber(second.position)} + ${texNumber(third.mass)} \\times ${texNumber(third.position)}}{${texNumber(total)}} = ${texNumber(centreX, 3)}\\,\\text{m}$`,
        lines: 4,
      },
      {
        question: 'The rod is balanced on a single support placed at the centre of mass. Calculate the support force.',
        model: `The rod is not accelerating, so the support force equals the **total weight**: $N = (m_1 + m_2 + m_3)g = ${texNumber(total)} \\times ${G0} = ${texNumber(weight, 3)}\\,\\text{N}$`,
        lines: 3,
      },
      {
        question: 'Show by calculating torques about the support that the rod balances, and explain what happens to the centre of mass if the right-hand mass is moved further to the right.',
        model: `Torque from the masses left of the support $= ${texNumber(leftTorque, 3)}\\,\\text{N m}$ and torque from the masses right of it $= ${texNumber(rightTorque, 3)}\\,\\text{N m}$. The two are **equal and opposite**, so the **net torque is zero** and the rod does not rotate. The support force acts through the pivot so it has no torque. If the right-hand mass moves **further right**, its $mx$ term increases, so the weighted average position $\\sum mx / \\sum m$ moves **towards that mass** and the support must move right to keep the rod balanced.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Centre of mass $x_{\\text{cm}} = \\sum mx / \\sum m = ${texNumber(centreX, 3)}\\,\\text{m}$ from the left end.` },
      { level: 'A', text: `Support force $N = ${texNumber(weight, 3)}\\,\\text{N}$, the total weight.` },
      { level: 'M', text: `Torques about the support are equal: $${texNumber(leftTorque, 3)}\\,\\text{N m}$ each way.` },
      { level: 'M', text: 'The net torque about the centre of mass is zero, so the rod stays balanced.' },
      { level: 'E', text: 'Complete link: the centre of mass is the weighted mean position, so moving a mass outward moves the centre of mass towards it, and the balance point moves with it.' },
    ],
  };
};

export const transTopicTemplates = [trolleysStick, ballRebound, skatersPushApart, lightRodMasses] as const;

export const transTopicQuestions = oneQuestionEach(transTopicTemplates);
