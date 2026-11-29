import type { Verdict } from './superpositionMaths';

export const SPEED_OF_SOUND = 340;
export const ROOM_WIDTH_M = 8;
export const ROOM_DEPTH_M = 4.6;
export const SPEAKER_Y_M = 0.35;
export const LISTENER_MAX_X_M = 3.8;
export const LISTENER_MIN_Y_M = 1.2;
export const GRID_X = 200;
export const GRID_Y = Math.round((GRID_X * ROOM_DEPTH_M) / ROOM_WIDTH_M);
const WHOLE_MARGIN = 0.1;

export type Position = readonly [number, number];

export const speakerPositions = (separationM: number): readonly [Position, Position] => [
  [-separationM / 2, SPEAKER_Y_M],
  [separationM / 2, SPEAKER_Y_M],
];

const distance = (from: Position, x: number, y: number) => Math.hypot(x - from[0], y - from[1]);

/** Distance from each speaker to the centre of every grid cell. */
export const distanceGrids = (separationM: number) => {
  const [s1, s2] = speakerPositions(separationM);
  const r1 = new Float32Array(GRID_X * GRID_Y);
  const r2 = new Float32Array(GRID_X * GRID_Y);

  for (let j = 0; j < GRID_Y; j++) {
    for (let i = 0; i < GRID_X; i++) {
      const x = ((i + 0.5) / GRID_X) * ROOM_WIDTH_M - ROOM_WIDTH_M / 2;
      const y = ((j + 0.5) / GRID_Y) * ROOM_DEPTH_M;
      r1[j * GRID_X + i] = distance(s1, x, y);
      r2[j * GRID_X + i] = distance(s2, x, y);
    }
  }

  return { r1, r2 };
};

export const wavelengthOf = (frequencyHz: number) => SPEED_OF_SOUND / frequencyHz;

/** Brightness 0 to 1 of a cell: the sound at an instant, or the average loudness. `flip` is 1 when S2 is wired backwards. */
export const cellIntensity = (r1: number, r2: number, frequencyHz: number, omegaT: number, flip: 0 | 1, isAverage: boolean) => {
  const wavenumber = (2 * Math.PI * frequencyHz) / SPEED_OF_SOUND;
  const offset = flip * Math.PI;

  if (isAverage) return Math.cos((wavenumber * (r2 - r1) + offset) / 2) ** 2;

  return 0.5 + 0.25 * (Math.cos(wavenumber * r1 - omegaT) + Math.cos(wavenumber * r2 - omegaT + offset));
};

/** Average loudness, 0 to 1, at a point in the room. */
export const loudness = (x: number, y: number, separationM: number, frequencyHz: number, flip: 0 | 1) => {
  const [s1, s2] = speakerPositions(separationM);
  const pathDifference = distance(s2, x, y) - distance(s1, x, y);

  return Math.cos(Math.PI * (pathDifference / wavelengthOf(frequencyHz) + flip / 2)) ** 2;
};

export const listenerReading = (x: number, y: number, separationM: number, frequencyHz: number) => {
  const [s1, s2] = speakerPositions(separationM);
  const d1 = distance(s1, x, y);
  const d2 = distance(s2, x, y);
  const pathDifference = Math.abs(d2 - d1);

  return { wavelength: wavelengthOf(frequencyHz), d1, d2, pathDifference, wavelengths: pathDifference / wavelengthOf(frequencyHz) };
};

const pathDifferenceText = (wavelengths: number, isWhole: boolean) => {
  const whole = Math.round(wavelengths);
  if (isWhole) return whole === 0 ? '0 (P is the same distance from both speakers)' : `${whole} whole wavelength${whole === 1 ? '' : 's'}`;

  const lead = Math.floor(wavelengths);

  return `${lead || ''}½ ${lead ? 'wavelengths' : 'a wavelength'}`;
};

export const listenerVerdict = (wavelengths: number, flip: 0 | 1): Verdict => {
  const fraction = wavelengths - Math.floor(wavelengths);
  const isWhole = fraction < WHOLE_MARGIN || fraction > 1 - WHOLE_MARGIN;
  const isHalf = Math.abs(fraction - 0.5) < WHOLE_MARGIN;
  const isLoud = (isWhole && !flip) || (isHalf && flip === 1);
  const isQuiet = (isHalf && !flip) || (isWhole && flip === 1);
  const why = flip ? " (S2's wires are swapped, so the speakers start in antiphase and the result is reversed)" : '';
  const path = pathDifferenceText(wavelengths, isWhole);

  if (isLoud) return { severity: 'success', text: `Path difference ≈ ${path}. The waves arrive at P in phase${why}: compression meets compression. They superpose constructively, the amplitude is large, so P is LOUD.` };
  if (isQuiet) return { severity: 'error', text: `Path difference ≈ ${path}. The waves arrive at P in antiphase${why}: compression meets rarefaction. They superpose destructively and cancel, so P is QUIET.` };

  return { severity: 'info', text: 'The path difference is neither a whole number nor a half-number of wavelengths, so the waves are partly out of step. The sound at P is in between loud and quiet.' };
};
