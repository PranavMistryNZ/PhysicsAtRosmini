import { describe, expect, it } from 'vitest';
import { advance, discInertia, frictionTorque, inertiaOf, newRun, omegaNow, omegaOfRpm, startMotor, stopMotor, type TurntableParams } from './spin';

const BARE: TurntableParams = { rpm: 45, spinUpSeconds: 3, needleForce: 0.4, massKg: 0.3, needleRadius: undefined, massRadius: undefined };
const FRAME_SECONDS = 0.01;

const runFor = (seconds: number, p: TurntableParams, run = newRun()) => {
  for (let t = 0; t < seconds; t += FRAME_SECONDS) advance(run, p, FRAME_SECONDS);

  return run;
};

describe('turntable', () => {
  it('turns 45 rpm into radians per second', () => {
    expect(omegaOfRpm(45)).toBeCloseTo(4.712, 3);
  });

  it('adds m r squared to the disc inertia when the mass is on the disc', () => {
    expect(inertiaOf({ ...BARE, massRadius: 0.12 })).toBeCloseTo(discInertia + 0.3 * 0.12 * 0.12, 10);
  });

  it('gives a friction torque that grows with the needle radius', () => {
    const near = frictionTorque({ ...BARE, needleRadius: 0.05 });
    const far = frictionTorque({ ...BARE, needleRadius: 0.12 });

    expect(far / near).toBeCloseTo(0.12 / 0.05, 10);
  });

  it('reaches the target speed after the spin-up time', () => {
    const run = startMotor(newRun());
    runFor(3.1, BARE, run);

    expect(omegaNow(run, BARE)).toBeCloseTo(omegaOfRpm(45), 6);
  });

  it('turns through half alpha t squared while spinning up', () => {
    const run = startMotor(newRun());
    runFor(3, BARE, run);

    expect(run.th / (2 * Math.PI)).toBeCloseTo(1.125, 1);
  });

  it('slows when a mass is added with the motor off because L is conserved', () => {
    const run = startMotor(newRun());
    runFor(3.5, BARE, run);
    stopMotor(run, BARE);
    const loaded = { ...BARE, massRadius: 0.12 };

    expect((omegaNow(run, loaded) * 60) / (2 * Math.PI)).toBeCloseTo(37.75, 1);
  });
});
