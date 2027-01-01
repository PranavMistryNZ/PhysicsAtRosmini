import { Arrow, Diagram, Measure } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { benchImage, CONVERGING_LENS } from '../sims/imageFormation';
import { LIGHT_SPEED, refract } from '../sims/snell';
import { AXIS_Y, AxisAndObject, AxisMark } from './BenchParts';
import { BoundaryDiagram } from './BoundaryDiagram';

type BlockMaterial = { readonly name: string; readonly index: number };

export const BLOCK_MATERIALS: readonly [BlockMaterial, ...BlockMaterial[]] = [
  { name: 'water', index: 1.33 },
  { name: 'glass', index: 1.5 },
  { name: 'clear plastic', index: 1.6 },
];
export const AIR_ANGLES_DEGREES = [30, 40, 50, 60] as const;
const INSIDE_ANGLES_DEGREES = [65, 70, 75] as const;
export const AIR_INDEX = 1;

const lightInMaterial: WorksheetTemplate = (random) => {
  const { name, index } = pick(BLOCK_MATERIALS, random);
  const incidenceDegrees = pick(AIR_ANGLES_DEGREES, random);
  const insideDegrees = pick(INSIDE_ANGLES_DEGREES, random);
  const { refraction } = refract(AIR_INDEX, index, incidenceDegrees);
  const { critical } = refract(index, AIR_INDEX, insideDegrees);
  const refractionDegrees = refraction ?? 0;
  const criticalDegrees = critical ?? 0;
  const speed = LIGHT_SPEED / index;

  return {
    subject: 'Refraction of light',
    context: `A ray of light in air hits the flat surface of a block of ${name} of refractive index $${index}$. The angle of incidence is $${incidenceDegrees}^{\\circ}$. The speed of light in air is $${texNumber(LIGHT_SPEED, 3)}\\,\\text{m s}^{-1}$.`,
    figure: <BoundaryDiagram label={`A ray of light travelling down through air and hitting the flat surface of a block of ${name}. It bends towards the dashed normal inside the block.`} incidenceDegrees={incidenceDegrees} refractionDegrees={refractionDegrees} upperName="air" lowerName={name} rayName="light ray" />,
    parts: [
      {
        question: `Calculate the angle of refraction, θ₂, in the ${name}, and the speed of light in the ${name}.`,
        model: `$n_{1}\\sin\\theta_{1} = n_{2}\\sin\\theta_{2}$, so $\\sin\\theta_{2} = \\dfrac{${AIR_INDEX} \\times \\sin ${incidenceDegrees}^{\\circ}}{${index}}$ and $\\theta_{2} = ${texNumber(refractionDegrees, 3)}^{\\circ}$. Speed: $v = \\dfrac{c}{n} = \\dfrac{${texNumber(LIGHT_SPEED, 3)}}{${index}} = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$.`,
        lines: 5,
      },
      {
        question: `Calculate the critical angle for light travelling from the ${name} into air.`,
        model: `$\\sin\\theta_{c} = \\dfrac{n_{2}}{n_{1}} = \\dfrac{${AIR_INDEX}}{${index}}$, so $\\theta_{c} = ${texNumber(criticalDegrees, 3)}^{\\circ}$.`,
        lines: 3,
      },
      {
        question: `A ray inside the ${name} hits the surface with air at an angle of incidence of $${insideDegrees}^{\\circ}$. Explain fully what happens to the ray.`,
        model: `The light is going from a material where it is slow to air where it is fast, so it bends **away from the normal**. The angle of incidence, $${insideDegrees}^{\\circ}$, is **bigger than the critical angle**, $${texNumber(criticalDegrees, 3)}^{\\circ}$. The refracted ray would have to leave at more than $90^{\\circ}$ to the normal, which is not possible. So there is **no refracted ray**: all the light is reflected back into the ${name}, with the angle of reflection equal to the angle of incidence. This is **total internal reflection**.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Angle of refraction $= ${texNumber(refractionDegrees, 3)}^{\\circ}$.` },
      { level: 'A', text: `Speed in the ${name} $= ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'M', text: `Critical angle $= ${texNumber(criticalDegrees, 3)}^{\\circ}$.` },
      { level: 'M', text: `${insideDegrees}$^{\\circ}$ is bigger than the critical angle, so total internal reflection happens.` },
      { level: 'E', text: 'Full explanation: slow to fast bends away from the normal, refraction would need more than 90 degrees, so all the light reflects at an equal angle.' },
    ],
  };
};

const LENS_FOCAL_LENGTHS_CM = [6, 8, 10] as const;
const LENS_OBJECT_DISTANCES_CM = [18, 24, 30] as const;
const LENS_OBJECT_HEIGHTS_CM = [2, 3, 4] as const;

const LENS_X = 330;
const LENS_PX_PER_CM = 7;
const LENS_HALF_HEIGHT = 85;

type LensFigureProps = { readonly focalLengthCm: number; readonly objectDistanceCm: number; readonly objectHeightCm: number };

const LensFigure = ({ focalLengthCm, objectDistanceCm, objectHeightCm }: LensFigureProps) => {
  const objectX = LENS_X - objectDistanceCm * LENS_PX_PER_CM;
  const focalPx = focalLengthCm * LENS_PX_PER_CM;
  const tipY = AXIS_Y - objectHeightCm * LENS_PX_PER_CM;

  return (
    <Diagram width={640} height={260} label="A converging lens drawn as a vertical line with arrowheads at each end, on a principal axis. The focal point F is marked on each side of the lens. An object arrow stands on the axis on the left, with one ray from its tip travelling parallel to the axis to the lens and bending through the focal point on the right.">
      <Arrow from={[LENS_X, AXIS_Y]} to={[LENS_X, AXIS_Y - LENS_HALF_HEIGHT]} />
      <Arrow from={[LENS_X, AXIS_Y]} to={[LENS_X, AXIS_Y + LENS_HALF_HEIGHT]} />
      <AxisAndObject objectX={objectX} objectHeightPx={objectHeightCm * LENS_PX_PER_CM} />
      <AxisMark x={LENS_X - focalPx} name="F" />
      <AxisMark x={LENS_X + focalPx} name="F" />
      <line x1={objectX} y1={tipY} x2={LENS_X} y2={tipY} stroke="currentColor" strokeWidth={1.4} />
      <Arrow from={[LENS_X, tipY]} to={[LENS_X + focalPx, AXIS_Y]} />
      <Measure from={[objectX, 232]} to={[LENS_X, 232]} label={`${objectDistanceCm} cm`} side="above" />
    </Diagram>
  );
};

const convergingLens: WorksheetTemplate = (random) => {
  const focalLengthCm = pick(LENS_FOCAL_LENGTHS_CM, random);
  const objectDistanceCm = pick(LENS_OBJECT_DISTANCES_CM, random);
  const objectHeightCm = pick(LENS_OBJECT_HEIGHTS_CM, random);
  const image = benchImage(CONVERGING_LENS, { objectDistance: objectDistanceCm, focalLength: focalLengthCm, objectHeight: objectHeightCm });
  const imageHeightCm = Math.abs(image.imageHeight);

  return {
    subject: 'Images formed by a converging lens',
    context: `An object $${objectHeightCm}\\,\\text{cm}$ tall stands on the principal axis of a converging lens of focal length $${focalLengthCm}\\,\\text{cm}$. It is $${objectDistanceCm}\\,\\text{cm}$ from the lens.`,
    figure: <LensFigure focalLengthCm={focalLengthCm} objectDistanceCm={objectDistanceCm} objectHeightCm={objectHeightCm} />,
    parts: [
      {
        question: 'Calculate the distance from the lens at which a screen must be placed to show a sharp image.',
        model: `$\\dfrac{1}{f} = \\dfrac{1}{d_{o}} + \\dfrac{1}{d_{i}}$, so $\\dfrac{1}{d_{i}} = \\dfrac{1}{${focalLengthCm}} - \\dfrac{1}{${objectDistanceCm}}$ and $d_{i} = ${texNumber(image.imageDistance, 3)}\\,\\text{cm}$.`,
        lines: 4,
      },
      {
        question: 'Calculate the height of the image, and state whether it is upright or inverted.',
        model: `$m = \\dfrac{d_{i}}{d_{o}} = \\dfrac{${texNumber(image.imageDistance, 3)}}{${objectDistanceCm}} = ${texNumber(image.magnification, 3)}$, so the image height is $${texNumber(imageHeightCm, 3)}\\,\\text{cm}$. The image is on a screen, so it is **real**, and it is **inverted**.`,
        lines: 4,
      },
      {
        question: 'The object is moved so that it is exactly at the focal point of the lens. Explain why no image can be formed on a screen.',
        model: 'Rays from the object reach the lens spreading out. An object at the focal point sends rays to the lens that leave it **parallel** to each other. Parallel rays never meet, so there is no point where a real image could form on a screen. The image distance is infinite.',
        lines: 6,
      },
    ],
    points: [
      { level: 'A', text: `Image distance $= ${texNumber(image.imageDistance, 3)}\\,\\text{cm}$.` },
      { level: 'A', text: `Image height $= ${texNumber(imageHeightCm, 3)}\\,\\text{cm}$.` },
      { level: 'M', text: 'Real and inverted, because the image distance is positive.' },
      { level: 'M', text: 'At the focal point the rays leave the lens parallel.' },
      { level: 'E', text: 'Parallel rays never meet, so no real image forms on a screen; the image is at infinity.' },
    ],
  };
};

export const refractionTemplates = [lightInMaterial, convergingLens] as const;
