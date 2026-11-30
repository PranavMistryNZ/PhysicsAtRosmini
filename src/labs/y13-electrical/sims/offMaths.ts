export type OffParts = { readonly emf: number; readonly henries: number; readonly ohms: number };
export type OffState = 'open' | 'closed' | 'opened';

export const LAMP_VOLTS = 80;
export const SPARK_VOLTS = 300;
export const DIODE_VOLTS = 0.7;
export const FLASH_SECONDS = 0.6;
const RELAX_SPEED = 0.5;

export const steadyCurrent = ({ emf, ohms }: OffParts) => emf / ohms;

export const storedEnergy = ({ henries }: OffParts, amps: number) => 0.5 * henries * amps * amps;

/** The collapse-time slider is a power of ten in milliseconds. */
export const collapseSeconds = (exponent: number) => 10 ** exponent * 1e-3;

/** Average back emf while the current collapses: L I / dt. */
export const collapseEmf = ({ henries }: OffParts, amps: number, seconds: number) => (henries * amps) / seconds;

export const isLit = (emf: number) => emf >= LAMP_VOLTS;

/** With the switch closed the current relaxes towards emf / r. */
export const closedCurrent = (parts: OffParts, amps: number, seconds: number) => {
  const target = steadyCurrent(parts);

  return target + (amps - target) * Math.exp((-seconds * RELAX_SPEED * parts.ohms) / parts.henries);
};

/** With a diode the current decays from the opening value with tau = L / r. */
export const diodeCurrent = (parts: OffParts, openingAmps: number, seconds: number) => openingAmps * Math.exp((-seconds * RELAX_SPEED * parts.ohms) / parts.henries);

/** Without a diode the current only flows through the lamp, and only while it flashes. */
export const lampCurrent = (openingAmps: number, flashLeft: number) => openingAmps * Math.max(0, flashLeft / FLASH_SECONDS);
