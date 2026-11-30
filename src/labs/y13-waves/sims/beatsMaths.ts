/** Beats: two close frequencies, drawn with a slowed carrier so the envelope is easy to see. */
export const DISPLAY_CARRIER = 11;
export const DISPLAY_WINDOW = 1;
export const BEAT_PHASE_RATE = 2;
const MIN_DISPLAY_BEAT = 0.5;
const MAX_DISPLAY_BEAT = 10;

export const beatFrequency = (f1: number, f2: number) => Math.abs(f1 - f2);

export const noteFrequency = (f1: number, f2: number) => (f1 + f2) / 2;

/** Component frequencies actually drawn, with the beat clamped to what the eye can follow. */
export const displayFrequencies = (f1: number, f2: number) => {
  const beat = Math.max(MIN_DISPLAY_BEAT, Math.min(beatFrequency(f1, f2), MAX_DISPLAY_BEAT));

  return { beat, first: DISPLAY_CARRIER - beat / 2, second: DISPLAY_CARRIER + beat / 2 };
};

/** Loudness envelope of two equal waves with beat frequency fb at time t. */
export const envelopeAt = (beat: number, seconds: number) => Math.abs(Math.cos(Math.PI * beat * seconds));

/** Mystery-string game. */
export const REFERENCE_FREQUENCY = 440;
const MIN_OFFSET = 2;
const MAX_OFFSET = 8;
export const LAMP_THRESHOLD = 0.93;

export type BeatString = { readonly frequency: number; readonly fewestMoves: number };

/** String detuned from the reference by 2 to 8 Hz, sharp or flat. */
export const newBeatString = (random: () => number): BeatString => {
  let offset = 0;
  while (Math.abs(offset) < MIN_OFFSET) offset = Math.round(random() * 2 * MAX_OFFSET - MAX_OFFSET);

  return { frequency: REFERENCE_FREQUENCY + offset, fewestMoves: Math.abs(offset) };
};

export const isLampOn = (beat: number, seconds: number) => beat === 0 || envelopeAt(beat, seconds) > LAMP_THRESHOLD;
