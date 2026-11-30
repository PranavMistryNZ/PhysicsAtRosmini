import { backEmf, inductorCurrent, inductorVolts, maxCurrent, timeConstant } from './lrMaths';
import type { SwitchPosition } from './rcMaths';

type Sample = readonly [time: number, current: number, resistorVolts: number, inductorVolts: number];
type Event = readonly [time: number, pos: SwitchPosition];
type Segment = { readonly start: number; readonly pos: SwitchPosition; readonly startAmps: number; readonly maxAmps: number; readonly tau: number };

const SECONDS_PER_SWEEP = 3;
const MAX_STEP_SECONDS = 0.05;
const DOT_SPEED = 60;

/** The LR circuit shared by the LR lab, its table and the zoom lab: one switch, one real inductor. */
export class LrCircuit {
  emf = 12;
  henries = 2;
  ohms = 15;
  innerOhms = 5;
  slow = 1;
  hasMarkers = true;
  pos: SwitchPosition = 'none';
  t = 0;
  startAmps = 0;
  elapsed = 0;
  startedAt = 0;
  started = false;
  dots = 0;
  samples: Sample[] = [];
  events: Event[] = [];
  segment: Segment | undefined;

  private version = 0;
  private lastFrame = 0;
  private readonly listeners = new Set<() => void>();

  get parts() {
    return { emf: this.emf, henries: this.henries, ohms: this.ohms, innerOhms: this.innerOhms };
  }
  get phase() {
    return { pos: this.pos, t: this.t, startAmps: this.startAmps };
  }
  get tau() {
    return timeConstant(this.parts);
  }
  get maxAmps() {
    return maxCurrent(this.parts);
  }
  get current() {
    return inductorCurrent(this.phase, this.parts);
  }
  get inductorVolts() {
    return inductorVolts(this.phase, this.parts);
  }
  get backEmf() {
    return backEmf(this.phase, this.parts);
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);

    return () => this.listeners.delete(listener);
  };
  getVersion = () => this.version;
  notify = () => {
    this.version += 1;
    this.listeners.forEach((listener) => listener());
  };

  /** Called by each canvas on every frame; a second call in the same frame does nothing. */
  advance = () => {
    const now = performance.now();
    const seconds = this.lastFrame ? Math.min(MAX_STEP_SECONDS, (now - this.lastFrame) / 1000) : 0;
    if (now === this.lastFrame) return;
    this.lastFrame = now;

    const { tau } = this;
    const limit = this.pos === 'none' ? tau : 6 * tau;
    if (this.started && this.t < limit) {
      const delta = Math.min(limit - this.t, ((seconds * 6 * tau) / SECONDS_PER_SWEEP) * this.slow);
      this.t += delta;
      this.elapsed += delta;
      const amps = this.current;
      this.samples.push([this.elapsed, amps, amps * this.ohms, this.inductorVolts]);
      while (this.samples[0] && this.samples[0][0] < this.elapsed - 7 * tau) this.samples.shift();
      while (this.events[0] && this.events[0][0] < this.elapsed - 7 * tau) this.events.shift();
    }
    this.dots += (seconds * this.current * DOT_SPEED * this.slow) / (this.maxAmps || 1);
  };

  switchTo = (pos: SwitchPosition) => {
    this.startAmps = this.current;
    this.pos = pos;
    this.t = 0;
    this.startedAt = this.elapsed;
    this.started = true;
    this.events.push([this.elapsed, pos]);
    if (pos !== 'none') this.segment = { start: this.elapsed, pos, startAmps: this.startAmps, maxAmps: this.maxAmps, tau: this.tau };
    this.notify();
  };

  /** B does nothing while the switch is open. */
  remove = () => {
    if (this.pos !== 'none') this.switchTo('B');
  };
  open = () => {
    if (this.pos !== 'none') this.switchTo('none');
  };

  /** Changing a part keeps the current already flowing and carries on from there. */
  setPart = (part: 'emf' | 'henries' | 'ohms' | 'innerOhms', value: number) => {
    this[part] = value;
    if (this.started) {
      this.startAmps = this.current;
      this.t = 0;
      this.startedAt = this.elapsed;
      if (this.pos !== 'none') this.segment = { start: this.elapsed, pos: this.pos, startAmps: this.startAmps, maxAmps: this.maxAmps, tau: this.tau };
    }
    this.notify();
  };

  reset = () => {
    this.pos = 'none';
    this.t = 0;
    this.startAmps = 0;
    this.elapsed = 0;
    this.samples = [];
    this.events = [];
    this.startedAt = 0;
    this.started = false;
    this.segment = undefined;
    this.notify();
  };

  setSlow = (isSlow: boolean) => {
    this.slow = isSlow ? 0.25 : 1;
    this.notify();
  };
  setMarkers = (isOn: boolean) => {
    this.hasMarkers = isOn;
    this.notify();
  };
}

export const lrCircuit = new LrCircuit();
