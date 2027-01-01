import { describe, expect, it } from 'vitest';
import { DRILLS, dimensionOf, formatDimension, isSameDimension } from './units';

const unitsOf = (expression: string) => {
  const result = dimensionOf(expression);
  if (result.kind === 'error') throw new Error(result.message);

  return formatDimension(result.dimension);
};

describe('dimensionOf', () => {
  it.each([
    ['m a', 'kg m s^-2'],
    ['v^2 / r', 'm s^-2'],
    ['sqrt(T / mu)', 'm s^-1'],
    ['m^(1/2) m^(1/2)', 'kg'],
    ['v t^-1', 'm s^-2'],
    ['2 pi sqrt(r / g)', 's'],
    ['theta', 'dimensionless'],
    ['v t + 3 x', 'm'],
    ['(x + d) / t', 'm s^-1'],
  ])('%s has units %s', (expression, units) => {
    expect(unitsOf(expression)).toBe(units);
  });

  it('refuses to add different dimensions and says which', () => {
    expect(dimensionOf('v t + a t')).toEqual({ kind: 'error', message: 'cannot add m s^-1 to m' });
  });

  it('reports unknown symbols and malformed text readably', () => {
    expect(dimensionOf('mv')).toEqual({ kind: 'error', message: 'unknown symbol "mv"' });
    expect(dimensionOf('m $ a').kind).toBe('error');
    expect(dimensionOf('sqrt(m').kind).toBe('error');
    expect(dimensionOf('m a )').kind).toBe('error');
  });
});

describe('drills', () => {
  it.each(DRILLS)('$left = $right is judged as the drill says', ({ left, right, isConsistent }) => {
    const sides = [dimensionOf(left), dimensionOf(right)];
    const [leftSide, rightSide] = sides;

    expect(leftSide?.kind === 'dimension' && rightSide?.kind === 'dimension' && isSameDimension(leftSide.dimension, rightSide.dimension)).toBe(isConsistent);
  });

  it('has at least ten drills including wrong ones', () => {
    expect(DRILLS.length).toBeGreaterThanOrEqual(10);
    expect(DRILLS.some((drill) => !drill.isConsistent)).toBe(true);
  });
});
