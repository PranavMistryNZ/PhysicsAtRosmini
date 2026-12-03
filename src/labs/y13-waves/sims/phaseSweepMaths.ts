const STOP_STEP_DEG = 90;
const STOP_COUNT = 4;
const HOLD_SECONDS = 1.5;
const MOVE_SECONDS = 2;
const LEG_SECONDS = HOLD_SECONDS + MOVE_SECONDS;

/** Phase of the sweep after `seconds`: holds at each quarter cycle, then slides to the next, repeating every 360 degrees. */
export const sweepPhase = (seconds: number) => {
  const cycleSeconds = seconds % (STOP_COUNT * LEG_SECONDS);
  const leg = Math.floor(cycleSeconds / LEG_SECONDS);
  const moving = Math.max(0, cycleSeconds - leg * LEG_SECONDS - HOLD_SECONDS);

  return STOP_STEP_DEG * (leg + moving / MOVE_SECONDS);
};

/** Seconds into the sweep at which it holds at this phase, so a paused sweep can resume from the slider. */
export const sweepSecondsAt = (phaseDeg: number) => {
  const leg = Math.floor(phaseDeg / STOP_STEP_DEG) % STOP_COUNT;
  const moving = phaseDeg % STOP_STEP_DEG;

  return leg * LEG_SECONDS + (moving ? HOLD_SECONDS + (moving / STOP_STEP_DEG) * MOVE_SECONDS : 0);
};

const CAPTIONS: Readonly<Record<number, string>> = {
  0: 'In phase: the crests line up and the waves move together.',
  90: 'A quarter of a cycle apart: Wave 2 reaches each crest a quarter of a period after Wave 1.',
  180: 'Exactly out of phase: each crest of Wave 2 lines up with a trough of Wave 1.',
  270: 'Three quarters of a cycle apart, which is the same as Wave 2 being a quarter of a cycle ahead.',
};

/** Explanation for a quarter-cycle phase difference, undefined between them. */
export const phaseCaption = (phaseDeg: number) => CAPTIONS[Math.round(phaseDeg) % 360];
