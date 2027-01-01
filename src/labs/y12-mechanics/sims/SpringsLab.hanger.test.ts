import { expect, test } from 'vitest';
import { recordingContext, type CanvasCall } from '../../../test/browserFakes';
import { drawMassHanger } from './SpringsLab.hanger';

test.for([
  [50, 0],
  [500, 9],
  [1000, 19],
] as const)('a %i g hanger carries %i slotted masses, because the empty hanger is 50 g', ([grams, slotted]) => {
  const calls: CanvasCall[] = [];

  drawMassHanger(recordingContext(calls), 100, 100, grams);

  expect(calls.filter(({ name }) => name === 'fillRect')).toHaveLength(slotted);
});

test('more slotted masses make a taller hanger', () => {
  const light = drawMassHanger(recordingContext([]), 100, 100, 100);
  const heavy = drawMassHanger(recordingContext([]), 100, 100, 1000);

  expect(heavy.height).toBeGreaterThan(light.height);
});
