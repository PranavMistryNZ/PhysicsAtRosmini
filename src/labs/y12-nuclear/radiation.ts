export type RadiationType = 'a' | 'b' | 'g';

export type SourceChoice = RadiationType | 'x';

export type Absorber = 'none' | 'paper' | 'al' | 'pb';

export const BACKGROUND_PER_MINUTE = 30;

/** What the mystery source can be, one at random. */
export const MYSTERY_MIXES: readonly (readonly RadiationType[])[] = [['a', 'g'], ['b'], ['b', 'g'], ['a', 'b'], ['g']];

/** The fraction of each radiation an absorber stops. */
export const STOPPED: Readonly<Record<Absorber, Readonly<Record<RadiationType, number>>>> = {
  none: { a: 0, b: 0, g: 0 },
  paper: { a: 1, b: 0.02, g: 0 },
  al: { a: 1, b: 0.98, g: 0.05 },
  pb: { a: 1, b: 1, g: 0.75 },
};

const COUNT_RATE: Readonly<Record<RadiationType, number>> = { a: 600, b: 640, g: 420 };

/** The fraction that still reaches the counter with the magnetic field on. */
const REACHES_WITH_FIELD: Readonly<Record<RadiationType, number>> = { a: 0.8, b: 0.03, g: 1 };

export const ABSORBER_NAMES: Readonly<Record<Absorber, string>> = { none: 'No absorber', paper: 'Paper', al: 'Aluminium, 3 mm', pb: 'Lead, 2 cm' };

export const RADIATION_NAMES: Readonly<Record<RadiationType, string>> = { a: 'alpha', b: 'beta', g: 'gamma' };

export const typesEmitted = (source: SourceChoice, mystery: readonly RadiationType[]): readonly RadiationType[] => (source === 'x' ? mystery : [source]);

/** The mean count per minute at the counter, background included. */
export const expectedCountPerMinute = (types: readonly RadiationType[], absorber: Absorber, hasField: boolean) =>
  BACKGROUND_PER_MINUTE + types.reduce((sum, type) => sum + COUNT_RATE[type] * (1 - STOPPED[absorber][type]) * (hasField ? REACHES_WITH_FIELD[type] : 1), 0);

export const correctedCount = (count: number) => Math.max(0, count - BACKGROUND_PER_MINUTE);

export type Reading = { readonly label: string; readonly count: number };

/** A new reading replaces an older one with the same label. */
export const recordReading = (readings: readonly Reading[], reading: Reading): readonly Reading[] => [...readings.filter(({ label }) => label !== reading.label), reading];

export const readingLabel = (absorber: Absorber, hasField: boolean) => ABSORBER_NAMES[absorber] + (hasField ? ' + field' : '');

export const revealText = (mystery: readonly RadiationType[]) => `The mystery source emits ${mystery.map((type) => RADIATION_NAMES[type]).join(' and ')}. Did your readings show that?`;
