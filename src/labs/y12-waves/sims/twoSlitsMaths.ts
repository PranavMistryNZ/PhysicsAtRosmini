import type { Verdict } from './superpositionMaths';

export const LIGHT_COLORS = [
  { nm: 650, name: 'Red', hex: '#ff3b3b' },
  { nm: 532, name: 'Green', hex: '#2fe05a' },
  { nm: 450, name: 'Blue', hex: '#4d7cff' },
] as const;

/** Path difference to each band, in wavelengths. */
export const BANDS = [
  { value: 0, name: 'Central bright' },
  { value: 0.5, name: '1st dark' },
  { value: 1, name: '1st bright' },
  { value: 1.5, name: '2nd dark' },
  { value: 2, name: '2nd bright' },
] as const;

const REFERENCE_NM = 532;
const ORDINALS = ['', '1st', '2nd', '3rd'];

const wavelengthsText = (band: number) => (band === 0.5 ? '½' : band === 1.5 ? '1½' : String(band));

export const isBright = (band: number) => Number.isInteger(band);

/** Distance between neighbouring bands, as a fraction of the screen height. */
export const bandSpacing = (screenHeight: number, wavelengthNm: number) => screenHeight * 0.135 * (wavelengthNm / REFERENCE_NM);

/** Brightness 0 to 1 at `offset` pixels from the screen centre. */
export const screenBrightness = (offset: number, spacing: number, screenHeight: number) => Math.cos((Math.PI * offset) / spacing) ** 2 * Math.exp(-((offset / (screenHeight * 0.55)) ** 2));

export const slitReading = (band: number, wavelengthNm: number) => {
  const bright = isBright(band);
  const nm = Math.round(band * wavelengthNm);
  const lambdas = band === 0 ? '0' : `${wavelengthsText(band)}λ`;
  const target = band === 0 ? 'the central bright band' : `the ${ORDINALS[Math.ceil(band)]} ${bright ? 'bright' : 'dark'} band`;
  const text =
    band === 0
      ? 'At the centre the two slits are the same distance away, so the path difference is zero. The waves arrive in phase (crest meets crest), superpose constructively and give a large amplitude: a bright band.'
      : `To ${target}, the light from one slit travels ${nm} nm (${lambdas}) further. That's ${bright ? 'a whole number' : 'a half-number'} of wavelengths, so the waves arrive ${bright ? 'in phase: crest meets crest. They superpose constructively and the screen is bright.' : 'in antiphase: crest meets trough. They superpose destructively and cancel, so the screen is dark.'}`;
  const verdict: Verdict = { severity: bright ? 'success' : 'error', text };

  return { pathDifference: band === 0 ? '0' : `${lambdas} = ${nm} nm`, phase: bright ? 'in phase' : 'in antiphase', result: bright ? 'bright band' : 'dark band', verdict };
};

export const bandLabel = (band: number) => (band === 0 ? 'centre' : isBright(band) ? 'bright' : 'dark');
