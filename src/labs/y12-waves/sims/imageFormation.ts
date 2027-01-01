import { fmt } from '../../../simulation/format';
import { texNumber } from '../../../simulation/texNumber';
import type { Verdict } from './superpositionMaths';

export type BenchKind = {
  readonly id: 'concave' | 'convex' | 'converging' | 'diverging';
  readonly isMirror: boolean;
  readonly sign: 1 | -1;
  readonly label: string;
};

export const CONCAVE_MIRROR: BenchKind = { id: 'concave', isMirror: true, sign: 1, label: 'Concave mirror' };
export const CONVERGING_LENS: BenchKind = { id: 'converging', isMirror: false, sign: 1, label: 'Converging lens' };

export const MIRROR_KINDS: readonly BenchKind[] = [CONCAVE_MIRROR, { id: 'convex', isMirror: true, sign: -1, label: 'Convex mirror' }];

export const LENS_KINDS: readonly BenchKind[] = [CONVERGING_LENS, { id: 'diverging', isMirror: false, sign: -1, label: 'Diverging lens' }];

export type BenchControls = { readonly objectDistance: number; readonly focalLength: number; readonly objectHeight: number };

export type BenchImage = {
  readonly f: number;
  readonly atFocus: boolean;
  readonly imageDistance: number;
  readonly magnification: number;
  readonly imageHeight: number;
};

const FOCUS_TOLERANCE = 1e-9;
const SAME_SIZE_MARGIN = 0.02;

/** Signed focal length f; `imageDistance` is Infinity when the object sits at F. */
export const benchImage = (kind: BenchKind, { objectDistance: d, focalLength, objectHeight: h }: BenchControls): BenchImage => {
  const f = kind.sign * focalLength;
  const atFocus = Math.abs(d - f) < FOCUS_TOLERANCE;
  if (atFocus) return { f, atFocus, imageDistance: Infinity, magnification: Infinity, imageHeight: Infinity };

  const imageDistance = 1 / (1 / f - 1 / d);

  return { f, atFocus, imageDistance, magnification: Math.abs(imageDistance) / d, imageHeight: (-h * imageDistance) / d };
};

export const benchVerdict = (kind: BenchKind, image: BenchImage): Verdict => {
  if (image.atFocus) {
    return { severity: 'info', text: `No image: the object is at F, so the rays ${kind.isMirror ? 'reflect' : 'leave the lens'} parallel and never meet.` };
  }
  const { imageDistance, magnification } = image;
  const isReal = imageDistance > 0;
  const size = Math.abs(magnification - 1) < SAME_SIZE_MARGIN ? 'the same size' : magnification > 1 ? 'magnified' : 'diminished';
  const mirrorPlace = isReal ? 'in front of the mirror' : 'behind the mirror';
  const lensPlace = isReal ? 'on the far side of the lens' : 'on the same side as the object';
  const where = kind.isMirror ? mirrorPlace : lensPlace;

  return {
    severity: isReal ? 'success' : 'info',
    text: `${isReal ? 'Real' : 'Virtual'}, ${isReal ? 'inverted' : 'upright'}, ${size}: ${fmt(Math.abs(imageDistance))} cm ${where}.`,
  };
};

export const benchEquation = ({ objectDistance: d }: BenchControls, image: BenchImage) => {
  const focal = `${image.f < 0 ? '-' : ''}${Math.abs(image.f)}`;
  if (image.atFocus) return `\\frac{1}{d_{i}} = \\frac{1}{${focal}} - \\frac{1}{${d}} = 0`;

  return `\\begin{gathered}\\frac{1}{d_{i}} = \\frac{1}{f} - \\frac{1}{d_{o}} = \\frac{1}{${focal}} - \\frac{1}{${d}} \\;\\Rightarrow\\; d_{i} = ${texNumber(image.imageDistance)}\\,\\mathrm{cm} \\\\[4pt] m = \\frac{d_{i}}{d_{o}} = \\frac{${texNumber(Math.abs(image.imageDistance))}}{${d}} = ${texNumber(image.magnification, 3)}\\end{gathered}`;
};

export type BenchRay = { readonly yAtElement: number; readonly slope: number; readonly number: 1 | 2 | 3 };

/** The three standard rays worked out as for a lens; a mirror sends the outgoing part back the other way. Numbered as on the lesson pages: 1 parallel, 2 through F, 3 to the pole or centre. */
export const benchRays = ({ objectDistance: d, objectHeight: h }: BenchControls, image: BenchImage): BenchRay[] => {
  const rays: BenchRay[] = [
    { yAtElement: h, slope: -h / image.f, number: 1 },
    { yAtElement: 0, slope: -h / d, number: 3 },
  ];
  if (!image.atFocus && Math.abs(d - image.f) > 0.6) rays.push({ yAtElement: (-h * image.f) / (d - image.f), slope: 0, number: 2 });

  return rays;
};
