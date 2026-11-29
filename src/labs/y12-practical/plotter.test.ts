import { describe, expect, test } from 'vitest';
import { PRESETS, TRANSFORMS, fitLine, plotRange, texName, transformById, verdictFor } from './plotter';
import { refractionAngle, snellPreset } from './snell';

const fitPreset = (id: string, throughOrigin = true) => {
  const preset = PRESETS[id]!;
  const transform = transformById(preset.transform);

  return fitLine(preset.x.map((x, index) => ({ X: transform.apply(x), y: preset.y[index]! })), throughOrigin);
};

describe('fitLine', () => {
  test('finds the gradient of the weight against mass data through the origin', () => {
    expect(fitPreset('q1')?.m).toBeCloseTo(10.2, 1);
  });

  test('finds an intercept when the line is not forced through the origin', () => {
    const fit = fitLine([{ X: 0, y: 1 }, { X: 1, y: 3 }, { X: 2, y: 5 }], false);

    expect(fit).toEqual({ m: 2, c: 1, r2: 1 });
  });

  test('gives nothing for fewer than two points', () => {
    expect(fitLine([{ X: 1, y: 1 }], true)).toBeUndefined();
  });
});

describe('transforms', () => {
  test.for(['q6', 'q7', 'q8', 'q9', 'q10', 'trolley', 'hw1', 'pole'])('the transformation chosen for %s straightens its data', (id) => {
    expect(fitPreset(id)!.r2).toBeGreaterThan(0.98);
  });

  test('the gradient unit follows the transformation', () => {
    const units = TRANSFORMS.map((transform) => transform.gradientUnit('s', 'm'));

    expect(units).toEqual(['s m⁻¹', 's m⁻²', 's m⁻½', 's m', 's m²', 's m½']);
  });
});

describe('plot helpers', () => {
  test('the axis starts at zero and leaves a margin above the largest value', () => {
    const [low, high] = plotRange([2, 10]);

    expect(low).toBe(0);
    expect(high).toBeCloseTo(10.8);
  });

  test('a name KaTeX cannot read is reduced to letters and digits', () => {
    expect(texName('F_{w}')).toBe('F_{w}');
    expect(texName('a_{b')).toBe('ab');
  });

  test('a poor fit says the graph is still curved', () => {
    const preset = PRESETS.q6!;
    const fit = fitLine(preset.x.map((x, index) => ({ X: x, y: preset.y[index]! })), true);

    expect(verdictFor(fit, 'x').tone).toBe('bad');
  });
});

describe("Snell's law readings", () => {
  test('a ray in glass bends towards the normal by sin i = n sin r', () => {
    expect(refractionAngle(30, 1.5)).toBeCloseTo(19.47, 2);
  });

  test('the plotter data set starts at the origin with sin r on the x-axis', () => {
    const preset = snellPreset([{ incidence: 30, refraction: 19 }]);

    expect(preset.x).toEqual([0, 0.326]);
    expect(preset.y).toEqual([0, 0.5]);
  });
});
