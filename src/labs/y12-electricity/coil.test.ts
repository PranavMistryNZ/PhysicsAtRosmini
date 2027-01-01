import { describe, expect, it } from 'vitest';
import {
  advanceMotor,
  chargePush,
  coilCorners,
  generatorVolts,
  motorCurrentSign,
  sideForce,
  sideForceNewtons,
  START_SPIN,
  turningFraction,
  type MotorSetup,
} from './coil';

const STEP_SECONDS = 0.02;

const runMotor = (connector: MotorSetup, steps: number, start = { angle: 0, spin: 0 }) => {
  let state = start;
  for (let i = 0; i < steps; i++) {
    const sign = motorCurrentSign(state.angle, connector);
    state = advanceMotor(state, turningFraction(state.angle, sign), STEP_SECONDS);
  }
  return state;
};

describe('coil model', () => {
  it('places AB on the right and CD on the left at angle 0, with A and D at the front', () => {
    const corners = coilCorners(0, 0.4, 0.5);

    expect(corners.A).toEqual([0.4, 0, 0.5]);
    expect(corners.B).toEqual([0.4, 0, -0.5]);
    expect(corners.C).toEqual([-0.4, 0, -0.5]);
    expect(corners.D).toEqual([-0.4, 0, 0.5]);
  });

  it('pushes AB up and CD down at angle 0 with current sign +1', () => {
    expect(sideForce('AB', 1)).toEqual([0, 1, 0]);
    expect(sideForce('CD', 1)).toEqual([0, -1, 0]);
  });

  it('gives opposite forces on AB and CD for either current sign', () => {
    for (const sign of [1, -1] as const) {
      const ab = sideForce('AB', sign);
      const cd = sideForce('CD', sign);

      expect([ab[0] + cd[0], ab[1] + cd[1], ab[2] + cd[2]]).toEqual([0, 0, 0]);
    }
  });

  it('keeps the force size on a side independent of angle', () => {
    const force = sideForceNewtons(20, 0.5, 2, 0.1);

    expect(force).toBeCloseTo(2);
    expect(sideForce('AB', 1)).toEqual([0, 1, 0]);
  });

  it('gives the largest turning effect at angle 0 and zero at 90 degrees', () => {
    expect(turningFraction(0, 1)).toBeCloseTo(1);
    expect(turningFraction(Math.PI / 2, 1)).toBeCloseTo(0);
  });

  it('reverses current past 90 degrees with split rings so turning effect stays positive, while slip rings reverse turning effect', () => {
    const pastVertical = (2 * Math.PI) / 3;

    const splitSign = motorCurrentSign(pastVertical, 'split');
    expect(splitSign).toBe(-1);
    expect(turningFraction(pastVertical, splitSign)).toBeGreaterThan(0);

    const slipSign = motorCurrentSign(pastVertical, 'slip');
    expect(slipSign).toBe(1);
    expect(turningFraction(pastVertical, slipSign)).toBeLessThan(0);
  });

  it('brings a slip-ring motor started at angle 0 to rest near 90 degrees', () => {
    const settled = runMotor('slip', 300);

    expect(settled.angle).toBeCloseTo(Math.PI / 2, 1);
    expect(Math.abs(settled.spin)).toBeLessThan(0.1);
  });

  it('keeps a split-ring motor turning continuously', () => {
    const running = runMotor('split', 150);

    expect(running.spin).toBeGreaterThan(1);
  });

  it('keeps a slip-ring motor turning on an AC supply that reverses in step with the coil', () => {
    const running = runMotor('slip-ac', 150);

    expect(running.spin).toBeGreaterThan(1);
  });

  it('restarts a split-ring motor left at rest at the vertical once given the start spin', () => {
    const restarted = runMotor('split', 150, { angle: Math.PI / 2, spin: START_SPIN });

    expect(restarted.spin).toBeGreaterThan(1);
  });

  it('pushes positive charges in AB towards A at angle 0 when spinning counter-clockwise, and nothing at 90 degrees', () => {
    expect(chargePush('AB', 0, 3)).toEqual([0, 0, 1]);
    expect(chargePush('CD', 0, 3)).toEqual([0, 0, -1]);
    expect(chargePush('AB', Math.PI / 2, 3)).toBeUndefined();
    expect(chargePush('AB', 0, 0)).toBeUndefined();
  });

  it('gives AC output with slip rings and non-negative bumpy DC with split rings over one turn', () => {
    const angles = [0, Math.PI / 3, (2 * Math.PI) / 3, Math.PI, (4 * Math.PI) / 3];
    const slipOutputs = angles.map((angle) => generatorVolts(10, 0.5, 0.1, 0.08, angle, 4, 'slip').output);
    const splitOutputs = angles.map((angle) => generatorVolts(10, 0.5, 0.1, 0.08, angle, 4, 'split').output);

    expect(Math.max(...slipOutputs)).toBeGreaterThan(0);
    expect(Math.min(...slipOutputs)).toBeLessThan(0);
    expect(Math.min(...splitOutputs)).toBeGreaterThanOrEqual(0);
  });

  it('gives 2 B v L per turn when the coil plane is along the field', () => {
    const width = 0.08;
    const spin = 5;
    const v = (spin * width) / 2;
    const fieldT = 0.4;
    const lengthM = 0.1;

    const { coil } = generatorVolts(1, fieldT, lengthM, width, 0, spin, 'slip');

    expect(Math.abs(coil)).toBeCloseTo(2 * fieldT * v * lengthM);
  });
});
