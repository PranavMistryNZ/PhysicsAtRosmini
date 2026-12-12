import { texNumber } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';

export const SOUND_SPEED = 340;
export const MAP_WIDTH_M = 10;
/** Speakers sit this far below the top of the map. */
export const SPEAKER_ROW_M = 0.6;
export const MAX_LISTENER_X = 4.8;
export const MIN_LISTENER_Y = 0.5;
const LOUD_ABOVE = 0.85;
const QUIET_BELOW = 0.15;

/** Loudness of the time-averaged pattern, 0 to 1, from the path difference in metres. */
export const averageLoudness = (pathDifference: number, wavelength: number, isAntiphase: boolean) => Math.cos(Math.PI * (pathDifference / wavelength + (isAntiphase ? 0.5 : 0))) ** 2;

export type SoundReading = {
  readonly wavelength: number;
  readonly firstDistance: number;
  readonly secondDistance: number;
  readonly pathDifference: number;
  readonly wavelengths: number;
  readonly verdict: 'loud' | 'quiet' | 'between';
};

export const soundReading = (hertz: number, separation: number, x: number, y: number, isAntiphase: boolean): SoundReading => {
  const wavelength = SOUND_SPEED / hertz;
  const firstDistance = Math.hypot(x + separation / 2, y);
  const secondDistance = Math.hypot(x - separation / 2, y);
  const pathDifference = Math.abs(firstDistance - secondDistance);
  const loudness = averageLoudness(pathDifference, wavelength, isAntiphase);

  return {
    wavelength,
    firstDistance,
    secondDistance,
    pathDifference,
    wavelengths: pathDifference / wavelength,
    verdict: loudness > LOUD_ABOVE ? 'loud' : loudness < QUIET_BELOW ? 'quiet' : 'between',
  };
};

const FIGURES = 3;

/** Exam working for the two-speaker sim, from the same reading the map and readout use. */
export const soundWorking = (hertz: number, separation: number, x: number, y: number, isAntiphase: boolean): WorkingStep[] => {
  const { wavelength, firstDistance, secondDistance, pathDifference, wavelengths, verdict } = soundReading(hertz, separation, x, y, isAntiphase);
  const half = separation / 2;
  const result = { loud: '**loud**', quiet: '**quiet**', between: '**in between**, because it is neither a whole nor a half number' }[verdict];
  const rule = isAntiphase
    ? 'The speakers are in antiphase, so the rule swaps: a whole number of wavelengths gives **quiet** and a half number gives **loud**.'
    : 'The speakers are in phase: a whole number of wavelengths gives **loud** (constructive) and a half number gives **quiet** (destructive).';

  return [
    { title: 'Wavelength', text: `$\\lambda = \\dfrac{v}{f} = \\dfrac{${SOUND_SPEED}}{${hertz}} = ${texNumber(wavelength, FIGURES)}\\ \\text{m}$` },
    {
      title: 'Distances to the listener',
      text: `Put the speakers at $S_1(${texNumber(-half, FIGURES)}, 0)$ and $S_2(${texNumber(half, FIGURES)}, 0)$ and the listener at $P(${texNumber(x, FIGURES)}, ${texNumber(y, FIGURES)})$. Pythagoras: $S_1P = \\sqrt{(${texNumber(x, FIGURES)} +${texNumber(half, FIGURES)})^2 + ${texNumber(y, FIGURES)}^2} = ${texNumber(firstDistance, FIGURES)}\\ \\text{m}$ and $S_2P = \\sqrt{(${texNumber(x, FIGURES)} - ${texNumber(half, FIGURES)})^2 + ${texNumber(y, FIGURES)}^2} = ${texNumber(secondDistance, FIGURES)}\\ \\text{m}$.`,
    },
    { title: 'Path difference', text: `$\\Delta L = |S_1P - S_2P| = |${texNumber(firstDistance, FIGURES)} - ${texNumber(secondDistance, FIGURES)}| = ${texNumber(pathDifference, FIGURES)}\\ \\text{m}$` },
    { title: 'In wavelengths', text: `$\\dfrac{\\Delta L}{\\lambda} = \\dfrac{${texNumber(pathDifference, FIGURES)}}{${texNumber(wavelength, FIGURES)}} = ${texNumber(wavelengths, FIGURES)}$` },
    { title: 'Loud or quiet', text: `${rule} With $${texNumber(wavelengths, FIGURES)}$ wavelengths, the result is ${result}.` },
    { title: 'Sense check', text: 'The exam trap is the antiphase case: the path difference is the same, but loud and quiet swap. Whole and half numbers are only exact for ideal points, so allow a little either side.' },
  ];
};

export type OrderRow = {
  readonly order: number;
  readonly sine: number;
  readonly degrees: number;
  readonly x: number;
  readonly smallAngleX: number;
  readonly errorPercent: number;
};

export type GratingCalculation = {
  readonly spacing: number;
  readonly ratio: number;
  readonly maxOrder: number;
  readonly rows: readonly OrderRow[];
  readonly missingSine: number;
};

export const gratingCalculation = (linesPerMm: number, nm: number, screenM: number): GratingCalculation => {
  const spacing = 1 / (linesPerMm * 1000);
  const wavelength = nm * 1e-9;
  const ratio = spacing / wavelength;
  const maxOrder = Math.floor(ratio - 1e-9);
  const rows = Array.from({ length: maxOrder }, (_, i): OrderRow => {
    const order = i + 1;
    const sine = (order * wavelength) / spacing;
    const theta = Math.asin(sine);
    const x = screenM * Math.tan(theta);
    const smallAngleX = (order * wavelength * screenM) / spacing;

    return { order, sine, degrees: (theta * 180) / Math.PI, x, smallAngleX, errorPercent: ((smallAngleX - x) / x) * 100 };
  });

  return { spacing, ratio, maxOrder, rows, missingSine: ((maxOrder + 1) * wavelength) / spacing };
};
