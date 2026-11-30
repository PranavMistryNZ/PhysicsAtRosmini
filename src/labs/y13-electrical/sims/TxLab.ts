import { FLUX_CYCLES_PER_SECOND, PRESET_SUPPLY_VOLTS, TX_PRESETS, type TxParams, type TxPreset } from './txMaths';

/** The transformer lab shared by its canvas, its controls and the type buttons below it. */
export class TxLab {
  isAc = true;
  primaryVolts = 230;
  primaryTurns = 1000;
  secondaryTurns = 50;
  loadOhms = 10;
  efficiencyPercent = 100;
  isDcOn = false;
  dcSeconds = 0;
  phase = 0;

  private version = 0;
  private readonly listeners = new Set<() => void>();

  get params(): TxParams {
    return {
      isAc: this.isAc,
      primaryVolts: this.primaryVolts,
      primaryTurns: this.primaryTurns,
      secondaryTurns: this.secondaryTurns,
      loadOhms: this.loadOhms,
      efficiency: this.efficiencyPercent / 100,
    };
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

  advance = (seconds: number) => {
    this.phase += seconds * 2 * Math.PI * FLUX_CYCLES_PER_SECOND;
    if (this.isDcOn) this.dcSeconds += seconds;
  };

  set = (key: 'primaryVolts' | 'primaryTurns' | 'secondaryTurns' | 'loadOhms' | 'efficiencyPercent', value: number) => {
    this[key] = value;
    this.notify();
  };

  setSupply = (isAc: boolean) => {
    this.isAc = isAc;
    this.isDcOn = false;
    this.dcSeconds = 0;
    this.notify();
  };

  toggleDc = () => {
    this.isDcOn = !this.isDcOn;
    this.dcSeconds = 0;
    this.notify();
  };

  applyPreset = (preset: TxPreset) => {
    Object.assign(this, TX_PRESETS[preset], { primaryVolts: PRESET_SUPPLY_VOLTS });
    this.setSupply(true);
  };
}

export const txLab = new TxLab();
