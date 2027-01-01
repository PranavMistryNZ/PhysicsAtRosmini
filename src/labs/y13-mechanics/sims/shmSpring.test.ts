import { describe, expect, it } from 'vitest';
import { bulletOutcome, checkPrediction, degreesAnswer, directionWord, hangingStretch, momentAt, motionOf, sideWord, stiffness, type SpringSetup } from './shmSpring';

const DRAG: SpringSetup = { k1: 20, arrangement: 'single', blockMass: 0.5, vertical: false, start: 'drag', release: 0.1, bulletMass: 0.02, bulletSpeed: 15 };
const BULLET: SpringSetup = { ...DRAG, arrangement: 'parallel', blockMass: 0.48, start: 'bullet' };

describe('spring combinations', () => {
  it('doubles k in parallel and halves it in series', () => {
    expect(stiffness('parallel', 20)).toBe(40);
    expect(stiffness('series', 20)).toBe(10);
    expect(stiffness('single', 20)).toBe(20);
  });
});

describe('bullet into a block', () => {
  it('conserves momentum then turns kinetic energy into elastic energy', () => {
    const { afterSpeed, amplitude } = bulletOutcome(0.02, 15, 0.48, 40);

    expect(afterSpeed).toBeCloseTo(0.6, 6);
    expect(0.5 * 0.5 * afterSpeed ** 2).toBeCloseTo(0.5 * 40 * amplitude ** 2, 9);
  });

  it('starts at equilibrium moving in the bullet direction, with the bullet mass included in the period', () => {
    const motion = motionOf(BULLET);

    expect(motion.form).toBe('sin');
    expect(momentAt(motion, 0).y).toBe(0);
    expect(momentAt(motion, 0).v).toBeCloseTo(0.6, 6);
    expect(motion.T).toBeCloseTo(2 * Math.PI * Math.sqrt(0.5 / 40), 9);
  });
});

describe('freeze at t', () => {
  it('releases a dragged block from its extreme with zero speed', () => {
    const now = momentAt(motionOf(DRAG), 0);

    expect(now.y).toBeCloseTo(0.1, 9);
    expect(now.v).toBeCloseTo(0, 9);
    expect(now.a).toBeCloseTo((-20 / 0.5) * 0.1, 9);
  });

  it('flags a degrees-mode answer', () => {
    const motion = motionOf(DRAG);
    const wrong = degreesAnswer(motion, 0.4);
    const verdict = checkPrediction(motion, 0.4, wrong);

    expect(verdict.y).toBe('degrees');
  });

  it('flags a flipped sign', () => {
    const motion = motionOf(DRAG);
    const exact = momentAt(motion, 0.4);

    expect(checkPrediction(motion, 0.4, { y: exact.y, v: -exact.v, a: exact.a }).v).toBe('sign');
  });
});

describe('words', () => {
  it('names the side and direction for a horizontal and a vertical spring', () => {
    expect(sideWord(0.05, false)).toBe('to the right of equilibrium');
    expect(sideWord(-0.05, true)).toBe('below equilibrium');
    expect(directionWord(-2, false)).toBe('left');
    expect(directionWord(2, true)).toBe('up');
  });

  it('gives the stretch at rest mg/k for a hanging block', () => {
    expect(hangingStretch(0.5, 20)).toBeCloseTo((0.5 * 9.81) / 20, 9);
  });
});
