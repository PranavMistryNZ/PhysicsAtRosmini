import { describe, expect, it } from 'vitest';
import { REST_KHZ, echoOf, swingPeriod, swingVelocity } from './batSwingMaths';

const LENGTH = 2;
const AMPLITUDE = 0.8;
const PHASES = Array.from({ length: 40 }, (_, index) => (swingPeriod(LENGTH) * index) / 40);

describe('bat on a swing', () => {
  it('hears the echo at the rest pitch at every phase when it lowers its call', () => {
    for (const time of PHASES) expect(echoOf('lowers', swingVelocity(LENGTH, AMPLITUDE, time))).toBeCloseTo(REST_KHZ, 9);
  });

  it('hears the echo above the rest pitch moving towards the wall and below it moving away when the call is fixed', () => {
    for (const time of PHASES) {
      const velocity = swingVelocity(LENGTH, AMPLITUDE, time);
      const echo = echoOf('fixed', velocity);

      if (velocity > 0.01) expect(echo).toBeGreaterThan(REST_KHZ);
      if (velocity < -0.01) expect(echo).toBeLessThan(REST_KHZ);
    }
  });
});
