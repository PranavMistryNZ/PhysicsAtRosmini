import { describe, expect, test } from 'vitest';
import { imageSteps } from './ImageSolver';
import { LENS_KINDS, MIRROR_KINDS } from './imageFormation';

const [concave, convex] = MIRROR_KINDS;
const [converging, diverging] = LENS_KINDS;
if (!concave || !convex || !converging || !diverging) throw new Error('bench kinds missing');

const mirrorSteps = imageSteps([concave, convex]);
const lensSteps = imageSteps([converging, diverging]);

describe('imageSteps', () => {
  test('an object 30 cm from a concave mirror with f = 20 cm gives a real image 60 cm away, twice the size', () => {
    const steps = mirrorSteps([20, 30, 4]);

    expect(steps?.[1]?.tex).toContain('d_{i} = 60');
    expect(steps?.[2]?.tex).toContain('= 2');
    expect(steps?.[3]?.tex).toContain('= 8');
    expect(steps?.[4]?.title).toContain('Real, inverted, magnified');
  });

  test('a negative f is read as a diverging lens, giving a virtual image on the object side', () => {
    const steps = lensSteps([-20, 30, 4]);

    expect(steps?.[0]?.title).toContain('Diverging lens');
    expect(steps?.[1]?.tex).toContain('d_{i} = -12');
    expect(steps?.[4]?.title).toContain('Virtual, upright, diminished');
  });

  test('an object at F says there is no image instead of dividing by zero', () => {
    const steps = mirrorSteps([20, 20, 4]);

    expect(steps).toHaveLength(3);
    expect(steps?.[2]?.title).toContain('No image');
  });

  test.for([
    [0, 30, 4],
    [20, 0, 4],
    [20, 30, Number.NaN],
  ])('f %d, dₒ %d, hₒ %d cannot be solved', (values) => {
    expect(mirrorSteps(values)).toBeUndefined();
  });
});
