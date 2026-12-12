import { texNumber } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';

/** A plucked string against a reference tone: v = sqrt(T / mu) and f1 = v / 2L. */
export const OPEN_LENGTH = 0.65;
export const MAX_FRET = 0.15;
export const LINEAR_DENSITY = 0.0005;
export const STRING_REFERENCE = 330;
const IN_TUNE_WITHIN = 0.05;

export const waveSpeed = (tension: number, linearDensity: number) => Math.sqrt(tension / linearDensity);

export const fundamental = (speed: number, length: number) => speed / (2 * length);

export const lengthForFrequency = (speed: number, frequency: number) => speed / (2 * frequency);

export const tensionForFrequency = (frequency: number, length: number, linearDensity: number) => linearDensity * (2 * length * frequency) ** 2;

/** Whether a finger stop can make the vibrating length this long (between the open string and the last fret). */
export const isLengthReachable = (length: number) => length >= OPEN_LENGTH - MAX_FRET && length <= OPEN_LENGTH;

export type TuningAdvice = 'sharp' | 'flat' | 'in tune';

export const tuningAdvice = (frequency: number, reference: number): TuningAdvice => {
  if (Math.abs(frequency - reference) < IN_TUNE_WITHIN) return 'in tune';

  return frequency > reference ? 'sharp' : 'flat';
};

/** Exam working for tuning the string against the reference by beats, from the tension and finger stop shown. */
export const tuningWorking = (tension: number, fret: number): WorkingStep[] => {
  const length = OPEN_LENGTH - fret;
  const speed = waveSpeed(tension, LINEAR_DENSITY);
  const f1 = fundamental(speed, length);
  const advice = tuningAdvice(f1, STRING_REFERENCE);
  const beat = Math.abs(f1 - STRING_REFERENCE);
  const neededTension = tensionForFrequency(STRING_REFERENCE, length, LINEAR_DENSITY);
  const neededLength = lengthForFrequency(speed, STRING_REFERENCE);
  const reference = texNumber(STRING_REFERENCE, 3);
  const beatText = texNumber(beat, 3);
  const mu = texNumber(LINEAR_DENSITY, 3);
  const lengthText = texNumber(length, 3);

  const lengthOption = isLengthReachable(neededLength)
    ? ` Or keep the tension and set $L = \\frac{v}{2f} = ${texNumber(neededLength, 3)}$ m.`
    : ' The finger stop cannot reach the length needed, so change the tension.';
  const tensionText = `Set $f_1 = ${reference}$ Hz: $T = 4L^2 f^2 \\mu = 4 \\times ${lengthText}^2 \\times ${reference}^2 \\times ${mu} = ${texNumber(neededTension, 3)}$ N (now ${texNumber(tension, 3)} N).${lengthOption}`;
  const inTuneText = 'The beat frequency is about $0$ Hz, so the string is in tune and no change is needed. Beats stop when $f_1 = f_{\\text{ref}}$.';
  const tuneStep: WorkingStep = { title: 'Tension for no beats', text: advice === 'in tune' ? inTuneText : tensionText };

  const candidates: WorkingStep = {
    title: 'Which side of the reference',
    text: `The string could be at $f_{\\text{ref}} + f_{\\text{beat}} = ${texNumber(STRING_REFERENCE + beat, 4)}$ Hz or $f_{\\text{ref}} - f_{\\text{beat}} = ${texNumber(STRING_REFERENCE - beat, 4)}$ Hz. Tightening raises $f$: if the beats slow down when you tighten, the string was flat; if they speed up, it was sharp. Here the string is ${advice}, so $f_1 = ${texNumber(f1, 4)}$ Hz.`,
  };

  return [
    { title: 'Speed of waves on the string', text: `$v = \\sqrt{\\frac{T}{\\mu}} = \\sqrt{\\frac{${texNumber(tension, 3)}}{${mu}}} = ${texNumber(speed, 3)}$ m s$^{-1}$.` },
    { title: 'Vibrating length', text: `$L = L_{\\text{open}} - \\text{fret} = ${texNumber(OPEN_LENGTH, 3)} - ${texNumber(fret, 3)} = ${lengthText}$ m.` },
    { title: 'Fundamental frequency', text: `$f_1 = \\frac{v}{2L} = \\frac{${texNumber(speed, 3)}}{2 \\times ${lengthText}} = ${texNumber(f1, 4)}$ Hz.` },
    { title: 'Beat frequency', text: `$f_{\\text{beat}} = |f_1 - f_{\\text{ref}}| = |${texNumber(f1, 4)} - ${reference}| = ${beatText}$ Hz.` },
    candidates,
    tuneStep,
  ];
};
