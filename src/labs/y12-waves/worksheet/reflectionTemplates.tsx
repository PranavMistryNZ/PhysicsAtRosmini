import { Arrow, Diagram, Label, Measure, type Point } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { benchImage, CONCAVE_MIRROR } from '../sims/imageFormation';
import { AXIS_Y, AxisAndObject, AxisMark } from './BenchParts';

const OBJECT_DISTANCES_CM = [15, 20, 25, 30] as const;
const RAY_ANGLES_TO_MIRROR_DEGREES = [30, 40, 50, 60] as const;

const MIRROR_X = 330;
const HIT_Y = 175;
const MIRROR_TOP = 10;
const MIRROR_BOTTOM = 290;
const PLANE_PX_PER_CM = 3;
const REFLECTED_LENGTH = 110;
const ARC_RADIUS = 40;
const LABEL_RADIUS = 62;
const RADIANS_PER_DEGREE = Math.PI / 180;

type PlaneMirrorFigureProps = { readonly distanceCm: number; readonly angleToMirrorDegrees: number };

const PlaneMirrorFigure = ({ distanceCm, angleToMirrorDegrees }: PlaneMirrorFigureProps) => {
  const toMirror = angleToMirrorDegrees * RADIANS_PER_DEGREE;
  const incidence = Math.PI / 2 - toMirror;
  const distancePx = distanceCm * PLANE_PX_PER_CM;
  const objectX = MIRROR_X - distancePx;
  const objectY = HIT_Y - distancePx * Math.tan(incidence);
  const hit: Point = [MIRROR_X, HIT_Y];
  const reflectedEnd: Point = [MIRROR_X - REFLECTED_LENGTH * Math.cos(incidence), HIT_Y + REFLECTED_LENGTH * Math.sin(incidence)];
  const arcEnd: Point = [MIRROR_X - ARC_RADIUS * Math.sin(toMirror), HIT_Y - ARC_RADIUS * Math.cos(toMirror)];
  const labelAt: Point = [MIRROR_X - LABEL_RADIUS * Math.sin(toMirror / 2), HIT_Y - LABEL_RADIUS * Math.cos(toMirror / 2) + 4];

  return (
    <Diagram width={640} height={300} label="A plane mirror drawn as a vertical line, with a dashed normal at right angles to it. An object O stands in front of it, and a ray from O hits the mirror and reflects away. The angle between the incident ray and the surface of the mirror is marked, and the distance d from O to the mirror is marked at the height of O.">
      <line x1={MIRROR_X} y1={MIRROR_TOP} x2={MIRROR_X} y2={MIRROR_BOTTOM} stroke="currentColor" strokeWidth={3} />
      <line x1={MIRROR_X - 200} y1={HIT_Y} x2={MIRROR_X + 60} y2={HIT_Y} stroke="currentColor" strokeWidth={1} strokeDasharray="5 4" />
      <Label x={MIRROR_X + 64} y={HIT_Y + 4} anchor="start">
        normal
      </Label>
      <circle cx={objectX} cy={objectY} r={6} fill="currentColor" />
      <Label x={objectX - 10} y={objectY + 18} anchor="end">
        O
      </Label>
      <Arrow from={[objectX, objectY]} to={hit} />
      <Arrow from={hit} to={reflectedEnd} />
      <path d={`M ${MIRROR_X} ${HIT_Y - ARC_RADIUS} A ${ARC_RADIUS} ${ARC_RADIUS} 0 0 0 ${arcEnd[0]} ${arcEnd[1]}`} fill="none" stroke="currentColor" strokeWidth={1} />
      <Label x={labelAt[0]} y={labelAt[1]}>
        {`${angleToMirrorDegrees}°`}
      </Label>
      <Measure from={[objectX, objectY]} to={[MIRROR_X, objectY]} label={`d = ${distanceCm} cm`} side="above" />
    </Diagram>
  );
};

const planeMirror: WorksheetTemplate = (random) => {
  const distanceCm = pick(OBJECT_DISTANCES_CM, random);
  const angleToMirrorDegrees = pick(RAY_ANGLES_TO_MIRROR_DEGREES, random);
  const incidenceDegrees = 90 - angleToMirrorDegrees;

  return {
    subject: 'Reflection in a plane mirror',
    context: `A small light O is $${distanceCm}\\,\\text{cm}$ in front of a plane mirror. A ray from O hits the mirror so that it makes an angle of $${angleToMirrorDegrees}^{\\circ}$ with the surface of the mirror (not with the normal), as shown.`,
    figure: <PlaneMirrorFigure distanceCm={distanceCm} angleToMirrorDegrees={angleToMirrorDegrees} />,
    parts: [
      {
        question: 'State how far behind the mirror the image of O appears, and how far the image is from O.',
        model: `A plane mirror makes an image as far behind the mirror as the object is in front: **${distanceCm} cm**. The image is $${distanceCm} + ${distanceCm} = ${2 * distanceCm}\\,\\text{cm}$ from O.`,
        lines: 3,
      },
      {
        question: 'Calculate the angle of reflection of the ray.',
        model: `The angles of incidence and reflection are measured from the normal, which is $90^{\\circ}$ to the mirror. Angle of incidence $= 90^{\\circ} - ${angleToMirrorDegrees}^{\\circ} = ${incidenceDegrees}^{\\circ}$. The angle of reflection equals it: $${incidenceDegrees}^{\\circ}$.`,
        lines: 3,
      },
      {
        question: 'Explain fully how a person looking into the mirror sees an image of O, and describe the image.',
        model: 'Light from O reflects off the mirror, with the angle of reflection equal to the angle of incidence for every ray. The reflected rays **spread out** as if they came from a point behind the mirror, so when they enter the eye the brain sees the image there. No light is actually behind the mirror, so the image is **virtual**. It is upright and the same size as the object, and it is as far behind the mirror as the object is in front.',
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Image is ${distanceCm} cm behind the mirror.` },
      { level: 'A', text: `Image is ${2 * distanceCm} cm from O.` },
      { level: 'M', text: `Angle of incidence $= 90^{\\circ} - ${angleToMirrorDegrees}^{\\circ}$, so angle of reflection $= ${incidenceDegrees}^{\\circ}$.` },
      { level: 'M', text: 'Reflected rays appear to come from a point behind the mirror.' },
      { level: 'E', text: 'Complete explanation: law of reflection, rays diverge from the image position, image is virtual, upright, same size and the same distance behind.' },
    ],
  };
};

const FOCAL_LENGTHS_CM = [8, 10, 12] as const;
const MIRROR_OBJECT_DISTANCES_CM = [24, 30, 36] as const;
const OBJECT_HEIGHTS_CM = [2, 3, 4] as const;

const MIRROR_VERTEX_X = 570;
const MIRROR_PX_PER_CM = 7;
const MIRROR_HALF_HEIGHT = 75;
const MIRROR_SAG = 16;

type ConcaveFigureProps = { readonly focalLengthCm: number; readonly objectDistanceCm: number; readonly objectHeightCm: number };

const ConcaveFigure = ({ focalLengthCm, objectDistanceCm, objectHeightCm }: ConcaveFigureProps) => {
  const objectX = MIRROR_VERTEX_X - objectDistanceCm * MIRROR_PX_PER_CM;
  const focusX = MIRROR_VERTEX_X - focalLengthCm * MIRROR_PX_PER_CM;
  const centreX = MIRROR_VERTEX_X - 2 * focalLengthCm * MIRROR_PX_PER_CM;
  const tipY = AXIS_Y - objectHeightCm * MIRROR_PX_PER_CM;
  const edgeX = MIRROR_VERTEX_X - MIRROR_SAG;

  return (
    <Diagram width={640} height={260} label="A concave mirror on the right with its principal axis. The focal point F and the centre of curvature C are marked on the axis. An object arrow stands on the axis on the left, with one ray from its tip travelling parallel to the axis to the mirror and reflecting through F.">
      <path d={`M ${edgeX} ${AXIS_Y - MIRROR_HALF_HEIGHT} Q ${MIRROR_VERTEX_X + MIRROR_SAG} ${AXIS_Y} ${edgeX} ${AXIS_Y + MIRROR_HALF_HEIGHT}`} fill="none" stroke="currentColor" strokeWidth={3} />
      <AxisAndObject objectX={objectX} objectHeightPx={objectHeightCm * MIRROR_PX_PER_CM} />
      <AxisMark x={focusX} name="F" />
      <AxisMark x={centreX} name="C" />
      <line x1={objectX} y1={tipY} x2={MIRROR_VERTEX_X} y2={tipY} stroke="currentColor" strokeWidth={1.4} />
      <Arrow from={[MIRROR_VERTEX_X, tipY]} to={[focusX, AXIS_Y]} />
      <Measure from={[objectX, 232]} to={[MIRROR_VERTEX_X, 232]} label={`${objectDistanceCm} cm`} side="above" />
    </Diagram>
  );
};

const concaveMirror: WorksheetTemplate = (random) => {
  const focalLengthCm = pick(FOCAL_LENGTHS_CM, random);
  const objectDistanceCm = pick(MIRROR_OBJECT_DISTANCES_CM, random);
  const objectHeightCm = pick(OBJECT_HEIGHTS_CM, random);
  const image = benchImage(CONCAVE_MIRROR, { objectDistance: objectDistanceCm, focalLength: focalLengthCm, objectHeight: objectHeightCm });
  const imageHeightCm = Math.abs(image.imageHeight);
  const closeDistanceCm = focalLengthCm / 2;
  const closeImage = benchImage(CONCAVE_MIRROR, { objectDistance: closeDistanceCm, focalLength: focalLengthCm, objectHeight: objectHeightCm });
  const closeMagnification = texNumber(closeImage.magnification, 3);

  return {
    subject: 'Images in a concave mirror',
    context: `An object $${objectHeightCm}\\,\\text{cm}$ tall stands on the principal axis of a concave mirror, $${objectDistanceCm}\\,\\text{cm}$ from the mirror. The focal length of the mirror is $${focalLengthCm}\\,\\text{cm}$.`,
    figure: <ConcaveFigure focalLengthCm={focalLengthCm} objectDistanceCm={objectDistanceCm} objectHeightCm={objectHeightCm} />,
    parts: [
      {
        question: 'Calculate the distance of the image from the mirror.',
        model: `$\\dfrac{1}{f} = \\dfrac{1}{d_{o}} + \\dfrac{1}{d_{i}}$, so $\\dfrac{1}{d_{i}} = \\dfrac{1}{${focalLengthCm}} - \\dfrac{1}{${objectDistanceCm}}$ and $d_{i} = ${texNumber(image.imageDistance, 3)}\\,\\text{cm}$ in front of the mirror.`,
        lines: 4,
      },
      {
        question: 'Calculate the height of the image, and state whether the image is real or virtual, and upright or inverted.',
        model: `$m = \\dfrac{d_{i}}{d_{o}} = \\dfrac{${texNumber(image.imageDistance, 3)}}{${objectDistanceCm}} = ${texNumber(image.magnification, 3)}$, so the image height is $${texNumber(image.magnification, 3)} \\times ${objectHeightCm} = ${texNumber(imageHeightCm, 3)}\\,\\text{cm}$. $d_{i}$ is positive, so the image is **real** and **inverted**.`,
        lines: 5,
      },
      {
        question: `The object is moved to $${texNumber(closeDistanceCm, 3)}\\,\\text{cm}$ from the mirror. Describe the image now, and explain why it differs from the first image.`,
        model: `Now $\\dfrac{1}{d_{i}} = \\dfrac{1}{${focalLengthCm}} - \\dfrac{1}{${texNumber(closeDistanceCm, 3)}}$ gives $d_{i} = -${focalLengthCm}\\,\\text{cm}$: the image is **virtual**, ${focalLengthCm} cm behind the mirror, **upright** and **magnified** by ${closeMagnification}. The object is now **inside the focal length**, so the reflected rays still spread out after the mirror and cannot meet. They only appear to come from the image behind the mirror.`,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Image distance $= ${texNumber(image.imageDistance, 3)}\\,\\text{cm}$.` },
      { level: 'A', text: `Image height $= ${texNumber(imageHeightCm, 3)}\\,\\text{cm}$.` },
      { level: 'M', text: 'Positive image distance: a real, inverted image.' },
      { level: 'M', text: `Object inside F: virtual, upright and magnified ${closeMagnification} times, behind the mirror.` },
      { level: 'E', text: 'Explains that rays diverge after reflection when the object is inside the focal length, so they only appear to come from behind the mirror.' },
    ],
  };
};

export const reflectionTemplates = [planeMirror, concaveMirror] as const;
