import { describe, expect, it } from 'vitest';
import { METALS } from './photoelectric';
import { drawPhotoelectric } from './photoelectricDrawing';

type Call = { readonly name: string; readonly args: readonly unknown[] };

/** A canvas context that accepts every call and records the methods called. */
const recordingContext = (calls: Call[]) =>
  new Proxy({} as Record<string | symbol, unknown>, {
    get: (target, name) =>
      name in target
        ? target[name]
        : name === 'measureText'
          ? () => ({ width: 0, actualBoundingBoxAscent: 0, actualBoundingBoxDescent: 0 })
          : name === 'createLinearGradient'
            ? () => ({ addColorStop: () => undefined })
            : (...args: unknown[]) => calls.push({ name: String(name), args }),
    set: (target, name, value) => {
      target[name] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;

describe('drawPhotoelectric', () => {
  it('paints over the whole canvas first, so see-through layers do not pile up from frame to frame', () => {
    const calls: Call[] = [];
    const metal = METALS[0];
    if (!metal) throw new Error('no metals');

    drawPhotoelectric(recordingContext(calls), 900, 500, false, { metal, frequency: 7.5e14, intensity: 50, voltage: 0, yAxis: 'ev', points: [], electrons: [], current: 0, clock: 0 });

    expect(calls[0]).toEqual({ name: 'fillRect', args: [0, 0, 900, 500] });
  });
});
