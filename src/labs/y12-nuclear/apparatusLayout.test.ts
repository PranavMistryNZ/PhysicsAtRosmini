import { describe, expect, it } from 'vitest';
import { angleUncertainty, layoutApparatus, onScreen, partAt } from './apparatusLayout';
import { FAULT_OPTIONS, PARTS, setupText } from './rutherfordParts';

const SIZE = { width: 900, height: 420 };

describe('Rutherford apparatus angle', () => {
  it('leaves the scattering angle less well known without the collimator', () => {
    expect(angleUncertainty('no-collimator')).toBeGreaterThan(angleUncertainty('none'));
  });
});

describe('Rutherford apparatus layout', () => {
  it('turns the screen to the source side of the foil at a back angle', () => {
    const layout = layoutApparatus(SIZE, 150);

    expect(layout.screen.x).toBeLessThan(layout.pivot.x);
  });

  it('finds the screen where the detector has been rotated to', () => {
    const { screen } = layoutApparatus(SIZE, 60);

    expect(partAt(layoutApparatus(SIZE, 60), screen.x, screen.y)).toBe('screen');
  });

  it('finds the small source inside the lead block before the block', () => {
    const { source } = layoutApparatus(SIZE, 60);

    expect(partAt(layoutApparatus(SIZE, 60), source.x + 1, source.y + 1)).toBe('source');
  });

  it('finds no part outside the chamber', () => {
    expect(partAt(layoutApparatus(SIZE, 0), 1, 1)).toBeNull();
  });

  it('finds the chamber at its right-hand wall', () => {
    const { vessel } = layoutApparatus(SIZE, 0);

    expect(partAt(layoutApparatus(SIZE, 0), vessel.x + vessel.w - 2, vessel.y + vessel.h / 2)).toBe('chamber');
  });

  it('spans the screen from one end to the other', () => {
    const layout = layoutApparatus(SIZE, 60);
    const [start, end] = [onScreen(layout, -1), onScreen(layout, 1)];

    expect(Math.hypot(end.x - start.x, end.y - start.y)).toBeCloseTo(22);
  });
});

describe('Rutherford apparatus parts', () => {
  it('ties every fault to a part that explains it', () => {
    for (const [fault] of FAULT_OPTIONS) {
      if (fault !== 'none') expect(PARTS.some((part) => part.fault === fault)).toBe(true);
    }
  });

  it('explains a broken set-up with the missing part consequence', () => {
    expect(setupText('air')).toContain('few centimetres');
  });
});
