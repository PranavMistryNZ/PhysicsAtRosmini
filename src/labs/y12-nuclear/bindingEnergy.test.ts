import { describe, expect, it } from 'vitest';
import { bindingPerNucleon } from './bindingEnergy';

describe('binding energy curve', () => {
  it('returns the plotted value at a listed mass number', () => {
    expect(bindingPerNucleon(56)).toBe(8.79);
  });

  it('joins the listed points with straight lines', () => {
    expect(bindingPerNucleon(30)).toBeCloseTo((8.03 + 8.55) / 2, 10);
  });

  it('peaks near iron and is lower for uranium', () => {
    expect(bindingPerNucleon(56)).toBeGreaterThan(bindingPerNucleon(235));
  });
});
