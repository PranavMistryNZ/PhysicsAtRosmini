import { Arrow, Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { oneQuestionEach, pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { GRAVITY } from '../millikan';
import { ELECTRON_CHARGE_C, ELECTRON_MASS_KG, PROTON_MASS_KG } from '../plates';
import { acceleratedParticle, oilDrop } from './fieldTemplates';

const DEGREES_PER_RADIAN = 180 / Math.PI;
const CM_PER_M = 100;
const G_PER_KG = 1000;
const NC_PER_C = 1e9;
const DOUBLING = 2;

const BALL_VOLTS = [3000, 4000, 5000] as const;
const BALL_GAPS_CM = [8, 10, 12] as const;
const BALL_CHARGES_NC = [60, 80, 100, 120] as const;
const BALL_MASSES_G = [0.4, 0.6, 0.8] as const;
const STRING_LENGTH = 120;
const BALL_RADIUS = 9;
const BALL_PLATE_LEFT_X = 120;
const BALL_PLATE_RIGHT_X = 400;
const BALL_PLATE_TOP_Y = 60;
const BALL_PLATE_BOTTOM_Y = 230;
const SUPPORT_X = 260;
const SUPPORT_Y = 40;
const SUPPORT_HALF_WIDTH = 20;
const BALL_FIELD_ARROW_Y = 205;
const BALL_FIELD_ARROW_XS = [150, 230, 310] as const;
const BALL_FIELD_ARROW_LENGTH = 60;

type BallFigureProps = { readonly volts: number; readonly gapCm: number; readonly isPositive: boolean; readonly angleRadians: number };

const BallFigure = ({ volts, gapCm, isPositive, angleRadians }: BallFigureProps) => {
  const side = isPositive ? 1 : -1;
  const ballX = SUPPORT_X + side * STRING_LENGTH * Math.sin(angleRadians);
  const ballY = SUPPORT_Y + STRING_LENGTH * Math.cos(angleRadians);
  const sideWords = isPositive ? 'towards the negative plate' : 'towards the positive plate';
  const chargeWords = isPositive ? 'positively' : 'negatively';

  return (
    <Diagram width={520} height={300} label={`Two vertical plates ${gapCm} centimetres apart, the left one positive and the right one negative, with electric field lines pointing right between them. A ${chargeWords} charged ball hangs on a string from a support between the plates and is pushed ${sideWords}. The potential difference is ${volts} volts.`}>
      <line x1={BALL_PLATE_LEFT_X} y1={BALL_PLATE_TOP_Y} x2={BALL_PLATE_LEFT_X} y2={BALL_PLATE_BOTTOM_Y} stroke="currentColor" strokeWidth={4} />
      <line x1={BALL_PLATE_RIGHT_X} y1={BALL_PLATE_TOP_Y} x2={BALL_PLATE_RIGHT_X} y2={BALL_PLATE_BOTTOM_Y} stroke="currentColor" strokeWidth={4} />
      <Label x={BALL_PLATE_LEFT_X - 14} y={150} anchor="end">
        +
      </Label>
      <Label x={BALL_PLATE_RIGHT_X + 14} y={150} anchor="start">
        −
      </Label>
      {BALL_FIELD_ARROW_XS.map((x) => (
        <Arrow key={x} from={[x, BALL_FIELD_ARROW_Y]} to={[x + BALL_FIELD_ARROW_LENGTH, BALL_FIELD_ARROW_Y]} />
      ))}
      <line x1={SUPPORT_X - SUPPORT_HALF_WIDTH} y1={SUPPORT_Y} x2={SUPPORT_X + SUPPORT_HALF_WIDTH} y2={SUPPORT_Y} stroke="currentColor" strokeWidth={4} />
      <line x1={SUPPORT_X} y1={SUPPORT_Y} x2={ballX} y2={ballY} stroke="currentColor" strokeWidth={1.2} />
      <circle cx={ballX} cy={ballY} r={BALL_RADIUS} fill="currentColor" />
      <Measure from={[BALL_PLATE_LEFT_X, 248]} to={[BALL_PLATE_RIGHT_X, 248]} label={`d = ${gapCm} cm`} side="below" />
      <Label x={SUPPORT_X} y={292}>{`Potential difference = ${volts} V`}</Label>
    </Diagram>
  );
};

const chargedBall: WorksheetTemplate = (random) => {
  const volts = pick(BALL_VOLTS, random);
  const gapCm = pick(BALL_GAPS_CM, random);
  const chargeNc = pick(BALL_CHARGES_NC, random);
  const massG = pick(BALL_MASSES_G, random);
  const isPositive = pick([true, false], random);
  const gapM = gapCm / CM_PER_M;
  const field = volts / gapM;
  const chargeC = chargeNc / NC_PER_C;
  const force = chargeC * field;
  const massKg = massG / G_PER_KG;
  const weight = massKg * GRAVITY;
  const tilt = force / weight;
  const angleRadians = Math.atan(tilt);
  const angle = angleRadians * DEGREES_PER_RADIAN;
  const halvedGapTilt = DOUBLING * tilt;
  const halvedGapAngle = Math.atan(halvedGapTilt) * DEGREES_PER_RADIAN;
  const chargeSign = isPositive ? 'positive' : 'negative';
  const forceWords = isPositive ? 'to the right, towards the negative plate' : 'to the left, towards the positive plate';
  const forceRule = isPositive ? 'A positive charge is pushed in the direction of the field, so the force is' : 'A negative charge is pushed opposite to the field, so the force is';

  return {
    subject: 'Charged ball hanging between plates',
    context: `A small ball of mass $${massG}\\,\\text{g}$ carrying a ${chargeSign} charge of $${chargeNc}\\,\\text{nC}$ hangs on a light insulating string between two vertical metal plates $${gapCm}\\,\\text{cm}$ apart, with a potential difference of $${volts}\\,\\text{V}$ across them. The left plate is positive. The ball hangs at rest at an angle to the vertical, as shown. Take $g = ${GRAVITY}\\,\\text{m s}^{-2}$.`,
    figure: <BallFigure volts={volts} gapCm={gapCm} isPositive={isPositive} angleRadians={angleRadians} />,
    parts: [
      {
        question: 'Calculate the size of the electric field between the plates, and the size of the electric force on the ball.',
        model: `$E = \\dfrac{V}{d} = \\dfrac{${volts}}{${texNumber(gapM, 3)}} = ${texNumber(field, 3)}\\,\\text{V m}^{-1}$. $F = qE = ${texNumber(chargeC, 3)} \\times ${texNumber(field, 3)} = ${texNumber(force, 3)}\\,\\text{N}$.`,
        lines: 5,
      },
      {
        question: 'State the direction of the electric force on the ball, and calculate the angle the string makes with the vertical.',
        model: `The field points from the positive plate to the negative plate, **to the right**. ${forceRule} **${forceWords}**. The ball is at rest, so its weight $W = mg = ${texNumber(massKg, 3)} \\times ${GRAVITY} = ${texNumber(weight, 3)}\\,\\text{N}$, the electric force $F$ and the tension $T$ in the string balance. Horizontally $T\\sin\\theta = F$ and vertically $T\\cos\\theta = W$, so $\\tan\\theta = \\dfrac{F}{W} = \\dfrac{${texNumber(force, 3)}}{${texNumber(weight, 3)}} = ${texNumber(tilt, 3)}$ and $\\theta = ${texNumber(angle, 3)}^{\\circ}$.`,
        lines: 7,
      },
      {
        question: 'The plates are moved to half the distance apart, with the same potential difference across them. Explain fully what happens to the angle of the string, and calculate the new angle.',
        model: `$E = \\dfrac{V}{d}$, so halving $d$ **doubles** the field strength. The force $F = qE$ therefore **doubles** to $${texNumber(DOUBLING * force, 3)}\\,\\text{N}$, while the weight does not change. So $\\tan\\theta = \\dfrac{F}{W}$ doubles to $${texNumber(halvedGapTilt, 3)}$ and the ball swings further from the vertical. The new angle is $\\theta = ${texNumber(halvedGapAngle, 3)}^{\\circ}$: the angle **increases**, but it does not double.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Field strength $= ${texNumber(field, 3)}\\,\\text{V m}^{-1}$.` },
      { level: 'A', text: `Electric force $= ${texNumber(force, 3)}\\,\\text{N}$.` },
      { level: 'M', text: `Direction of the force: ${forceWords}.` },
      { level: 'M', text: `Angle $= ${texNumber(angle, 3)}^{\\circ}$, from $\\tan\\theta = F/W$.` },
      { level: 'E', text: `Halving the gap doubles $E$ and $F$, so $\\tan\\theta$ doubles and the angle increases to $${texNumber(halvedGapAngle, 3)}^{\\circ}$, less than double.` },
    ],
  };
};

const ALPHA_MASS_KG = 6.64e-27;

type GunParticle = { readonly article: string; readonly name: string; readonly symbol: string; readonly massKg: number; readonly charges: number; readonly isPositive: boolean };

const GUN_PARTICLES: readonly [GunParticle, ...GunParticle[]] = [
  { article: 'An', name: 'electron', symbol: 'e⁻', massKg: ELECTRON_MASS_KG, charges: 1, isPositive: false },
  { article: 'A', name: 'proton', symbol: 'p⁺', massKg: PROTON_MASS_KG, charges: 1, isPositive: true },
  { article: 'An', name: 'alpha particle', symbol: 'α²⁺', massKg: ALPHA_MASS_KG, charges: 2, isPositive: true },
];
const GUN_VOLTS = [100, 250, 400, 900] as const;
const GUN_LEFT_X = 150;
const GUN_RIGHT_X = 370;
const GUN_TOP_Y = 50;
const GUN_BOTTOM_Y = 190;
const GUN_HOLE_TOP_Y = 110;
const GUN_HOLE_BOTTOM_Y = 150;
const GUN_PATH_Y = 130;
const GUN_PARTICLE_X = 172;
const GUN_PARTICLE_RADIUS = 9;
const GUN_SYMBOL_Y = 112;

type GunFigureProps = { readonly particle: GunParticle; readonly volts: number };

const GunFigure = ({ particle: { article, name, symbol, isPositive }, volts }: GunFigureProps) => {
  const leftSign = isPositive ? '+' : '−';
  const rightSign = isPositive ? '−' : '+';

  return (
    <Diagram width={520} height={240} label={`${article} ${name} starts at rest at the left one of two vertical plates, which is ${isPositive ? 'positive' : 'negative'}, and is accelerated towards a small hole in the right plate. The potential difference between the plates is ${volts} volts.`}>
      <line x1={GUN_LEFT_X} y1={GUN_TOP_Y} x2={GUN_LEFT_X} y2={GUN_BOTTOM_Y} stroke="currentColor" strokeWidth={4} />
      <line x1={GUN_RIGHT_X} y1={GUN_TOP_Y} x2={GUN_RIGHT_X} y2={GUN_HOLE_TOP_Y} stroke="currentColor" strokeWidth={4} />
      <line x1={GUN_RIGHT_X} y1={GUN_HOLE_BOTTOM_Y} x2={GUN_RIGHT_X} y2={GUN_BOTTOM_Y} stroke="currentColor" strokeWidth={4} />
      <Label x={GUN_LEFT_X - 16} y={GUN_PATH_Y + 5} anchor="end">
        {leftSign}
      </Label>
      <Label x={GUN_RIGHT_X + 16} y={GUN_PATH_Y + 5} anchor="start">
        {rightSign}
      </Label>
      <circle cx={GUN_PARTICLE_X} cy={GUN_PATH_Y} r={GUN_PARTICLE_RADIUS} fill="none" stroke="currentColor" strokeWidth={1.6} />
      <Label x={GUN_PARTICLE_X} y={GUN_SYMBOL_Y}>
        {symbol}
      </Label>
      <Arrow from={[GUN_PARTICLE_X + 20, GUN_PATH_Y]} to={[GUN_RIGHT_X - 20, GUN_PATH_Y]} />
      <Label x={(GUN_LEFT_X + GUN_RIGHT_X) / 2} y={GUN_BOTTOM_Y + 30}>{`V = ${volts} V`}</Label>
    </Diagram>
  );
};

const particleThroughVoltage: WorksheetTemplate = (random) => {
  const particle = pick(GUN_PARTICLES, random);
  const volts = pick(GUN_VOLTS, random);
  const { article, name, massKg, charges, isPositive } = particle;
  const chargeC = charges * ELECTRON_CHARGE_C;
  const energy = chargeC * volts;
  const speed = Math.sqrt((2 * energy) / massKg);
  const doubledEnergy = chargeC * (DOUBLING * volts);
  const doubledSpeed = Math.sqrt((2 * doubledEnergy) / massKg);
  const startPlate = isPositive ? 'positive' : 'negative';
  const forceReason = isPositive
    ? 'A positive charge is pushed in the direction of the field, which points away from the positive left plate, so the force is **to the right**, towards the other plate.'
    : 'A negative charge is pushed opposite to the field, and the field points towards the negative left plate, so the force is **to the right**, towards the other plate.';

  return {
    subject: 'Particle accelerated through a potential difference',
    context: `${article} ${name} is released from rest at the left plate of a vacuum tube. The left plate is ${startPlate}, and the potential difference between the plates is $${volts}\\,\\text{V}$. The charge on the ${name} has size $${charges}e$, where $e = 1.60 \\times 10^{-19}\\,\\text{C}$, and its mass is $${texNumber(massKg, 3)}\\,\\text{kg}$. The ${name} passes through a small hole in the right plate. Ignore gravity.`,
    figure: <GunFigure particle={particle} volts={volts} />,
    parts: [
      {
        question: `Calculate the electrical energy transferred to the ${name} as it crosses between the plates, and state the direction of the force on it.`,
        model: `$E = qV = ${charges} \\times ${texNumber(ELECTRON_CHARGE_C, 3)} \\times ${volts} = ${texNumber(energy, 3)}\\,\\text{J}$. ${forceReason}`,
        lines: 5,
      },
      {
        question: `Calculate the speed of the ${name} as it passes through the hole.`,
        model: `All the electrical energy becomes kinetic energy, so $\\dfrac{1}{2}mv^{2} = qV$ and $v = \\sqrt{\\dfrac{2qV}{m}} = \\sqrt{\\dfrac{2 \\times ${texNumber(energy, 3)}}{${texNumber(massKg, 3)}}} = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$.`,
        lines: 5,
      },
      {
        question: `The potential difference is doubled to $${DOUBLING * volts}\\,\\text{V}$. Explain fully what happens to the energy gained and to the speed at the hole, and calculate the new speed.`,
        model: `The energy gained is $E = qV$, so doubling $V$ **doubles** the energy to $${texNumber(doubledEnergy, 3)}\\,\\text{J}$. The kinetic energy is $\\dfrac{1}{2}mv^{2}$, so $v = \\sqrt{\\dfrac{2E}{m}}$ and the speed rises by a factor of $\\sqrt{2}$, **not** 2. The new speed is $${texNumber(doubledSpeed, 3)}\\,\\text{m s}^{-1}$.`,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Energy gained $= ${texNumber(energy, 3)}\\,\\text{J}$.` },
      { level: 'A', text: 'Direction of the force: to the right, towards the other plate.' },
      { level: 'M', text: `Kinetic energy gained equals the electrical energy: $\\dfrac{1}{2}mv^{2} = ${texNumber(energy, 3)}\\,\\text{J}$.` },
      { level: 'M', text: `Speed $= ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'E', text: `Doubling $V$ doubles the energy, but $v \\propto \\sqrt{E}$, so the speed rises only by $\\sqrt{2}$, to $${texNumber(doubledSpeed, 3)}\\,\\text{m s}^{-1}$.` },
    ],
  };
};

export const fieldTopicTemplates = [acceleratedParticle, oilDrop, chargedBall, particleThroughVoltage] as const;

export const fieldTopicQuestions = oneQuestionEach(fieldTopicTemplates);
