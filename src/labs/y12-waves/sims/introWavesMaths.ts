export const INTRO_WAVE_HZ = 0.5;
export const NARROW_CANVAS_PX = 600;
/** Shift amplitude as a fraction of span over wavenumber. Below 1, so neighbouring particles never cross. */
const SHIFT_FRACTION = 0.55;

export const cyclesAcross = (width: number) => (width < NARROW_CANVAS_PX ? 1.5 : 2.5);

const phaseOf = (u: number, cycles: number, seconds: number) => 2 * Math.PI * cycles * u - 2 * Math.PI * INTRO_WAVE_HZ * seconds;

/** Upward displacement, as a fraction of the amplitude, of the point a fraction u along the rope. */
export const transverseDisplacement = (u: number, cycles: number, seconds: number) => Math.sin(phaseOf(u, cycles, seconds));

/** Sideways shift in pixels of the particle a fraction u along the medium. */
export const longitudinalShift = (u: number, cycles: number, seconds: number, spanPx: number) => {
  const wavenumber = 2 * Math.PI * cycles;
  return ((SHIFT_FRACTION / wavenumber) * spanPx) * Math.sin(phaseOf(u, cycles, seconds));
};

export const maxLongitudinalShift = (cycles: number, spanPx: number) => (SHIFT_FRACTION / (2 * Math.PI * cycles)) * spanPx;

/** How squashed together the particles are, 1 at a compression and -1 at a rarefaction. */
export const compressionLevel = (u: number, cycles: number, seconds: number) => Math.cos(phaseOf(u, cycles, seconds));

/** Fraction along the medium of the compression (isCompression) or rarefaction with index m. */
export const bandPosition = (m: number, cycles: number, seconds: number, isCompression: boolean) => {
  const offset = isCompression ? Math.PI : 0;
  return (offset + 2 * Math.PI * INTRO_WAVE_HZ * seconds + 2 * Math.PI * m) / (2 * Math.PI * cycles);
};
