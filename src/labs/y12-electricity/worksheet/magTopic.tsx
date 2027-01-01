import { Junction } from '../../../components/content/worksheet/circuitParts';
import { Arrow, Diagram, Label } from '../../../components/content/worksheet/Diagram';
import { oneQuestionEach, pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { sideForceNewtons } from '../coil';
import { chargeReadings, forcePointsUp, wireForce } from '../magneticForce';
import { ELECTRON_CHARGE_C, ELECTRON_MASS_KG, PROTON_MASS_KG, type Particle } from '../plates';
import { FieldSymbols } from './FieldSymbols';
import { forceOnWire } from './magnetismTemplates';

const DOUBLING = 2;
const MICRO = 1e-6;

const CHARGED_PARTICLES: readonly [Particle, ...Particle[]] = ['electron', 'proton'];
const CHARGE_FIELDS_MT = [50, 100, 200, 500] as const;
const CHARGE_SPEEDS_MEGA = [1, 2, 4, 5] as const;
const CHARGE_X = 120;
const CHARGE_Y = 125;
const PATH_RADIUS = 100;
const PATH_HEAD_LENGTH = 15;
const VELOCITY_ARROW_START_X = 40;
const VELOCITY_ARROW_END_X = 100;
const CHARGE_FIELD_XS = [60, 160, 260, 360, 460] as const;
const CHARGE_FIELD_YS = [60, 190] as const;

type ChargeFigureProps = { readonly isFieldIntoPage: boolean; readonly isForceUp: boolean; readonly particle: Particle; readonly speedMega: number; readonly fieldMilliTesla: number };

const ChargeFigure = ({ isFieldIntoPage, isForceUp, particle, speedMega, fieldMilliTesla }: ChargeFigureProps) => {
  const bend = isForceUp ? -1 : 1;
  const sweep = isForceUp ? 0 : 1;
  const endX = CHARGE_X + PATH_RADIUS;
  const endY = CHARGE_Y + bend * PATH_RADIUS;

  return (
    <Diagram width={520} height={250} label={`A ${particle} moves to the right at ${speedMega} million metres per second in a uniform magnetic field of ${fieldMilliTesla} millitesla that points ${isFieldIntoPage ? 'into' : 'out of'} the page. Its path curves ${isForceUp ? 'up' : 'down'} the page.`}>
      <FieldSymbols xs={CHARGE_FIELD_XS} ys={CHARGE_FIELD_YS} isIntoPage={isFieldIntoPage} />
      <Arrow from={[VELOCITY_ARROW_START_X, CHARGE_Y]} to={[VELOCITY_ARROW_END_X, CHARGE_Y]} />
      <Label x={10} y={CHARGE_Y - 20} anchor="start">{`v = ${speedMega} × 10⁶ m s⁻¹`}</Label>
      <circle cx={CHARGE_X} cy={CHARGE_Y} r={5} fill="currentColor" />
      <Label x={CHARGE_X} y={CHARGE_Y + 25}>
        {particle === 'electron' ? 'e⁻' : 'p⁺'}
      </Label>
      <path d={`M ${CHARGE_X} ${CHARGE_Y} A ${PATH_RADIUS} ${PATH_RADIUS} 0 0 ${sweep} ${endX} ${endY}`} fill="none" stroke="currentColor" strokeWidth={1.6} strokeDasharray="6 4" />
      <Arrow from={[endX, endY - bend * PATH_HEAD_LENGTH]} to={[endX, endY]} />
      <Label x={500} y={25} anchor="end">{`B = ${fieldMilliTesla} mT`}</Label>
    </Diagram>
  );
};

const chargeInField: WorksheetTemplate = (random) => {
  const particle = pick(CHARGED_PARTICLES, random);
  const fieldMilliTesla = pick(CHARGE_FIELDS_MT, random);
  const speedMega = pick(CHARGE_SPEEDS_MEGA, random);
  const isFieldIntoPage = pick([true, false], random);
  const isForceUp = forcePointsUp('charge', isFieldIntoPage, 'right', particle);
  const { fieldT, speed, force, radius } = chargeReadings(fieldMilliTesla, speedMega, particle);
  const fasterReadings = chargeReadings(fieldMilliTesla, DOUBLING * speedMega, particle);
  const massKg = particle === 'electron' ? ELECTRON_MASS_KG : PROTON_MASS_KG;
  const description = particle === 'electron' ? 'an electron' : 'a proton';
  const fieldWords = isFieldIntoPage ? 'into the page' : 'out of the page';
  const upWords = isForceUp ? 'up the page' : 'down the page';
  const currentRule = particle === 'electron' ? 'The electron is negative, so the conventional current is to the left, opposite to its velocity.' : 'The proton is positive, so the conventional current is to the right, the same way as its velocity.';

  return {
    subject: 'Charged particle in a magnetic field',
    context: `In a vacuum, ${description} moves to the right at $${speedMega} \\times 10^{6}\\,\\text{m s}^{-1}$ into a uniform magnetic field of $${fieldMilliTesla}\\,\\text{mT}$ that points ${fieldWords}, as shown. Ignore gravity.`,
    figure: <ChargeFigure isFieldIntoPage={isFieldIntoPage} isForceUp={isForceUp} particle={particle} speedMega={speedMega} fieldMilliTesla={fieldMilliTesla} />,
    parts: [
      {
        question: `Calculate the size of the magnetic force on the ${particle}, and state its direction.`,
        model: `$F = qvB = ${texNumber(ELECTRON_CHARGE_C, 3)} \\times ${texNumber(speed, 3)} \\times ${texNumber(fieldT, 3)} = ${texNumber(force, 3)}\\,\\text{N}$. ${currentRule} Using the slap rule, with the fingers along the field (${fieldWords}) and the thumb along the conventional current, the palm pushes **${upWords}**.`,
        lines: 6,
      },
      {
        question: `The magnetic force keeps the ${particle} on a circular path. Calculate the radius of the path.`,
        model: `The magnetic force is the centripetal force, so $qvB = \\dfrac{mv^{2}}{r}$ and $r = \\dfrac{mv}{qB} = \\dfrac{${texNumber(massKg, 3)} \\times ${texNumber(speed, 3)}}{${texNumber(ELECTRON_CHARGE_C, 3)} \\times ${texNumber(fieldT, 3)}} = ${texNumber(radius, 3)}\\,\\text{m}$.`,
        lines: 5,
      },
      {
        question: `The speed of the ${particle} is doubled to $${DOUBLING * speedMega} \\times 10^{6}\\,\\text{m s}^{-1}$. Explain fully what happens to the force on it and to the radius of its path, and calculate the new radius.`,
        model: `The charge and the field have not changed, so $F = qvB$ **doubles** to $${texNumber(fasterReadings.force, 3)}\\,\\text{N}$. The force is always at right angles to the velocity, so it changes the direction of the ${particle} but not its speed, and the path stays circular. The radius is $r = \\dfrac{mv}{qB}$, which is proportional to $v$, so it **doubles** to $${texNumber(fasterReadings.radius, 3)}\\,\\text{m}$: the force doubles, but the ${particle} needs a force of $\\dfrac{mv^{2}}{r}$, which now needs a larger circle.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Force $= ${texNumber(force, 3)}\\,\\text{N}$.` },
      { level: 'A', text: `Direction of the force: ${upWords}.` },
      { level: 'M', text: 'The magnetic force is the centripetal force: $qvB = mv^{2}/r$.' },
      { level: 'M', text: `Radius $= ${texNumber(radius, 3)}\\,\\text{m}$.` },
      { level: 'E', text: `Doubling $v$ doubles $F = qvB$, and $r = mv/(qB)$ is proportional to $v$, so the radius doubles to $${texNumber(fasterReadings.radius, 3)}\\,\\text{m}$.` },
    ],
  };
};

const WIRE_FIELDS_MICROTESLA = [20, 40, 50, 80] as const;
const WIRE_2_CURRENTS_A = [2, 5, 8, 10] as const;
const WIRE_2_LENGTHS_M = [0.5, 1, 2] as const;
const PAIR_LEFT_X = 150;
const PAIR_RIGHT_X = 370;
const PAIR_Y = 100;
const PAIR_WIRE_RADIUS = 16;
const PAIR_NAME_Y = 150;
const PAIR_NOTE_Y = 168;

type PairFigureProps = { readonly isWire1Out: boolean; readonly isWire2Out: boolean; readonly wire2Amps: number };

const PairFigure = ({ isWire1Out, isWire2Out, wire2Amps }: PairFigureProps) => {
  const wire1Words = isWire1Out ? 'out of the page' : 'into the page';
  const wire2Words = isWire2Out ? 'out of the page' : 'into the page';

  return (
    <Diagram width={520} height={190} label={`Two long straight parallel wires seen end on, side by side. Wire 1 on the left carries a current ${wire1Words}. Wire 2 on the right carries a current of ${wire2Amps} amps ${wire2Words}.`}>
      <circle cx={PAIR_LEFT_X} cy={PAIR_Y} r={PAIR_WIRE_RADIUS} fill="none" stroke="currentColor" strokeWidth={1.6} />
      <circle cx={PAIR_RIGHT_X} cy={PAIR_Y} r={PAIR_WIRE_RADIUS} fill="none" stroke="currentColor" strokeWidth={1.6} />
      <FieldSymbols xs={[PAIR_LEFT_X]} ys={[PAIR_Y]} isIntoPage={!isWire1Out} />
      <FieldSymbols xs={[PAIR_RIGHT_X]} ys={[PAIR_Y]} isIntoPage={!isWire2Out} />
      <Label x={PAIR_LEFT_X} y={PAIR_NAME_Y}>wire 1</Label>
      <Label x={PAIR_LEFT_X} y={PAIR_NOTE_Y}>{`current ${wire1Words}`}</Label>
      <Label x={PAIR_RIGHT_X} y={PAIR_NAME_Y}>{`wire 2, I₂ = ${wire2Amps} A`}</Label>
      <Label x={PAIR_RIGHT_X} y={PAIR_NOTE_Y}>{`current ${wire2Words}`}</Label>
    </Diagram>
  );
};

const parallelWires: WorksheetTemplate = (random) => {
  const fieldMicrotesla = pick(WIRE_FIELDS_MICROTESLA, random);
  const wire2Amps = pick(WIRE_2_CURRENTS_A, random);
  const lengthM = pick(WIRE_2_LENGTHS_M, random);
  const isWire1Out = pick([true, false], random);
  const isWire2Out = pick([true, false], random);
  const fieldT = fieldMicrotesla * MICRO;
  const force = wireForce(fieldT, wire2Amps, lengthM);
  const isAttracting = isWire1Out === isWire2Out;
  const wire1Words = isWire1Out ? 'out of the page' : 'into the page';
  const wire2Words = isWire2Out ? 'out of the page' : 'into the page';
  const fieldWords = isWire1Out ? 'up the page' : 'down the page';
  const circulationWords = isWire1Out ? 'anticlockwise' : 'clockwise';
  const forceWords = isAttracting ? 'to the left, towards wire 1' : 'to the right, away from wire 1';
  const reversedForceWords = isAttracting ? 'to the right, away from wire 1' : 'to the left, towards wire 1';
  const forceOnWire1Words = isAttracting ? 'to the right, towards wire 2' : 'to the left, away from wire 2';
  const kind = isAttracting ? 'attract' : 'repel';
  const reversedKind = isAttracting ? 'repel' : 'attract';

  return {
    subject: 'Force between parallel currents',
    context: `Two long straight wires are parallel to each other and at right angles to the page. Wire 1 carries a current ${wire1Words}. Wire 2 carries a current of $${wire2Amps}\\,\\text{A}$ ${wire2Words}. At wire 2, the magnetic field due to wire 1 has a size of $${fieldMicrotesla}\\,\\mu\\text{T}$. A length of $${lengthM}\\,\\text{m}$ of wire 2 is in this field, as shown.`,
    figure: <PairFigure isWire1Out={isWire1Out} isWire2Out={isWire2Out} wire2Amps={wire2Amps} />,
    parts: [
      {
        question: 'State the direction of the magnetic field at wire 2 caused by the current in wire 1, and the rule you used.',
        model: `Using the right-hand grip rule, with the thumb along the current in wire 1 (${wire1Words}), the fingers curl **${circulationWords}** round wire 1, which is the direction of the field lines. Wire 2 is to the right of wire 1, so the field at wire 2 points **${fieldWords}**.`,
        lines: 5,
      },
      {
        question: 'Calculate the size of the magnetic force on the length of wire 2, and state its direction.',
        model: `$F = BIL = ${texNumber(fieldT, 3)} \\times ${wire2Amps} \\times ${lengthM} = ${texNumber(force, 3)}\\,\\text{N}$. Using the slap rule, with the fingers along the field (${fieldWords}) and the thumb along the current in wire 2 (${wire2Words}), the palm pushes wire 2 **${forceWords}**. The two wires **${kind}**.`,
        lines: 6,
      },
      {
        question: 'State the force that wire 2 exerts on wire 1. Explain fully what happens to the force on wire 2 if the current in wire 1 is reversed.',
        model: `By Newton's third law, wire 2 pulls or pushes wire 1 with an **equal** force of $${texNumber(force, 3)}\\,\\text{N}$ in the **opposite** direction, ${forceOnWire1Words}. If the current in wire 1 is reversed, the field it makes at wire 2 **reverses**, but the current in wire 2 is unchanged. By the slap rule, reversing the field reverses the force, so the force on wire 2 is now **${reversedForceWords}** and the wires ${reversedKind}. Its size is the same, because $F = BIL$ is unchanged.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Field at wire 2 points ${fieldWords}, by the right-hand grip rule.` },
      { level: 'A', text: `Force $= ${texNumber(force, 3)}\\,\\text{N}$.` },
      { level: 'M', text: `Force on wire 2 is ${forceWords}: the wires ${kind}.` },
      { level: 'M', text: `Force on wire 1 is equal in size and opposite in direction (${forceOnWire1Words}).` },
      { level: 'E', text: `Reversing the current in wire 1 reverses the field at wire 2, so the force reverses (${reversedForceWords}) with the same size.` },
    ],
  };
};

const COIL_TURNS = [20, 50, 100] as const;
const COIL_FIELDS_T = [0.2, 0.4, 0.5, 0.8] as const;
const COIL_CURRENTS_A = [1, 2, 3, 4] as const;
const COIL_SIDE_LENGTHS_M = [0.06, 0.08, 0.1, 0.12] as const;
const POLE_LEFT_X = 40;
const POLE_RIGHT_X = 410;
const POLE_WIDTH = 70;
const POLE_TOP_Y = 70;
const POLE_HEIGHT = 120;
const COIL_LEFT_X = 210;
const COIL_RIGHT_X = 330;
const COIL_Y = 130;
const COIL_SIDE_RADIUS = 14;
const MOTOR_FIELD_ARROW_YS = [95, 165] as const;
const MOTOR_FIELD_ARROW_START_X = 130;
const MOTOR_FIELD_ARROW_END_X = 390;

type MotorFigureProps = { readonly isLeftOut: boolean; readonly turns: number; readonly amps: number; readonly fieldT: number };

const MotorFigure = ({ isLeftOut, turns, amps, fieldT }: MotorFigureProps) => {
  const middleX = (COIL_LEFT_X + COIL_RIGHT_X) / 2;

  return (
    <Diagram width={520} height={240} label={`End view of a flat coil of ${turns} turns between the poles of a magnet, north on the left and south on the right, so the magnetic field of ${fieldT} tesla points to the right. The coil carries ${amps} amps, out of the page in its ${isLeftOut ? 'left' : 'right'} side and into the page in its ${isLeftOut ? 'right' : 'left'} side.`}>
      <rect x={POLE_LEFT_X} y={POLE_TOP_Y} width={POLE_WIDTH} height={POLE_HEIGHT} fill="none" stroke="currentColor" strokeWidth={1.6} />
      <rect x={POLE_RIGHT_X} y={POLE_TOP_Y} width={POLE_WIDTH} height={POLE_HEIGHT} fill="none" stroke="currentColor" strokeWidth={1.6} />
      <Label x={POLE_LEFT_X + POLE_WIDTH / 2} y={COIL_Y + 5}>
        N
      </Label>
      <Label x={POLE_RIGHT_X + POLE_WIDTH / 2} y={COIL_Y + 5}>
        S
      </Label>
      {MOTOR_FIELD_ARROW_YS.map((y) => (
        <Arrow key={y} from={[MOTOR_FIELD_ARROW_START_X, y]} to={[MOTOR_FIELD_ARROW_END_X, y]} />
      ))}
      <Label x={middleX} y={MOTOR_FIELD_ARROW_YS[0] - 9}>{`B = ${fieldT} T`}</Label>
      <line x1={COIL_LEFT_X + COIL_SIDE_RADIUS} y1={COIL_Y} x2={COIL_RIGHT_X - COIL_SIDE_RADIUS} y2={COIL_Y} stroke="currentColor" strokeWidth={1.6} />
      <circle cx={COIL_LEFT_X} cy={COIL_Y} r={COIL_SIDE_RADIUS} fill="none" stroke="currentColor" strokeWidth={1.6} />
      <circle cx={COIL_RIGHT_X} cy={COIL_Y} r={COIL_SIDE_RADIUS} fill="none" stroke="currentColor" strokeWidth={1.6} />
      <FieldSymbols xs={[COIL_LEFT_X]} ys={[COIL_Y]} isIntoPage={!isLeftOut} />
      <FieldSymbols xs={[COIL_RIGHT_X]} ys={[COIL_Y]} isIntoPage={isLeftOut} />
      <Junction x={middleX} y={COIL_Y} />
      <Label x={middleX} y={COIL_Y + 28}>
        axle
      </Label>
      <Label x={middleX} y={225}>{`N = ${turns} turns, I = ${amps} A`}</Label>
    </Diagram>
  );
};

const motorCoil: WorksheetTemplate = (random) => {
  const turns = pick(COIL_TURNS, random);
  const fieldT = pick(COIL_FIELDS_T, random);
  const amps = pick(COIL_CURRENTS_A, random);
  const lengthM = pick(COIL_SIDE_LENGTHS_M, random);
  const isLeftOut = pick([true, false], random);
  const force = sideForceNewtons(turns, fieldT, amps, lengthM);
  const leftCurrentWords = isLeftOut ? 'out of the page' : 'into the page';
  const rightCurrentWords = isLeftOut ? 'into the page' : 'out of the page';
  const leftForceWords = isLeftOut ? 'up the page' : 'down the page';
  const rightForceWords = isLeftOut ? 'down the page' : 'up the page';
  const turnWords = isLeftOut ? 'clockwise' : 'anticlockwise';

  return {
    subject: 'DC motor coil',
    context: `A rectangular coil of $${turns}$ turns is free to turn about an axle between the poles of a magnet, which gives a uniform field of $${fieldT}\\,\\text{T}$. Each of the two sides of the coil in the field is $${lengthM}\\,\\text{m}$ long and carries a current of $${amps}\\,\\text{A}$. The coil is shown end-on, with its plane parallel to the field. The current in the left-hand side is ${leftCurrentWords}.`,
    figure: <MotorFigure isLeftOut={isLeftOut} turns={turns} amps={amps} fieldT={fieldT} />,
    parts: [
      {
        question: 'Calculate the size of the magnetic force on one side of the coil, and state the direction of the force on the left-hand side.',
        model: `$F = NBIL = ${turns} \\times ${fieldT} \\times ${amps} \\times ${lengthM} = ${texNumber(force, 3)}\\,\\text{N}$. The field points to the right, from the N pole to the S pole. Using the slap rule, with the fingers along the field and the thumb along the current in the left-hand side (${leftCurrentWords}), the palm pushes the left-hand side **${leftForceWords}**.`,
        lines: 6,
      },
      {
        question: 'State the direction of the force on the right-hand side of the coil, and the direction in which the coil starts to turn.',
        model: `The current in the right-hand side is ${rightCurrentWords}, opposite to the current in the left-hand side, and the field is the same, so the force on it is **${rightForceWords}**, opposite to the force on the left-hand side. The left side is pushed ${leftForceWords} and the right side ${rightForceWords}, so the coil starts to turn **${turnWords}**.`,
        lines: 5,
      },
      {
        question: 'The coil turns a little past the vertical and then stops. Explain fully how a split-ring commutator keeps the coil turning in the same direction.',
        model: `Once the coil passes the vertical, the side that was on the left is now on the right. If the current stayed the same, the force on it would still be ${leftForceWords}, which would turn the coil **back** the other way. The split-ring commutator **swaps the connections** to the brushes every half turn, so it **reverses the current** in the coil. The side that is now on the left carries the current that gives a force ${leftForceWords} again, so the turning effect is in the **same direction** ${turnWords} for every half turn.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Force on one side $= ${texNumber(force, 3)}\\,\\text{N}$.` },
      { level: 'A', text: `Force on the left-hand side is ${leftForceWords}.` },
      { level: 'M', text: `Force on the right-hand side is ${rightForceWords}.` },
      { level: 'M', text: `The coil turns ${turnWords}.` },
      { level: 'E', text: 'The commutator reverses the current each half turn, so the force on the side on the left is always the same direction and the coil keeps turning one way.' },
    ],
  };
};

export const magTopicTemplates = [forceOnWire, chargeInField, parallelWires, motorCoil] as const;

export const magTopicQuestions = oneQuestionEach(magTopicTemplates);
