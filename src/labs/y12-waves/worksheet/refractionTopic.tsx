import { Arrow, Diagram, Label, type Point } from '../../../components/content/worksheet/Diagram';
import { oneQuestionEach, pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { RED, VIOLET } from '../sims/dispersion';
import { LIGHT_SPEED, refract } from '../sims/snell';
import { AngleMark } from './AngleMark';
import { AIR_ANGLES_DEGREES, AIR_INDEX, BLOCK_MATERIALS, refractionTemplates } from './refractionTemplates';

const RADIANS_PER_DEGREE = Math.PI / 180;
const RAY_LENGTH_PX = 80;

const ENTRY_X = 300;
const TOP_FACE_Y = 90;
const BOTTOM_FACE_Y = 190;
const BLOCK_LEFT_X = 160;
const BLOCK_RIGHT_X = 480;

type GlassBlockFigureProps = { readonly name: string; readonly incidenceDegrees: number; readonly refractionDegrees: number };

const GlassBlockFigure = ({ name, incidenceDegrees, refractionDegrees }: GlassBlockFigureProps) => {
  const incidence = incidenceDegrees * RADIANS_PER_DEGREE;
  const entry: Point = [ENTRY_X, TOP_FACE_Y];
  const exit: Point = [ENTRY_X + (BOTTOM_FACE_Y - TOP_FACE_Y) * Math.tan(refractionDegrees * RADIANS_PER_DEGREE), BOTTOM_FACE_Y];
  const start: Point = [ENTRY_X - RAY_LENGTH_PX * Math.sin(incidence), TOP_FACE_Y - RAY_LENGTH_PX * Math.cos(incidence)];
  const end: Point = [exit[0] + RAY_LENGTH_PX * Math.sin(incidence), BOTTOM_FACE_Y + RAY_LENGTH_PX * Math.cos(incidence)];
  const entryNormalTop: Point = [ENTRY_X, 20];
  const entryNormalBottom: Point = [ENTRY_X, 160];
  const exitNormalTop: Point = [exit[0], 120];
  const exitNormalBottom: Point = [exit[0], 260];

  return (
    <Diagram width={640} height={270} label={`A ray of light in air hitting the top face of a rectangular block of ${name}, bending towards the dashed normal inside, then leaving through the bottom face and bending away from a second dashed normal. The four angles to the normals are marked, and the block stands in air.`}>
      <rect x={BLOCK_LEFT_X} y={TOP_FACE_Y} width={BLOCK_RIGHT_X - BLOCK_LEFT_X} height={BOTTOM_FACE_Y - TOP_FACE_Y} fill="none" stroke="currentColor" strokeWidth={2} />
      <line x1={entryNormalTop[0]} y1={entryNormalTop[1]} x2={entryNormalBottom[0]} y2={entryNormalBottom[1]} stroke="currentColor" strokeWidth={1} strokeDasharray="5 4" />
      <line x1={exitNormalTop[0]} y1={exitNormalTop[1]} x2={exitNormalBottom[0]} y2={exitNormalBottom[1]} stroke="currentColor" strokeWidth={1} strokeDasharray="5 4" />
      <Arrow from={start} to={entry} />
      <Arrow from={entry} to={exit} />
      <Arrow from={exit} to={end} />
      <AngleMark center={entry} first={entryNormalTop} second={start}>
        {`${incidenceDegrees}°`}
      </AngleMark>
      <AngleMark center={entry} first={entryNormalBottom} second={exit}>
        θ₂
      </AngleMark>
      <AngleMark center={exit} first={exitNormalTop} second={entry}>
        θ₃
      </AngleMark>
      <AngleMark center={exit} first={exitNormalBottom} second={end}>
        θ₄
      </AngleMark>
      <Label x={ENTRY_X + 8} y={30} anchor="start">
        normal
      </Label>
      <Label x={exit[0] - 8} y={252} anchor="end">
        normal
      </Label>
      <Label x={30} y={50} anchor="start">
        air
      </Label>
      <Label x={BLOCK_LEFT_X + 12} y={145} anchor="start">
        {name}
      </Label>
    </Diagram>
  );
};

const glassBlock: WorksheetTemplate = (random) => {
  const { name, index } = pick(BLOCK_MATERIALS, random);
  const incidenceDegrees = pick(AIR_ANGLES_DEGREES, random);
  const { refraction } = refract(AIR_INDEX, index, incidenceDegrees);
  const refractionDegrees = refraction ?? 0;
  const { refraction: emergence } = refract(index, AIR_INDEX, refractionDegrees);
  const emergenceDegrees = emergence ?? 0;

  return {
    subject: 'Light passing through a parallel-sided block',
    context: `A ray of light in air hits the top face of a rectangular block of ${name} of refractive index $${index}$. The angle of incidence is $${incidenceDegrees}^{\\circ}$. The ray crosses the block and leaves through the bottom face, which is parallel to the top face, as shown.`,
    figure: <GlassBlockFigure name={name} incidenceDegrees={incidenceDegrees} refractionDegrees={refractionDegrees} />,
    parts: [
      {
        question: 'Calculate the angle of refraction, θ₂, inside the block.',
        model: `$n_{1}\\sin\\theta_{1} = n_{2}\\sin\\theta_{2}$, so $\\sin\\theta_{2} = \\dfrac{${AIR_INDEX} \\times \\sin ${incidenceDegrees}^{\\circ}}{${index}}$ and $\\theta_{2} = ${texNumber(refractionDegrees, 3)}^{\\circ}$.`,
        lines: 4,
      },
      {
        question: 'State the angle θ₃ at which the ray hits the bottom face, and calculate the angle θ₄ at which it leaves the block.',
        model: `The two faces are parallel, so the normals are parallel and $\\theta_{3} = \\theta_{2} = ${texNumber(refractionDegrees, 3)}^{\\circ}$. Leaving: $${index} \\sin ${texNumber(refractionDegrees, 3)}^{\\circ} = ${AIR_INDEX} \\times \\sin\\theta_{4}$, so $\\theta_{4} = ${texNumber(emergenceDegrees, 3)}^{\\circ}$.`,
        lines: 5,
      },
      {
        question: 'Explain fully why the ray leaves the block parallel to the direction it arrived in, but shifted sideways.',
        model: `The faces are parallel, so the angle of incidence at the bottom face, θ₃, equals the angle of refraction at the top face, θ₂. Entering the ${name} the light **slows down** and bends **towards the normal**. Leaving, it **speeds up** and bends **away from the normal** by exactly the same amount, because it follows the same path in reverse. So the angle θ₄ equals the first angle of incidence and the emerging ray is **parallel** to the incident ray. It is **shifted sideways** because the ray travelled along a different line inside the block.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Angle of refraction $= ${texNumber(refractionDegrees, 3)}^{\\circ}$.` },
      { level: 'A', text: `$\\theta_{3} = \\theta_{2} = ${texNumber(refractionDegrees, 3)}^{\\circ}$ because the faces are parallel.` },
      { level: 'M', text: `Angle leaving $= ${texNumber(emergenceDegrees, 3)}^{\\circ}$, using $n_{1}\\sin\\theta_{1} = n_{2}\\sin\\theta_{2}$ again.` },
      { level: 'M', text: 'Towards the normal going in, away from the normal coming out.' },
      { level: 'E', text: 'Full explanation: parallel faces make the angles equal, the bending on leaving undoes the bending on entering, so the ray is parallel to the original and shifted sideways.' },
    ],
  };
};

const PRISM_INCIDENCES_DEGREES = [40, 50, 60] as const;

const PRISM_APEX: Point = [300, 30];
const PRISM_BASE_LEFT: Point = [200, 200];
const PRISM_BASE_RIGHT: Point = [400, 200];
const LEFT_FACE_MIDDLE: Point = [250, 115];
const RIGHT_FACE_MIDDLE: Point = [350, 115];
/** Angle below the horizontal of the normal to the left face, which points into the prism. */
const LEFT_NORMAL_DEGREES = 30.5;
const PRISM_NORMAL_HALF_PX = 55;
const PRISM_RAY_LENGTH_PX = 160;
const RED_END: Point = [540, 180];
const VIOLET_END: Point = [520, 215];

/** The two ends of a dashed normal drawn through `middle` at `degrees` below the horizontal. */
const normalEnds = (middle: Point, degrees: number): readonly [Point, Point] => {
  const radians = degrees * RADIANS_PER_DEGREE;
  const dx = PRISM_NORMAL_HALF_PX * Math.cos(radians);
  const dy = PRISM_NORMAL_HALF_PX * Math.sin(radians);

  return [
    [middle[0] - dx, middle[1] - dy],
    [middle[0] + dx, middle[1] + dy],
  ];
};

const PrismFigure = ({ incidenceDegrees }: { readonly incidenceDegrees: number }) => {
  const incoming = (LEFT_NORMAL_DEGREES - incidenceDegrees) * RADIANS_PER_DEGREE;
  const start: Point = [LEFT_FACE_MIDDLE[0] - PRISM_RAY_LENGTH_PX * Math.cos(incoming), LEFT_FACE_MIDDLE[1] - PRISM_RAY_LENGTH_PX * Math.sin(incoming)];
  const [leftNormalFrom, leftNormalTo] = normalEnds(LEFT_FACE_MIDDLE, LEFT_NORMAL_DEGREES);
  const [rightNormalFrom, rightNormalTo] = normalEnds(RIGHT_FACE_MIDDLE, -LEFT_NORMAL_DEGREES);

  return (
    <Diagram width={640} height={260} label="A triangular glass prism with a ray of white light hitting its left face. Inside, the ray bends towards the dashed normal. On leaving through the right face it spreads out into red light and violet light, with the violet bent further towards the base than the red. The drawing is not to scale and the spread is exaggerated.">
      <polygon points={`${PRISM_APEX.join(',')} ${PRISM_BASE_LEFT.join(',')} ${PRISM_BASE_RIGHT.join(',')}`} fill="none" stroke="currentColor" strokeWidth={2} />
      <line x1={leftNormalFrom[0]} y1={leftNormalFrom[1]} x2={leftNormalTo[0]} y2={leftNormalTo[1]} stroke="currentColor" strokeWidth={1} strokeDasharray="5 4" />
      <line x1={rightNormalFrom[0]} y1={rightNormalFrom[1]} x2={rightNormalTo[0]} y2={rightNormalTo[1]} stroke="currentColor" strokeWidth={1} strokeDasharray="5 4" />
      <Arrow from={start} to={LEFT_FACE_MIDDLE} />
      <Arrow from={LEFT_FACE_MIDDLE} to={RIGHT_FACE_MIDDLE} />
      <Arrow from={RIGHT_FACE_MIDDLE} to={RED_END} />
      <Arrow from={RIGHT_FACE_MIDDLE} to={VIOLET_END} />
      <Label x={start[0]} y={start[1] + 18}>
        white light
      </Label>
      <Label x={RED_END[0] + 8} y={RED_END[1] + 4} anchor="start">
        red
      </Label>
      <Label x={VIOLET_END[0] + 8} y={VIOLET_END[1] + 4} anchor="start">
        violet
      </Label>
      <Label x={300} y={175}>
        glass prism
      </Label>
    </Diagram>
  );
};

const prismDispersion: WorksheetTemplate = (random) => {
  const incidenceDegrees = pick(PRISM_INCIDENCES_DEGREES, random);
  const redSpeed = LIGHT_SPEED / RED.index;
  const violetSpeed = LIGHT_SPEED / VIOLET.index;
  const redDegrees = refract(AIR_INDEX, RED.index, incidenceDegrees).refraction ?? 0;
  const violetDegrees = refract(AIR_INDEX, VIOLET.index, incidenceDegrees).refraction ?? 0;

  return {
    subject: 'Dispersion of white light by a prism',
    context: `White light in air hits one face of a glass prism with an angle of incidence of $${incidenceDegrees}^{\\circ}$. The refractive index of the glass is $${RED.index}$ for red light and $${VIOLET.index}$ for violet light. The speed of light in air is $${texNumber(LIGHT_SPEED, 3)}\\,\\text{m s}^{-1}$.`,
    figure: <PrismFigure incidenceDegrees={incidenceDegrees} />,
    parts: [
      {
        question: 'Calculate the speed of red light and the speed of violet light in the glass.',
        model: `$v = \\dfrac{c}{n}$. Red: $\\dfrac{${texNumber(LIGHT_SPEED, 3)}}{${RED.index}} = ${texNumber(redSpeed, 3)}\\,\\text{m s}^{-1}$. Violet: $\\dfrac{${texNumber(LIGHT_SPEED, 3)}}{${VIOLET.index}} = ${texNumber(violetSpeed, 3)}\\,\\text{m s}^{-1}$.`,
        lines: 4,
      },
      {
        question: 'Calculate the angle of refraction inside the glass for red light and for violet light at the first face.',
        model: `$\\sin\\theta_{2} = \\dfrac{\\sin ${incidenceDegrees}^{\\circ}}{n}$. Red: $\\theta_{2} = ${texNumber(redDegrees, 3)}^{\\circ}$. Violet: $\\theta_{2} = ${texNumber(violetDegrees, 3)}^{\\circ}$.`,
        lines: 4,
      },
      {
        question: 'Explain fully why the white light spreads out into colours, and which colour is bent the most.',
        model: 'White light is a mixture of colours, and the colours have different frequencies. The glass has a **different refractive index for each colour**: it is higher for violet than for red. So violet light travels **more slowly** in the glass than red light. The light slows down on entering, so each colour bends **towards the normal**, and the colour with the larger change of speed bends more. **Violet is bent the most** and red the least, so the colours take different paths. The prism faces are not parallel, so the bending on leaving adds to the spread instead of undoing it, and a spectrum of colours comes out. This is **dispersion**.',
        lines: 9,
      },
    ],
    points: [
      { level: 'A', text: `Red speed $= ${texNumber(redSpeed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'A', text: `Violet speed $= ${texNumber(violetSpeed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'M', text: `Red $${texNumber(redDegrees, 3)}^{\\circ}$ and violet $${texNumber(violetDegrees, 3)}^{\\circ}$: violet is bent closer to the normal.` },
      { level: 'M', text: 'Violet has the higher refractive index so it is slower and bends more.' },
      { level: 'E', text: 'Full explanation: each colour has its own refractive index and speed in glass, so each bends by a different amount; the non-parallel faces add to the spread, so white light disperses into a spectrum.' },
    ],
  };
};

export const refractionTopicTemplates = [...refractionTemplates, glassBlock, prismDispersion] as const;

export const refractionTopicQuestions = oneQuestionEach(refractionTopicTemplates);
