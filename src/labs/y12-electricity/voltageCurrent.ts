export type Component = 'resistor' | 'lamp' | 'diode';

export const COMPONENT_OPTIONS: readonly { readonly value: Component; readonly label: string }[] = [
  { value: 'resistor', label: 'Resistor' },
  { value: 'lamp', label: 'Filament lamp' },
  { value: 'diode', label: 'Diode' },
];

export const isComponent = (value: string): value is Component => COMPONENT_OPTIONS.some((option) => option.value === value);

export const MIN_VOLTS = -4;
export const MIN_RESISTOR_OHMS = 5;
export const MAX_RESISTOR_OHMS = 50;

const LAMP_RATED_VOLTS = 12;
const LAMP_RATED_AMPS = 0.6;
const LAMP_EXPONENT = 0.55;
const DIODE_THRESHOLD_VOLTS = 0.6;
const DIODE_SLOPE_AMPS_PER_VOLT = 1.5;
const DIODE_MAX_SLIDER_VOLTS = 1.4;
const DIODE_MAX_GRAPH_VOLTS = 1.5;
const MAX_VOLTS = 12;

/** The top of the voltage slider. */
export const maxVolts = (component: Component) => (component === 'diode' ? DIODE_MAX_SLIDER_VOLTS : MAX_VOLTS);

/** The top of the graph's voltage axis. */
export const graphMaxVolts = (component: Component) => (component === 'diode' ? DIODE_MAX_GRAPH_VOLTS : MAX_VOLTS);

export const currentAt = (component: Component, volts: number, ohms: number) => {
  if (component === 'resistor') return volts / ohms;
  if (component === 'lamp') return Math.sign(volts) * LAMP_RATED_AMPS * (Math.abs(volts) / LAMP_RATED_VOLTS) ** LAMP_EXPONENT;

  return volts > DIODE_THRESHOLD_VOLTS ? (volts - DIODE_THRESHOLD_VOLTS) * DIODE_SLOPE_AMPS_PER_VOLT : 0;
};
