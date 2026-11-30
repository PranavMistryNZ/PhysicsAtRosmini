export type CoilMode = 'drag' | 'auto' | 'drop' | 'const' | 'push';
export type CoilParams = { readonly turns: number; readonly strength: number; readonly speed: number };
export type CoilPoint = readonly [time: number, flux: number, emf: number];

const GRAVITY = 9.8;
const FIELD_SCALE = 0.04;
const LOOP_AREA = Math.PI * 0.02 * 0.02;
export const COIL_BOTTOM = -0.34;
export const COIL_TOP = 0.36;
const DROP_START = -0.07;
const DROP_END = 0.2;
const REST_AFTER_PASS_SECONDS = 1.6;
const PUSH_AMPLITUDE = 0.135;
const AUTO_LIMIT = 0.3;
const DRAG_LIMIT = 0.33;
export const MAGNET_LENGTH = 0.11;
/** Fixed graph axes in every mode, so a bigger speed, N or B shows as a bigger peak, not a rescaled graph. */
export const EMF_AXIS = 2;
export const FLUX_AXIS = 2e-4;

/** How much slower than real time each mode plays. */
export const SLOWDOWN: Record<CoilMode, number> = { drop: 0.1, const: 0.25, push: 0.5, drag: 1, auto: 0.5 };

export const CAPTIONS: Record<CoilMode, string> = {
  drop: "Drop mode releases the magnet just above the coil and plays at one-tenth speed. The graph's time axis shows real time.",
  const: 'Plays at quarter speed. Compare the two pulses with the drop mode.',
  push: 'Plays at half speed. The magnet comes up to the mouth of the coil and back out again.',
  auto: 'The magnet moves back and forth through the coil at the speed you set (shown at half speed; the time axis is real time). Change the speed while it runs and watch the emf peaks grow or shrink: double the speed, double the emf. The faint needles mark the biggest emf at the current speed.',
  drag: 'Drag the magnet through the coil slowly, then quickly, and compare the meter and the emf graph: a faster change in flux gives a bigger emf. Hold it still and the emf drops to zero. The faint needles mark the biggest emf in each drag.',
};

const fieldShape = (y: number) => Math.pow(1 + (y / FIELD_SCALE) ** 2, -1.5);
const fieldShapeSlope = (y: number) => ((-3 * y) / FIELD_SCALE ** 2) * Math.pow(1 + (y / FIELD_SCALE) ** 2, -2.5);
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** Flux through one turn, its rate of change and the induced emf for a magnet at height y moving at v. */
export const coilSample = (y: number, v: number, orientation: 1 | -1, { turns, strength }: CoilParams) => {
  const flux = orientation * strength * LOOP_AREA * fieldShape(y);
  const fluxRate = orientation * strength * LOOP_AREA * fieldShapeSlope(y) * v;

  return { flux, fluxRate, emf: -turns * fluxRate };
};

/** The magnet and the graph history of the magnet and coil lab. */
export class CoilRun {
  mode: CoilMode = 'drag';
  orientation: 1 | -1 = 1;
  t = 0;
  y = -0.25;
  v = 0;
  dragY: number | undefined = -0.25;
  hist: CoilPoint[] = [];
  peakPositive = 0;
  peakNegative = 0;
  private hold = 0;
  private direction = 1;

  setMode(mode: CoilMode, params: CoilParams) {
    this.mode = mode;
    this.reset(params);
  }

  reset({ speed }: Pick<CoilParams, 'speed'>) {
    this.t = 0;
    this.hist = [];
    this.hold = 0;
    this.direction = 1;
    this.peakPositive = 0;
    this.peakNegative = 0;
    this.v = this.mode === 'const' ? speed : 0;
    if (this.mode === 'auto' || this.mode === 'push') this.y = -AUTO_LIMIT;
    else if (this.mode === 'drag') this.y = this.dragY ?? -0.25;
    else this.y = this.mode === 'drop' ? DROP_START : COIL_BOTTOM;
  }

  resetPeaks() {
    this.peakPositive = 0;
    this.peakNegative = 0;
  }

  /** Real time the one pass takes, or 0 for the modes whose graph scrolls. */
  passSeconds({ speed }: Pick<CoilParams, 'speed'>) {
    if (this.mode === 'drop') return Math.sqrt((2 * (DROP_END - DROP_START)) / GRAVITY);

    return this.mode === 'const' ? (COIL_TOP - COIL_BOTTOM) / speed : 0;
  }

  step(deltaSeconds: number, params: CoilParams) {
    const dt = deltaSeconds * SLOWDOWN[this.mode];
    const { speed } = params;
    if (this.mode === 'drop' || this.mode === 'const') {
      if (this.hold > 0) {
        this.hold -= deltaSeconds;
        if (this.hold <= 0) this.reset(params);

        return;
      }
      if (this.mode === 'drop') {
        this.v += GRAVITY * dt;
        this.y += this.v * dt - 0.5 * GRAVITY * dt * dt;
      } else {
        this.v = speed;
        this.y += this.v * dt;
      }
      this.t += dt;
      const end = this.mode === 'drop' ? DROP_END : COIL_TOP;
      if (this.y >= end) {
        this.y = end;
        this.hold = REST_AFTER_PASS_SECONDS;
      }
    } else if (this.mode === 'push') {
      const omega = speed / PUSH_AMPLITUDE;
      this.t += dt;
      this.y = -0.165 - PUSH_AMPLITUDE * Math.cos(omega * this.t);
      this.v = PUSH_AMPLITUDE * omega * Math.sin(omega * this.t);
    } else if (this.mode === 'auto') {
      this.t += dt;
      this.v = this.direction * speed;
      this.y += this.v * dt;
      if (this.y > AUTO_LIMIT) {
        this.y = AUTO_LIMIT;
        this.direction = -1;
      } else if (this.y < -AUTO_LIMIT) {
        this.y = -AUTO_LIMIT;
        this.direction = 1;
      }
    } else {
      this.t += dt;
      const target = this.dragY ?? this.y;
      const next = this.y + (target - this.y) * Math.min(1, dt * 22);
      const nextSpeed = (next - this.y) / Math.max(dt, 1e-3);
      this.v = this.v * 0.5 + nextSpeed * 0.5;
      if (Math.abs(target - next) < 1e-5 && Math.abs(nextSpeed) < 1e-3) this.v *= 0.5;
      this.y = next;
    }

    const { flux, emf } = coilSample(this.y, this.v, this.orientation, params);
    this.hist.push([this.t, flux, emf]);
    if (this.mode === 'drag' || this.mode === 'auto') {
      this.peakPositive = Math.max(this.peakPositive, emf);
      this.peakNegative = Math.min(this.peakNegative, emf);
    }
    const window = this.mode === 'push' ? (4 * Math.PI * PUSH_AMPLITUDE) / speed : this.mode === 'drag' ? 6 : this.mode === 'auto' ? 3 : Infinity;
    while (this.hist[0] && this.hist[0][0] < this.t - window) this.hist.shift();
  }

  dragTo(y: number) {
    this.dragY = clamp(y, -DRAG_LIMIT, DRAG_LIMIT);
  }
}
