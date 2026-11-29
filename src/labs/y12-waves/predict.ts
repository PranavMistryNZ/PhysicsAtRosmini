export type PredictionVerdict = 'empty' | 'correct' | 'wrong';

/** Judges a typed answer. A comma is accepted as the decimal point. */
export const judgePrediction = (typed: string, want: number, tolerance: number): PredictionVerdict => {
  const value = Number.parseFloat(typed.replace(',', '.'));
  if (!Number.isFinite(value)) return 'empty';

  return Math.abs(value - want) <= tolerance ? 'correct' : 'wrong';
};
