import { capacitorVolts, circuitCurrent, phaseTimeConstant, type SwitchPosition } from './rcMaths';

type Sample = readonly [time: number, capacitorVolts: number, resistorVolts: number, current: number];
type Event = readonly [time: number, pos: SwitchPosition];
type Segment = { readonly start: number; readonly pos: SwitchPosition; readonly startVolts: number; readonly emf: number; readonly tau: number };

const SECONDS_PER_SWEEP = 3;
const MAX_STEP_SECONDS = 0.05;
const DOT_SPEED = 70;

/** The RC circuit shared by the RC lab and the zoom lab below it: one switch, one capacitor. */
export class RcCircuit {
  emf = 12;
  kiloOhms = 10;
  microFarads = 470;
  bulbKiloOhms = 20;
  hasBulb = false;
  slow = 1;
  hasMarkers = true;
  pos: SwitchPosition = 'none';
  t = 0;
  startVolts = 0;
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
    return { emf: this.emf, ohms: this.kiloOhms * 1e3, farads: this.microFarads * 1e-6, bulbOhms: this.hasBulb ? this.bulbKiloOhms * 1e3 : 0 };
  }
  /** The time constant of the current switch position: the discharge path (with the bulb) at B. */
  get tau() {
    return phaseTimeConstant(this.pos, this.parts);
  }
  get phase() {
    return { pos: this.pos, t: this.t, startVolts: this.startVolts };
  }
  get volts() {
    return capacitorVolts(this.phase, this.parts);
  }
  get current() {
    return circuitCurrent(this.phase, this.parts);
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

    const { tau, parts } = this;
    const limit = this.pos === 'none' ? tau : 6 * tau;
    if (this.started && this.t < limit) {
      const delta = Math.min(limit - this.t, ((seconds * 6 * tau) / SECONDS_PER_SWEEP) * this.slow);
      this.t += delta;
      this.elapsed += delta;
      const volts = this.volts;
      const current = this.current;
      this.samples.push([this.elapsed, volts, current * parts.ohms, current]);
      while (this.samples[0] && this.samples[0][0] < this.elapsed - 7 * tau) this.samples.shift();
      while (this.events[0] && this.events[0][0] < this.elapsed - 7 * tau) this.events.shift();
    }
    this.dots += (seconds * this.current * DOT_SPEED * this.slow) / (parts.emf / parts.ohms);
  };

  switchTo = (pos: SwitchPosition) => {
    this.startVolts = this.volts;
    this.pos = pos;
    this.t = 0;
    this.startedAt = this.elapsed;
    this.started = true;
    this.events.push([this.elapsed, pos]);
    if (pos !== 'none') this.segment = { start: this.elapsed, pos, startVolts: this.startVolts, emf: this.emf, tau: this.tau };
    this.notify();
  };

  /** B does nothing on an uncharged capacitor. */
  discharge = () => {
    if (this.pos === 'none' && this.startVolts <= 0) return;
    this.switchTo('B');
  };
  open = () => {
    if (this.pos !== 'none') this.switchTo('none');
  };

  /** Changing a part keeps the charge already on the capacitor and carries on from there. */
  setPart = (part: 'emf' | 'kiloOhms' | 'microFarads' | 'bulbKiloOhms', value: number) => {
    this.carryOn(() => {
      this[part] = value;
    });
  };

  /** Whether S2 discharges through R and a bulb in series, or through R alone. */
  setBulb = (hasBulb: boolean) => {
    this.carryOn(() => {
      this.hasBulb = hasBulb;
    });
  };

  private carryOn = (change: () => void) => {
    const wasStarted = this.started;
    const volts = this.volts;
    change();
    if (wasStarted) {
      this.startVolts = volts;
      this.t = 0;
      this.startedAt = this.elapsed;
      if (this.pos !== 'none') this.segment = { start: this.elapsed, pos: this.pos, startVolts: volts, emf: this.emf, tau: this.tau };
    }
    this.notify();
  };

  reset = () => {
    this.pos = 'none';
    this.t = 0;
    this.startVolts = 0;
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

export const rcCircuit = new RcCircuit();
