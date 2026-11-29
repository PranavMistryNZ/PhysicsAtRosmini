import { describe, expect, test } from 'vitest';
import { COMPONENT_OPTIONS, MAX_RESISTOR_OHMS, MIN_RESISTOR_OHMS, MIN_VOLTS, currentAt, graphMaxVolts, maxVolts } from './voltageCurrent';

describe('currentAt', () => {
  test.for(COMPONENT_OPTIONS.map((option) => option.value))('gives finite current for a %s at the voltage limits', (component) => {
    for (const volts of [MIN_VOLTS, 0, maxVolts(component), graphMaxVolts(component)]) {
      expect(Number.isFinite(currentAt(component, volts, MIN_RESISTOR_OHMS))).toBe(true);
      expect(Number.isFinite(currentAt(component, volts, MAX_RESISTOR_OHMS))).toBe(true);
    }
  });

  test('a diode passes no current below its threshold or in reverse', () => {
    expect(currentAt('diode', 0.5, 20)).toBe(0);
    expect(currentAt('diode', -3, 20)).toBe(0);
  });
});
