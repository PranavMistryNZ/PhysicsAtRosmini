import { describe, expect, it } from 'vitest';
import type { Point } from '../../../simulation/drawing';
import { checkDiagram, checkRay, GRID_STEP, imageTip, randomCase, RAYS_NEEDED, trueFeatures, type DiagramCase, type Optic, type Ray, type Segment } from './rayDrawing';

const OPTICS: readonly Optic[] = ['plane', 'concave', 'convex', 'converging', 'diverging'];
const GRID_REACH = 14;

const gridValues = () => Array.from({ length: (2 * GRID_REACH) / GRID_STEP + 1 }, (_value, index) => -GRID_REACH + index * GRID_STEP);

/** Every case a student can be given, found by asking for each value the random number can pick. */
const allCases = () => {
  const cases = new Map<string, DiagramCase>();
  for (const optic of OPTICS) {
    for (let draw = 0; draw < 1; draw += 0.05) {
      const diagram = randomCase([optic], () => draw);
      cases.set(`${diagram.optic} ${diagram.objectDistance}`, diagram);
    }
  }

  return [...cases.values()];
};

/** The dashed extension a student would draw: from where the ray turns back to the image. */
const extensionTo = (diagram: DiagramCase, ray: Ray): Segment => [ray.hit, imageTip(diagram)];

describe('every case', () => {
  it.for(allCases())('$optic mirror or lens with the object $objectDistance squares away can be solved with grid points', (diagram) => {
    const correctHits = new Set<number>();
    for (const hitY of gridValues()) {
      for (const x of gridValues()) {
        for (const y of gridValues()) {
          const ray: Ray = { hit: [0, hitY], through: [x, y] };
          if (x === 0) continue;
          if (checkRay(diagram, ray, [extensionTo(diagram, ray)]).isCorrect) correctHits.add(hitY);
        }
      }
    }

    expect(correctHits.size).toBeGreaterThanOrEqual(RAYS_NEEDED);
  });
});

const CONCAVE_FAR: DiagramCase = { optic: 'concave', objectDistance: 12 };
const DIVERGING_FAR: DiagramCase = { optic: 'diverging', objectDistance: 12 };
const PLANE: DiagramCase = { optic: 'plane', objectDistance: 4 };

describe('checkRay', () => {
  it('accepts a parallel ray that reflects through F', () => {
    expect(checkRay(CONCAVE_FAR, { hit: [0, 2], through: [-4, 0] }, [])).toEqual({ isCorrect: true, text: 'Correct: the parallel ray.' });
  });

  it('names the rule a parallel ray breaks when it reflects the wrong way', () => {
    const verdict = checkRay(CONCAVE_FAR, { hit: [0, 2], through: [-8, 2] }, []);

    expect(verdict.isCorrect).toBe(false);
    expect(verdict.text).toContain('reflects back through F');
  });

  it('asks for a dashed extension when the image is virtual', () => {
    const ray: Ray = { hit: [0, 2], through: [4, 4] };

    expect(checkRay(DIVERGING_FAR, ray, []).text).toContain('dashed line');
    expect(checkRay(DIVERGING_FAR, ray, [[[0, 2], [-4, 0]]]).isCorrect).toBe(true);
  });

  it('does not count a dashed line that stops short of the image', () => {
    expect(checkRay(DIVERGING_FAR, { hit: [0, 2], through: [4, 4] }, [[[0, 2], [-1, 1.5]]]).isCorrect).toBe(false);
  });

  it('rejects a ray that is not one of the easy rays, even when it is right', () => {
    const image = imageTip(CONCAVE_FAR);

    expect(checkRay(CONCAVE_FAR, { hit: [0, 1], through: image }, []).isCorrect).toBe(false);
  });

  it('checks a plane mirror ray by the law of reflection and the eye', () => {
    const intoEye: Ray = { hit: [0, 0.5], through: [-8, -3] };
    const pastEye: Ray = { hit: [0, 1.5], through: [-8, -1.5] };
    const image: Point = imageTip(PLANE);

    expect(image).toEqual([4, 2]);
    expect(checkRay(PLANE, intoEye, [[[0, 0.5], image]]).isCorrect).toBe(true);
    expect(checkRay(PLANE, pastEye, []).text).toContain('angle of reflection');
  });
});

describe('checkDiagram', () => {
  const parallelRay: Ray = { hit: [0, 2], through: [-4, 0] };
  const poleRay: Ray = { hit: [0, 0], through: [-6, -1] };
  const rays = [parallelRay, poleRay];

  it('is done with two correct rays, the image in place and the right features', () => {
    const verdict = checkDiagram(CONCAVE_FAR, { rays, dashes: [], image: [-6, -1] }, { nature: 'real', orientation: 'inverted', size: 'diminished' });

    expect(verdict.isDone).toBe(true);
  });

  it('counts the same ray drawn twice once', () => {
    const verdict = checkDiagram(CONCAVE_FAR, { rays: [parallelRay, parallelRay], dashes: [], image: [-6, -1] }, { nature: 'real', orientation: 'inverted', size: 'diminished' });

    expect(verdict.isDone).toBe(false);
  });

  it('marks each wrong image feature', () => {
    const verdict = checkDiagram(CONCAVE_FAR, { rays, dashes: [] }, { nature: 'virtual', orientation: 'inverted' });

    expect(verdict.features).toEqual({ nature: false, orientation: true, size: false });
    expect(verdict.isImagePlaced).toBe(false);
  });
});

describe('trueFeatures', () => {
  it.for([
    [{ optic: 'converging', objectDistance: 8 }, { nature: 'real', orientation: 'inverted', size: 'same size' }],
    [{ optic: 'converging', objectDistance: 2 }, { nature: 'virtual', orientation: 'upright', size: 'magnified' }],
    [{ optic: 'convex', objectDistance: 4 }, { nature: 'virtual', orientation: 'upright', size: 'diminished' }],
    [{ optic: 'plane', objectDistance: 5 }, { nature: 'virtual', orientation: 'upright', size: 'same size' }],
  ] as const)('describes the image of %o', ([diagram, features]) => {
    expect(trueFeatures(diagram)).toEqual(features);
  });
});
