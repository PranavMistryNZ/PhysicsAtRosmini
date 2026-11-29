export type LoopSetup = { readonly field: number; readonly speed: number; readonly side: number; readonly fieldWidth: number; readonly resistance: number };
export type LoopPoint = readonly [time: number, flux: number, emf: number];

const HOLD_SECONDS = 1.4;
const SWEEPS_PER_PASS = 6;

export const loopStart = ({ side }: LoopSetup) => -side - 0.04;
export const loopEnd = ({ fieldWidth }: LoopSetup) => fieldWidth + 0.04;

/** Flux, emf, current and braking force for a loop whose left edge is at x (the field fills 0 to the field width). */
export const loopState = (x: number, setup: LoopSetup) => {
  const { field, speed, side, fieldWidth, resistance } = setup;
  const right = x + side;
  const overlap = Math.max(0, Math.min(right, fieldWidth) - Math.max(x, 0));
  const isRightIn = right > 0 && right < fieldWidth;
  const isLeftIn = x > 0 && x < fieldWidth;
  const fluxRate = field * side * speed * (Number(isRightIn) - Number(isLeftIn));
  const emf = -fluxRate;
  const current = emf / resistance;

  return { flux: field * side * overlap, fluxRate, emf, current, force: isRightIn !== isLeftIn ? Math.abs(field * current * side) : 0, isRightIn, isLeftIn, overlap };
};

export const describeLoop = (state: ReturnType<typeof loopState>) => {
  if (state.overlap <= 0) return 'outside the field';
  if (state.isRightIn && !state.isLeftIn) return 'entering the field';
  if (!state.isRightIn && state.isLeftIn) return 'leaving the field';

  return state.isRightIn && state.isLeftIn ? 'fully inside the field' : 'covering the whole field';
};

/** The loop crossing the field, played in slow motion, and the graph history. */
export class LoopRun {
  x = 0;
  t = 0;
  hist: LoopPoint[] = [];
  isPlaying = true;
  private hold = 0;

  reset(setup: LoopSetup) {
    this.x = loopStart(setup);
    this.t = 0;
    this.hist = [];
    this.hold = 0;
  }

  step(deltaSeconds: number, setup: LoopSetup) {
    if (!this.isPlaying) return;
    if (this.hold > 0) {
      this.hold -= deltaSeconds;
      if (this.hold <= 0) this.reset(setup);

      return;
    }

    const passSeconds = (loopEnd(setup) - loopStart(setup)) / setup.speed;
    const slowed = (deltaSeconds * passSeconds) / SWEEPS_PER_PASS;
    this.x += setup.speed * slowed;
    this.t += slowed;
    const { flux, emf } = loopState(this.x, setup);
    this.hist.push([this.t, flux, emf]);
    if (this.x >= loopEnd(setup)) {
      this.x = loopEnd(setup);
      this.hold = HOLD_SECONDS;
    }
  }
}
