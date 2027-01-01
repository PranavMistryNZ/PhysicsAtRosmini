import { WorkedSolver, type SolverField, type SolverStep } from '../../../components/content/WorkedSolver';
import { texNumber as n } from '../../../simulation/texNumber';
import { benchImage, benchVerdict, LENS_KINDS, MIRROR_KINDS, type BenchKind } from './imageFormation';

type Kinds = readonly [converging: BenchKind, diverging: BenchKind];

/** How the magnification compares with 1, keyed by `Math.sign(m - 1)`. */
const SIZE_COMPARE: Readonly<Record<number, string>> = { [-1]: '< 1', 0: '= 1', 1: '> 1' };

const fieldsFor = (isMirror: boolean): readonly SolverField[] => [
  { label: `f (cm): + for a ${isMirror ? 'concave mirror' : 'converging lens'}, − for a ${isMirror ? 'convex mirror' : 'diverging lens'}`, initial: '20' },
  { label: 'Object distance, d_o (cm)', initial: '30' },
  { label: 'Object height, h_o (cm)', initial: '4' },
];

const kindsOf = (kinds: readonly BenchKind[]): Kinds => {
  const [converging, diverging] = kinds;
  if (!converging || !diverging) throw new Error('image solver needs a converging and a diverging kind');

  return [converging, diverging];
};

/** The worked steps for the image of an object, from a signed focal length; undefined when the numbers cannot describe one. */
export const imageSteps =
  ([converging, diverging]: Kinds) =>
  ([f = NaN, d = NaN, h = NaN]: readonly number[]): readonly SolverStep[] | undefined => {
    if (!(d > 0 && h > 0) || !Number.isFinite(f) || f === 0) return undefined;

    // Words go in the titles, which wrap; a formula line does not, so each one stays short enough for a phone.
    const kind = f > 0 ? converging : diverging;
    const image = benchImage(kind, { objectDistance: d, focalLength: Math.abs(f), objectHeight: h });
    const verdict = benchVerdict(kind, image).text;
    const sign = { title: `1 · ${kind.label}, so f is ${f > 0 ? 'positive' : 'negative'}.`, tex: `f = ${n(f)}\\,\\mathrm{cm}` };
    if (image.atFocus) return [sign, { title: '2 · Image distance.', tex: `\\frac{1}{d_{i}} = \\frac{1}{${n(f)}} - \\frac{1}{${n(d)}} = 0` }, { title: `3 · ${verdict}`, tex: 'd_{o} = f' }];

    const { imageDistance, magnification, imageHeight } = image;
    const sideSign = imageDistance > 0 ? '> 0' : '< 0';
    const sizeCompare = SIZE_COMPARE[Math.sign(magnification - 1)];

    return [
      sign,
      { title: '2 · Image distance.', tex: `\\frac{1}{d_{i}} = \\frac{1}{${n(f)}} - \\frac{1}{${n(d)}} \\Rightarrow d_{i} = ${n(imageDistance)}\\,\\mathrm{cm}` },
      { title: '3 · Magnification.', tex: `m = \\frac{|d_{i}|}{d_{o}} = \\frac{${n(Math.abs(imageDistance))}}{${n(d)}} = ${n(magnification)}` },
      { title: '4 · Image height.', tex: `h_{i} = m\\,h_{o} = ${n(Math.abs(imageHeight))}\\,\\mathrm{cm}` },
      { title: `5 · ${verdict}`, tex: `d_{i} ${sideSign},\\; m ${sizeCompare}` },
    ];
  };

const mirrorSteps = imageSteps(kindsOf(MIRROR_KINDS));
const lensSteps = imageSteps(kindsOf(LENS_KINDS));
const INVALID_TEXT = 'Enter a focal length that is not zero, and a positive object distance and height.';

export const MirrorSolver = () => <WorkedSolver fields={fieldsFor(true)} solve={mirrorSteps} invalidText={INVALID_TEXT} />;

export const LensSolver = () => <WorkedSolver fields={fieldsFor(false)} solve={lensSteps} invalidText={INVALID_TEXT} />;
