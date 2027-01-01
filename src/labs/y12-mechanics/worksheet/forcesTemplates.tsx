import { Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { hangingSpring } from '../sims/springsMaths';
import { GRAVITY } from '../sims/signed';
import { PLANK_LENGTH, supportForces } from '../sims/torqueMaths';

const PLANK_MASSES_KG = [10, 20, 30] as const;
const CARGO_MASSES_KG = [10, 15, 20, 25] as const;
const SUPPORT_B_DISTANCES_M = [2.5, 3, 3.5] as const;
const CARGO_DISTANCES_M = [1, 1.5, 2] as const;
const SPRING_STIFFNESSES_N_PER_M = [50, 80, 100, 150, 200] as const;
const HANGING_MASSES_KG = [0.5, 1, 1.5, 2] as const;

const PLANK_LEFT = 80;
const PX_PER_M = 100;
const PLANK_TOP = 100;
const PLANK_THICKNESS = 20;
const SUPPORT_HEIGHT = 40;
const CARGO_SIZE = 40;

const PLANK_DESCRIPTION = 'A uniform plank rests on two supports, A under its left end and B nearer its middle. A cargo box sits on the plank. The distances from A to the cargo and from A to support B are marked.';

const PlankFigure = ({ supportB, cargoAt }: { readonly supportB: number; readonly cargoAt: number }) => {
  const supportBX = PLANK_LEFT + supportB * PX_PER_M;
  const cargoX = PLANK_LEFT + cargoAt * PX_PER_M;
  const plankBottom = PLANK_TOP + PLANK_THICKNESS;
  const support = (x: number) => `${x},${plankBottom} ${x - 18},${plankBottom + SUPPORT_HEIGHT} ${x + 18},${plankBottom + SUPPORT_HEIGHT}`;

  return (
    <Diagram width={620} height={240} label={PLANK_DESCRIPTION}>
      <rect x={PLANK_LEFT} y={PLANK_TOP} width={PLANK_LENGTH * PX_PER_M} height={PLANK_THICKNESS} fill="none" stroke="currentColor" strokeWidth={2} />
      <rect x={cargoX - CARGO_SIZE / 2} y={PLANK_TOP - CARGO_SIZE} width={CARGO_SIZE} height={CARGO_SIZE} fill="none" stroke="currentColor" strokeWidth={2} />
      <Label x={cargoX} y={PLANK_TOP - CARGO_SIZE / 2 + 5}>
        cargo
      </Label>
      <polygon points={support(PLANK_LEFT)} fill="none" stroke="currentColor" strokeWidth={2} />
      <polygon points={support(supportBX)} fill="none" stroke="currentColor" strokeWidth={2} />
      <Label x={PLANK_LEFT} y={plankBottom + SUPPORT_HEIGHT + 18}>
        A
      </Label>
      <Label x={supportBX} y={plankBottom + SUPPORT_HEIGHT + 18}>
        B
      </Label>
      <Measure from={[PLANK_LEFT, 40]} to={[cargoX, 40]} label={`${cargoAt} m`} side="above" />
      <Measure from={[PLANK_LEFT, 215]} to={[supportBX, 215]} label={`${supportB} m`} side="above" />
    </Diagram>
  );
};

const plankOnSupports: WorksheetTemplate = (random) => {
  const plankMass = pick(PLANK_MASSES_KG, random);
  const cargoMass = pick(CARGO_MASSES_KG, random);
  const supportB = pick(SUPPORT_B_DISTANCES_M, random);
  const cargoAt = pick(CARGO_DISTANCES_M, random);
  const { plankWeight, cargoWeight, clockwise, forceB, forceA, totalWeight } = supportForces(plankMass, supportB, cargoMass, cargoAt);
  const centre = PLANK_LENGTH / 2;
  const movedCargoAt = cargoAt + 0.5;
  const moved = supportForces(plankMass, supportB, cargoMass, movedCargoAt);

  return {
    subject: 'Torque and balance of a plank',
    context: `A uniform plank of mass $${plankMass}\\,\\text{kg}$ and length $${PLANK_LENGTH}\\,\\text{m}$ rests on two supports. Support A is under the left end and support B is $${supportB}\\,\\text{m}$ from A. A cargo of mass $${cargoMass}\\,\\text{kg}$ sits on the plank $${cargoAt}\\,\\text{m}$ from A. The plank is in equilibrium. Take $g = ${GRAVITY}\\,\\text{m s}^{-2}$.`,
    figure: <PlankFigure supportB={supportB} cargoAt={cargoAt} />,
    parts: [
      {
        question: 'Calculate the total torque about support A caused by the weight of the plank and the weight of the cargo.',
        model: `The weight of the plank acts at its centre, $${centre}\\,\\text{m}$ from A. $W_{p} = ${plankMass} \\times ${GRAVITY} = ${texNumber(plankWeight, 3)}\\,\\text{N}$ and $W_{c} = ${cargoMass} \\times ${GRAVITY} = ${texNumber(cargoWeight, 3)}\\,\\text{N}$. Torque $= ${texNumber(plankWeight, 3)} \\times ${centre} + ${texNumber(cargoWeight, 3)} \\times ${cargoAt} = ${texNumber(clockwise, 3)}\\,\\text{N m}$.`,
        lines: 5,
      },
      {
        question: 'Calculate the force that support B exerts on the plank, and the force that support A exerts on the plank.',
        model: `The plank is in equilibrium, so the torque from B about A balances the weights: $F_{B} \\times ${supportB} = ${texNumber(clockwise, 3)}$, so $F_{B} = ${texNumber(forceB, 3)}\\,\\text{N}$. The total upward force equals the total weight, $${texNumber(totalWeight, 3)}\\,\\text{N}$, so $F_{A} = ${texNumber(totalWeight, 3)} - ${texNumber(forceB, 3)} = ${texNumber(forceA, 3)}\\,\\text{N}$.`,
        lines: 6,
      },
      {
        question: 'The cargo is moved a further $0.5\\,\\text{m}$ away from A. Explain fully what happens to the force from support A.',
        model: `The cargo's torque about A, $W_{c} \\times d$, increases because $d$ is larger. For equilibrium $F_{B}$ must increase to balance it: $F_{B} = ${texNumber(moved.forceB, 3)}\\,\\text{N}$. The total upward force must still equal the total weight, which has not changed, so $F_{A} = W - F_{B}$ decreases, to $${texNumber(moved.forceA, 3)}\\,\\text{N}$.`,
        lines: 6,
      },
    ],
    points: [
      { level: 'A', text: `Weights $${texNumber(plankWeight, 3)}\\,\\text{N}$ and $${texNumber(cargoWeight, 3)}\\,\\text{N}$, and total torque $${texNumber(clockwise, 3)}\\,\\text{N m}$.` },
      { level: 'A', text: `Force at B $F_{B} = ${texNumber(forceB, 3)}\\,\\text{N}$.` },
      { level: 'M', text: `Plank weight acts at the centre, $${centre}\\,\\text{m}$ from A, and equilibrium gives force at A $F_{A} = ${texNumber(forceA, 3)}\\,\\text{N}$.` },
      { level: 'M', text: 'Moving the cargo away from A increases its torque about A, so the force at B must increase.' },
      { level: 'E', text: `Total upward force is fixed by the total weight, so $F_{A}$ falls, to $${texNumber(moved.forceA, 3)}\\,\\text{N}$, with both reasons linked.` },
    ],
  };
};

const SPRING_X = 310;
const SPRING_TOP = 30;
const NATURAL_LENGTH_PX = 100;
const EXTENSION_PX = 40;
const COILS = 10;
const COIL_HALF_WIDTH = 14;
const MASS_BOX_SIZE = 44;

/** A zigzag spring between two heights. */
const springPath = (from: number, to: number) =>
  Array.from({ length: 2 * COILS + 1 }, (_, step) => {
    const y = from + ((to - from) * step) / (2 * COILS);
    const x = step === 0 || step === 2 * COILS ? SPRING_X : SPRING_X + (step % 2 === 0 ? -COIL_HALF_WIDTH : COIL_HALF_WIDTH);

    return `${step === 0 ? 'M' : 'L'}${x} ${y}`;
  }).join('');

const SPRING_DESCRIPTION = 'A mass m hangs at rest from a spring fixed to the ceiling. A dashed line marks the end of the spring when it is unstretched, and the extension x is marked. Not to scale.';

const SpringFigure = () => {
  const naturalEnd = SPRING_TOP + NATURAL_LENGTH_PX;
  const stretchedEnd = naturalEnd + EXTENSION_PX;

  return (
    <Diagram width={620} height={250} label={SPRING_DESCRIPTION}>
      <line x1={SPRING_X - 60} y1={SPRING_TOP} x2={SPRING_X + 60} y2={SPRING_TOP} stroke="currentColor" strokeWidth={4} />
      <path d={springPath(SPRING_TOP, stretchedEnd)} fill="none" stroke="currentColor" strokeWidth={1.8} />
      <line x1={SPRING_X - 60} y1={naturalEnd} x2={SPRING_X + 60} y2={naturalEnd} stroke="currentColor" strokeWidth={1} strokeDasharray="5 4" />
      <Label x={SPRING_X + 66} y={naturalEnd + 4} anchor="start">
        natural length
      </Label>
      <rect x={SPRING_X - MASS_BOX_SIZE / 2} y={stretchedEnd} width={MASS_BOX_SIZE} height={MASS_BOX_SIZE} fill="none" stroke="currentColor" strokeWidth={2} />
      <Label x={SPRING_X} y={stretchedEnd + MASS_BOX_SIZE / 2 + 5}>
        m
      </Label>
      <Measure from={[SPRING_X - 45, naturalEnd]} to={[SPRING_X - 45, stretchedEnd]} label="x" side="left" />
    </Diagram>
  );
};

const hangingMass: WorksheetTemplate = (random) => {
  const stiffness = pick(SPRING_STIFFNESSES_N_PER_M, random);
  const mass = pick(HANGING_MASSES_KG, random);
  const { force, extension, energy } = hangingSpring(stiffness, mass);
  const pair = hangingSpring(2 * stiffness, mass);

  return {
    subject: 'A mass hanging from a spring',
    context: `A mass of $${mass}\\,\\text{kg}$ hangs at rest from a spring of spring constant $k = ${stiffness}\\,\\text{N m}^{-1}$, which obeys Hooke's law. Take $g = ${GRAVITY}\\,\\text{m s}^{-2}$.`,
    figure: <SpringFigure />,
    parts: [
      {
        question: 'Calculate the force the spring exerts on the mass, and the extension $x$ of the spring.',
        model: `The mass is at rest, so the spring force balances its weight: $F = mg = ${mass} \\times ${GRAVITY} = ${texNumber(force, 3)}\\,\\text{N}$. From $F = kx$, $x = \\dfrac{F}{k} = \\dfrac{${texNumber(force, 3)}}{${stiffness}} = ${texNumber(extension, 3)}\\,\\text{m}$.`,
        lines: 5,
      },
      {
        question: 'Calculate the elastic potential energy stored in the spring.',
        model: `$E_{p} = \\tfrac{1}{2}kx^{2} = \\tfrac{1}{2} \\times ${stiffness} \\times ${texNumber(extension, 3)}^{2} = ${texNumber(energy, 3)}\\,\\text{J}$.`,
        lines: 3,
      },
      {
        question: 'The same mass now hangs from two identical springs side by side, each joined to the mass and the ceiling. Explain fully what happens to the extension and to the total energy stored.',
        model: `The two springs share the weight, so each exerts half the force, $${texNumber(force / 2, 3)}\\,\\text{N}$. With the same $k$ the extension of each is half as large, $x = \\dfrac{F}{k} = ${texNumber(pair.extension, 3)}\\,\\text{m}$. The energy in each spring is $\\tfrac{1}{2}kx^{2}$, a quarter of the single-spring value, and there are two of them, so the total stored is half: $${texNumber(pair.energy, 3)}\\,\\text{J}$ instead of $${texNumber(energy, 3)}\\,\\text{J}$.`,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Spring force equals the weight, $F = mg = ${texNumber(force, 3)}\\,\\text{N}$.` },
      { level: 'A', text: `Extension $x = \\dfrac{F}{k} = ${texNumber(extension, 3)}\\,\\text{m}$.` },
      { level: 'M', text: `Stored energy $\\tfrac{1}{2}kx^{2} = ${texNumber(energy, 3)}\\,\\text{J}$.` },
      { level: 'M', text: `Each of the two springs carries half the weight, so the extension halves to $${texNumber(pair.extension, 3)}\\,\\text{m}$.` },
      { level: 'E', text: `Energy per spring falls to a quarter (it depends on $x^{2}$) but there are two springs, so the total halves to $${texNumber(pair.energy, 3)}\\,\\text{J}$.` },
    ],
  };
};

export const forcesTemplates = [plankOnSupports, hangingMass] as const;
