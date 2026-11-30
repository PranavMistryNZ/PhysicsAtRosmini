import { useSyncExternalStore } from 'react';
import { resonanceExponent, type LcrParts } from './acMaths';

export type LcrSetting = 'ohms' | 'milliHenries' | 'microFarads' | 'exponent';

/** The series LCR circuit shared by its views, its sliders and the nose-to-tail diagram below them. */
export class LcrLab {
  ohms = 20;
  milliHenries = 100;
  microFarads = 10;
  exponent = 2;

  private version = 0;
  private readonly listeners = new Set<() => void>();

  get parts(): LcrParts {
    return { ohms: this.ohms, henries: this.milliHenries * 1e-3, farads: this.microFarads * 1e-6 };
  }

  get hertz() {
    return 10 ** this.exponent;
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

  set = (key: LcrSetting, value: number) => {
    this[key] = value;
    this.notify();
  };

  tune = () => this.set('exponent', resonanceExponent(this.parts));
}

export const lcrLab = new LcrLab();

export const useLcrLab = () => {
  useSyncExternalStore(lcrLab.subscribe, lcrLab.getVersion);

  return lcrLab;
};
