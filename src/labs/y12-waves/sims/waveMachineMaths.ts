export const MACHINE_LENGTH_M = 8;
export const MACHINE_PARTICLES = 80;
export const MAX_AMPLITUDE_M = 0.5;
const PARTICLE_SPACING_M = MACHINE_LENGTH_M / MACHINE_PARTICLES;

export type MachineSettings = { readonly frequency: number; readonly speed: number; readonly amplitude: number };

export const DEFAULT_MACHINE: MachineSettings = { frequency: 1, speed: 2, amplitude: 0.3 };

export const wavelengthOf = ({ frequency, speed }: MachineSettings) => speed / frequency;
export const periodOf = ({ frequency }: MachineSettings) => 1 / frequency;
export const wavesOnScreen = (settings: MachineSettings) => MACHINE_LENGTH_M / wavelengthOf(settings);

/** Position along the machine in metres of particle i. */
export const particleX = (i: number) => i * PARTICLE_SPACING_M;

/** True once the wave front has reached position x. */
export const hasArrived = (x: number, seconds: number, settings: MachineSettings) => seconds * settings.speed >= x;

/** Phase at position x and time t. */
const phaseAt = (x: number, seconds: number, settings: MachineSettings) => 2 * Math.PI * settings.frequency * seconds - (2 * Math.PI * x) / wavelengthOf(settings);

export const displacementAt = (x: number, seconds: number, settings: MachineSettings) => settings.amplitude * Math.sin(phaseAt(x, seconds, settings));

/** Longitudinal shift in metres, scaled down so neighbours do not overlap when the amplitude is large. */
export const visibleShift = (shift: number, settings: MachineSettings) => shift * Math.min(1, (0.85 * wavelengthOf(settings)) / (2 * Math.PI * Math.max(settings.amplitude, 1e-6)));

/** Positions of compressions (isCompression) or rarefactions with index n, which sit where the phase is 0 or pi. */
export const bandAt = (n: number, seconds: number, settings: MachineSettings, isCompression: boolean) => {
  const wavenumber = (2 * Math.PI) / wavelengthOf(settings);
  const offset = isCompression ? 0 : Math.PI;

  return (2 * Math.PI * settings.frequency * seconds - 2 * Math.PI * n - offset) / wavenumber;
};

/** Position of the first crest that has a whole visible wavelength after it, or undefined while the wave is still short. */
export const firstBracketedCrest = (seconds: number, settings: MachineSettings) => {
  const wavelength = wavelengthOf(settings);
  const wavenumber = (2 * Math.PI) / wavelength;
  const visibleEnd = Math.min(MACHINE_LENGTH_M, seconds * settings.speed);

  for (let n = -2; n < 40; n++) {
    const crest = (2 * Math.PI * settings.frequency * seconds - Math.PI / 2 - 2 * Math.PI * n) / wavenumber;
    if (crest > 0.2 && crest + wavelength < visibleEnd - 0.05) return crest;
  }
};
