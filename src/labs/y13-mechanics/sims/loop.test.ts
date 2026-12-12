import { describe, expect, it } from 'vitest';
import { advance, approachAt, challengeFeedback, heightAt, startOf, criticalTopSpeed, expectedOutcome, justRoundHeight, loopLength, loopWorking, newRun, predictionVerdict, speedAt, supportForce, type LoopParams, type LoopRun } from './loop';
import { G0 } from './mechCommon';

const R = 5;
const runUntilFinished = (p: LoopParams): LoopRun => {
  const run = newRun(p);
  run.isReleased = true;
  for (let frame = 0; frame < 4000 && !run.isFinished && !(run.outcome === 'back' && frame > 400); frame++) advance(run, p, 0.05);

  return run;
};

describe('vertical loop physics', () => {
  it('needs v = sqrt(rg) at the top and a drop of 2.5r to just get round', () => {
    expect(criticalTopSpeed(R)).toBeCloseTo(Math.sqrt(G0 * R));
    expect(justRoundHeight(R)).toBe(2.5 * R);
    expect(speedAt({ h: 2.5 * R, r: R, m: 1 }, loopLength(R) / 2)).toBeCloseTo(criticalTopSpeed(R));
  });

  it('gives a normal force of zero at the top for the just-round drop', () => {
    expect(supportForce({ h: 2.5 * R, r: R, m: 300 }, loopLength(R) / 2)).toBeCloseTo(0);
  });

  it('gives mv^2/r + mg at the bottom and mg on the flat approach', () => {
    const p = { h: 3 * R, r: R, m: 300 };

    expect(supportForce(p, 0.0001)).toBeCloseTo(p.m * G0 * (2 * (p.h / R) + 1), 1);
    expect(supportForce(p, -0.5 * R)).toBeCloseTo(p.m * G0);
  });

  it.each([
    ['on the straight ramp', 3 * R],
    ['low on the bend', 0.1 * R],
  ])('starts the car at the drop height %s', (_place, h) => {
    const p = { h, r: R, m: 300 };

    expect(heightAt(p, startOf(p))).toBeCloseTo(h);
  });

  it('joins the ramp to the flat without a jump in position or slope', () => {
    const stepAlong = 0.01 * R;
    const jumpAt = (u: number) => {
      const here = approachAt(R, u);
      const next = approachAt(R, u - stepAlong);

      return Math.hypot(next.x - here.x, next.y - here.y, next.slope - here.slope);
    };
    const largestJump = Math.max(...Array.from({ length: 400 }, (_, i) => jumpAt(-stepAlong * i)));

    expect(largestJump).toBeLessThan(0.02 * R);
  });

  it('pushes harder than mg cos(slope) on the bend, where the car turns upwards', () => {
    const p = { h: 3 * R, r: R, m: 300 };
    const onBend = startOf({ ...p, h: 0.1 * R });

    expect(supportForce(p, onBend)).toBeGreaterThan(p.m * G0 * Math.cos(approachAt(R, onBend).slope));
  });

  it.each([
    ['gets round above 2.5r', 3 * R, 'made'],
    ['leaves the track between the centre height and 2.5r', 2.2 * R, 'left'],
    ['leaves the track when it cannot reach the top', 1.5 * R, 'left'],
    ['rolls back at or below the centre height', 0.8 * R, 'back'],
  ] as const)('simulation agrees with energy conservation: %s', (_name, h, outcome) => {
    const p = { h, r: R, m: 400 };

    expect(expectedOutcome(p)).toBe(outcome);
    expect(runUntilFinished(p).outcome).toBe(outcome);
  });

  it('does not depend on the mass', () => {
    expect(runUntilFinished({ h: 2.2 * R, r: R, m: 200 }).outcome).toBe(runUntilFinished({ h: 2.2 * R, r: R, m: 900 }).outcome);
  });

  it('judges a prediction against the outcome', () => {
    expect(predictionVerdict('makes', 'made')).toContain('right');
    expect(predictionVerdict('makes', 'left')).toContain('wrong');
    expect(predictionVerdict('falls', 'back')).toContain('right');
  });

  it('tells the student how close the challenge drop is', () => {
    const minimum = justRoundHeight(R);

    expect(challengeFeedback({ h: minimum + 0.1, r: R, m: 1 }, 'made')).toContain('Spot on');
    expect(challengeFeedback({ h: minimum + 4, r: R, m: 1 }, 'made')).toContain('to spare');
    expect(challengeFeedback({ h: minimum - 1, r: R, m: 1 }, 'left')).toContain('1.00 m short');
  });

  it('writes working that follows the drop height', () => {
    const textOf = (h: number) => loopWorking({ h, r: R, m: 400 }).find((step) => step.title === 'Your drop height')?.text ?? '';

    expect(textOf(3 * R)).toContain('gets round');
    expect(textOf(2.2 * R)).toContain('leaves the track before the top');
    expect(textOf(0.5 * R)).toContain('rolls back');
  });
});
