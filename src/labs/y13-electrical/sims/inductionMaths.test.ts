import { describe, expect, it } from 'vitest';
import { coilSample } from './coilMaths';
import { emfAt, fluxAt, sinePeakEmf } from './graphMaths';
import { loopState, type LoopSetup } from './loopMaths';
import { GRAVITY, dragPerMass } from './pipeMaths';

const loop: LoopSetup = { field: 0.5, speed: 2, side: 0.1, fieldWidth: 0.25, resistance: 0.5 };

describe('induction maths', () => {
  it('a loop entering the field has emf BvL and a loop fully inside has none', () => {
    expect(Math.abs(loopState(-0.05, loop).emf)).toBeCloseTo(0.5 * 2 * 0.1);
    expect(loopState(0.05, loop).emf).toBeCloseTo(0);
  });

  it('the emf reverses when the loop leaves the field', () => {
    expect(loopState(-0.05, loop).emf).toBeCloseTo(-loopState(0.2, loop).emf);
  });

  it('the emf graph is minus N times the gradient of the flux graph', () => {
    const values = [0, 1, 3, 3, 0, -2, 0];

    expect(emfAt(1.5, 50, 'custom', values)).toBeCloseTo(-50 * 2e-3);
    expect(fluxAt(2.5, 'custom', values)).toBe(3);
  });

  it('the rotating coil emf peaks where its flux is zero', () => {
    expect(emfAt(1, 50, 'sine', [])).toBeCloseTo(sinePeakEmf(50));
    expect(fluxAt(1, 'sine', [])).toBeCloseTo(0);
  });

  it('a stationary magnet induces no emf in the coil', () => {
    expect(coilSample(0, 0, 1, { turns: 200, strength: 0.06, speed: 1 }).emf).toBeCloseTo(0);
  });

  it('a slit pipe drags less than a copper pipe, so its terminal speed is higher', () => {
    const copper = dragPerMass({ material: 'cu', strength: 1, thicknessMm: 1.5, isSlow: false });
    const slit = dragPerMass({ material: 'slit', strength: 1, thicknessMm: 1.5, isSlow: false });

    expect(GRAVITY / slit).toBeGreaterThan(GRAVITY / copper);
  });
});
