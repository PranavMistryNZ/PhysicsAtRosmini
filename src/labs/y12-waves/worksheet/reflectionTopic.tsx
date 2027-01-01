import { Arrow, Diagram, Label, type Point } from '../../../components/content/worksheet/Diagram';
import { oneQuestionEach, pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { AngleMark } from './AngleMark';
import { reflectionTemplates } from './reflectionTemplates';

const RADIANS_PER_DEGREE = Math.PI / 180;
const RAY_LENGTH_PX = 110;
/** Short enough that the end of each dashed normal, and its label, stay clear of every ray. */
const NORMAL_LENGTH_PX = 60;

const INCIDENCE_DEGREES = [20, 30, 40, 50] as const;
const MIRROR_TURNS_DEGREES = [10, 15, 20] as const;

const HIT_X = 320;
const HIT_Y = 190;
const TURN_RAY_LENGTH_PX = 150;
const TURN_NORMAL_TOP_Y = 20;

const MirrorTurnFigure = ({ incidenceDegrees }: { readonly incidenceDegrees: number }) => {
  const incidence = incidenceDegrees * RADIANS_PER_DEGREE;
  const hit: Point = [HIT_X, HIT_Y];
  const normalTop: Point = [HIT_X, TURN_NORMAL_TOP_Y];
  const start: Point = [HIT_X - TURN_RAY_LENGTH_PX * Math.sin(incidence), HIT_Y - TURN_RAY_LENGTH_PX * Math.cos(incidence)];
  const end: Point = [HIT_X + TURN_RAY_LENGTH_PX * Math.sin(incidence), HIT_Y - TURN_RAY_LENGTH_PX * Math.cos(incidence)];

  return (
    <Diagram width={640} height={230} label={`A plane mirror drawn as a horizontal line, with a dashed normal at right angles to it. A ray arrives from the upper left and reflects towards the upper right. The angle of incidence, ${incidenceDegrees} degrees, is marked between the incident ray and the normal, and the angle of reflection r is marked between the reflected ray and the normal.`}>
      <line x1={100} y1={HIT_Y} x2={540} y2={HIT_Y} stroke="currentColor" strokeWidth={3} />
      <line x1={normalTop[0]} y1={normalTop[1]} x2={HIT_X} y2={HIT_Y} stroke="currentColor" strokeWidth={1} strokeDasharray="5 4" />
      <Arrow from={start} to={hit} />
      <Arrow from={hit} to={end} />
      <AngleMark center={hit} first={normalTop} second={start}>
        {`${incidenceDegrees}°`}
      </AngleMark>
      <AngleMark center={hit} first={normalTop} second={end}>
        r
      </AngleMark>
      <Label x={HIT_X + 8} y={normalTop[1] + 10} anchor="start">
        normal
      </Label>
      <Label x={540} y={214} anchor="end">
        plane mirror
      </Label>
    </Diagram>
  );
};

const turningMirror: WorksheetTemplate = (random) => {
  const incidenceDegrees = pick(INCIDENCE_DEGREES, random);
  const turnDegrees = pick(MIRROR_TURNS_DEGREES, random);
  const surfaceDegrees = 90 - incidenceDegrees;
  const newIncidenceDegrees = incidenceDegrees + turnDegrees;

  return {
    subject: 'Reflection and a turning mirror',
    context: `A ray of light hits a plane mirror. The angle of incidence, measured from the normal (the dashed line at $90^{\\circ}$ to the mirror), is $${incidenceDegrees}^{\\circ}$, as shown.`,
    figure: <MirrorTurnFigure incidenceDegrees={incidenceDegrees} />,
    parts: [
      {
        question: 'State the angle of reflection, and calculate the angle between the incident ray and the surface of the mirror.',
        model: `The angle of reflection equals the angle of incidence: $${incidenceDegrees}^{\\circ}$. The normal is $90^{\\circ}$ to the surface, so the angle between the incident ray and the surface is $90^{\\circ} - ${incidenceDegrees}^{\\circ} = ${surfaceDegrees}^{\\circ}$.`,
        lines: 4,
      },
      {
        question: `The mirror is turned through $${turnDegrees}^{\\circ}$ about the point where the ray hits it, so that the angle of incidence gets bigger. The incident ray does not move. Calculate the new angle of reflection, and the angle between the incident and reflected rays now.`,
        model: `The normal turns with the mirror, so the angle of incidence is now $${incidenceDegrees}^{\\circ} + ${turnDegrees}^{\\circ} = ${newIncidenceDegrees}^{\\circ}$. The new angle of reflection is also $${newIncidenceDegrees}^{\\circ}$, and the angle between the rays is $2 \\times ${newIncidenceDegrees}^{\\circ} = ${2 * newIncidenceDegrees}^{\\circ}$.`,
        lines: 5,
      },
      {
        question: 'Explain fully why the reflected ray turns through twice the angle that the mirror turns through.',
        model: `Before the mirror turned, the angle between the rays was $2 \\times ${incidenceDegrees}^{\\circ} = ${2 * incidenceDegrees}^{\\circ}$. The normal turns with the mirror, so the angle of incidence grows by $${turnDegrees}^{\\circ}$. The law of reflection says the angle of reflection is equal to it, so that **also grows by $${turnDegrees}^{\\circ}$**, on the other side of the normal. The angle between the rays grows by $${turnDegrees}^{\\circ} + ${turnDegrees}^{\\circ} = ${2 * turnDegrees}^{\\circ}$. The incident ray has not moved, so the reflected ray has turned through **twice** the angle of the mirror.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Angle of reflection $= ${incidenceDegrees}^{\\circ}$.` },
      { level: 'A', text: `Angle to the surface $= 90^{\\circ} - ${incidenceDegrees}^{\\circ} = ${surfaceDegrees}^{\\circ}$.` },
      { level: 'M', text: `New angle of incidence and reflection $= ${newIncidenceDegrees}^{\\circ}$.` },
      { level: 'M', text: `Angle between the rays grows from $${2 * incidenceDegrees}^{\\circ}$ to $${2 * newIncidenceDegrees}^{\\circ}$, so the reflected ray turns through $${2 * turnDegrees}^{\\circ}$.` },
      { level: 'E', text: 'Full explanation: the normal turns with the mirror, the angle of reflection follows the angle of incidence, and the two angles lie on opposite sides of the normal so their changes add.' },
    ],
  };
};

export const RIGHT_ANGLE_INCIDENCES_DEGREES = [30, 40, 50, 60] as const;

const CORNER_X = 520;
const FLOOR_Y = 280;
const WALL_TOP_Y = 20;
/** The ray always hits mirror 2 this high above the corner, so the labels keep the same room at every angle. */
const SECOND_HIT_HEIGHT_PX = 150;
const NORMAL_LABEL_GAP_PX = 6;

/** Mirror 1 is hit as far from the corner as the reflected ray needs to climb the fixed height. */
export const rightAngleLayout = (incidenceDegrees: number) => {
  const incidence = incidenceDegrees * RADIANS_PER_DEGREE;
  const firstHit: Point = [CORNER_X - SECOND_HIT_HEIGHT_PX * Math.tan(incidence), FLOOR_Y];
  const secondHit: Point = [CORNER_X, FLOOR_Y - SECOND_HIT_HEIGHT_PX];
  const start: Point = [firstHit[0] - RAY_LENGTH_PX * Math.sin(incidence), FLOOR_Y - RAY_LENGTH_PX * Math.cos(incidence)];
  const leaving: Point = [CORNER_X - RAY_LENGTH_PX * Math.sin(incidence), secondHit[1] - RAY_LENGTH_PX * Math.cos(incidence)];
  const floorNormalTop: Point = [firstHit[0], FLOOR_Y - NORMAL_LENGTH_PX];
  const wallNormalEnd: Point = [CORNER_X - NORMAL_LENGTH_PX, secondHit[1]];
  const floorLabelAt: Point = [floorNormalTop[0], floorNormalTop[1] - NORMAL_LABEL_GAP_PX];
  const wallLabelAt: Point = [wallNormalEnd[0] - NORMAL_LABEL_GAP_PX, wallNormalEnd[1] + 4];

  return { firstHit, secondHit, start, leaving, floorNormalTop, wallNormalEnd, floorLabelAt, wallLabelAt };
};

const RightAngleFigure = ({ incidenceDegrees }: { readonly incidenceDegrees: number }) => {
  const { firstHit, secondHit, start, leaving, floorNormalTop, wallNormalEnd, floorLabelAt, wallLabelAt } = rightAngleLayout(incidenceDegrees);

  return (
    <Diagram width={640} height={300} label={`Two plane mirrors at right angles: mirror 1 is the floor and mirror 2 is the wall on the right. A ray arrives from the upper left, reflects off mirror 1 at ${incidenceDegrees} degrees to its dashed normal, hits mirror 2 and reflects away again. The dashed normal is drawn at each mirror, and the angle of incidence at mirror 2 is marked x.`}>
      <line x1={40} y1={FLOOR_Y} x2={CORNER_X} y2={FLOOR_Y} stroke="currentColor" strokeWidth={3} />
      <line x1={CORNER_X} y1={FLOOR_Y} x2={CORNER_X} y2={WALL_TOP_Y} stroke="currentColor" strokeWidth={3} />
      <line x1={floorNormalTop[0]} y1={floorNormalTop[1]} x2={firstHit[0]} y2={firstHit[1]} stroke="currentColor" strokeWidth={1} strokeDasharray="5 4" />
      <line x1={wallNormalEnd[0]} y1={wallNormalEnd[1]} x2={secondHit[0]} y2={secondHit[1]} stroke="currentColor" strokeWidth={1} strokeDasharray="5 4" />
      <Arrow from={start} to={firstHit} />
      <Arrow from={firstHit} to={secondHit} />
      <Arrow from={secondHit} to={leaving} />
      <AngleMark center={firstHit} first={floorNormalTop} second={start}>
        {`${incidenceDegrees}°`}
      </AngleMark>
      <AngleMark center={secondHit} first={wallNormalEnd} second={firstHit}>
        x
      </AngleMark>
      <Label x={floorLabelAt[0]} y={floorLabelAt[1]}>
        normal
      </Label>
      <Label x={wallLabelAt[0]} y={wallLabelAt[1]} anchor="end">
        normal
      </Label>
      <Label x={40} y={298} anchor="start">
        mirror 1
      </Label>
      <Label x={CORNER_X + 12} y={40} anchor="start">
        mirror 2
      </Label>
    </Diagram>
  );
};

const rightAngleMirrors: WorksheetTemplate = (random) => {
  const incidenceDegrees = pick(RIGHT_ANGLE_INCIDENCES_DEGREES, random);
  const secondDegrees = 90 - incidenceDegrees;
  const firstTurnDegrees = 180 - 2 * incidenceDegrees;
  const secondTurnDegrees = 180 - 2 * secondDegrees;

  return {
    subject: 'Reflection from two mirrors at right angles',
    context: `Two plane mirrors meet at right angles. A ray of light hits mirror 1 with an angle of incidence of $${incidenceDegrees}^{\\circ}$, measured from the normal to mirror 1, reflects, and then hits mirror 2, as shown.`,
    figure: <RightAngleFigure incidenceDegrees={incidenceDegrees} />,
    parts: [
      {
        question: 'Calculate the angle of reflection at mirror 1, and the angle of incidence, x, at mirror 2.',
        model: `At mirror 1 the angle of reflection equals the angle of incidence: $${incidenceDegrees}^{\\circ}$. The two normals are at right angles, so the reflected ray makes $${incidenceDegrees}^{\\circ}$ with the normal to mirror 1 and $90^{\\circ} - ${incidenceDegrees}^{\\circ} = ${secondDegrees}^{\\circ}$ with the normal to mirror 2. So $x = ${secondDegrees}^{\\circ}$.`,
        lines: 5,
      },
      {
        question: 'Calculate the total angle through which the ray is turned by the two mirrors.',
        model: `The ray turns through $180^{\\circ} - 2 \\times ${incidenceDegrees}^{\\circ} = ${firstTurnDegrees}^{\\circ}$ at mirror 1, and through $180^{\\circ} - 2 \\times ${secondDegrees}^{\\circ} = ${secondTurnDegrees}^{\\circ}$ at mirror 2. Total $= ${firstTurnDegrees}^{\\circ} + ${secondTurnDegrees}^{\\circ} = ${firstTurnDegrees + secondTurnDegrees}^{\\circ}$.`,
        lines: 4,
      },
      {
        question: 'Explain fully how the direction of the ray that leaves mirror 2 compares with the direction of the ray that arrived at mirror 1.',
        model: `The ray is turned through $180^{\\circ}$ altogether, so it leaves **parallel** to the incoming ray but travelling in the **opposite direction**. At mirror 1 the law of reflection gives an angle of reflection of $${incidenceDegrees}^{\\circ}$. The normals are at right angles, so the angle of incidence at mirror 2 is $${secondDegrees}^{\\circ}$, and the law of reflection gives an angle of reflection of $${secondDegrees}^{\\circ}$ there. The two turns always add to $180^{\\circ}$ whatever the first angle was, so the ray comes back the way it came, shifted to one side.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Angle of reflection at mirror 1 $= ${incidenceDegrees}^{\\circ}$.` },
      { level: 'A', text: `Angle of incidence at mirror 2 $= ${secondDegrees}^{\\circ}$.` },
      { level: 'M', text: `Turns of $${firstTurnDegrees}^{\\circ}$ and $${secondTurnDegrees}^{\\circ}$, a total of $${firstTurnDegrees + secondTurnDegrees}^{\\circ}$.` },
      { level: 'M', text: 'The normals to the mirrors are at right angles, so the two angles add to $90^{\\circ}$.' },
      { level: 'E', text: 'Full explanation: the total turn is 180 degrees for any first angle, so the ray leaves parallel to the incoming ray and in the opposite direction, using the law of reflection at each mirror.' },
    ],
  };
};

export const reflectionTopicTemplates = [...reflectionTemplates, turningMirror, rightAngleMirrors] as const;

export const reflectionTopicQuestions = oneQuestionEach(reflectionTopicTemplates);
