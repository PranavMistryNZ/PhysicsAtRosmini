/** Hydrogen orbit radius in nm for energy level n. */
export const orbitRadiusNm = (n: number) => 0.0529 * n * n;

/** De Broglie wavelength of the electron in nm, for hydrogen at level n. */
export const wavelengthNm = (n: number) => 0.332 * n;

/** A whole number of wavelengths fits around the orbit, so the circumference is n wavelengths. */
export const circumferenceNm = (n: number) => n * wavelengthNm(n);
