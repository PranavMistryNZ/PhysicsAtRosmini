import { describe, expect, it } from 'vitest';
import { METALS, currentVoltageCurve } from './photoelectric';
import { drawPhotoelectric, type PhotoelectricScene } from './photoelectricDrawing';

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

const makeScene = (overrides: Partial<PhotoelectricScene> = {}): PhotoelectricScene => {
  const metal = METALS[0];
  if (!metal) throw new Error('no metals');

  return {
    metal,
    frequency: 7.5e14,
    intensity: 50,
    voltage: 0,
    graph: 'frequency',
    yAxis: 'ev',
    points: [],
    keptCurves: [],
    electrons: [],
    current: 0,
    clock: 0,
    ...overrides,
  };
};

describe('drawPhotoelectric', () => {
  it('paints over the whole canvas first, so see-through layers do not pile up from frame to frame', () => {
    const calls: Call[] = [];

    drawPhotoelectric(recordingContext(calls), 900, 500, false, makeScene());

    expect(calls[0]).toEqual({ name: 'fillRect', args: [0, 0, 900, 500] });
  });

  it('labels the current-voltage graph, its kept curves and both plates', () => {
    const calls: Call[] = [];
    const keptCurve = { points: currentVoltageCurve(1.0, 60), label: '60%, 7.5 × 10¹⁴ Hz', saturation: 1.2 };

    drawPhotoelectric(recordingContext(calls), 900, 500, false, makeScene({ graph: 'voltage', keptCurves: [keptCurve] }));

    const drawnText = calls.filter((call) => call.name === 'fillText').map((call) => String(call.args[0]));
    expect(drawnText).toContain('Collector voltage (V)');
    expect(drawnText).toContain('60%, 7.5 × 10¹⁴ Hz');
    expect(drawnText).toContain('emitter plate');
    expect(drawnText).toContain('collector plate');
  });

  it('draws the drag overlay with lamp values and stopping voltage reached on supply drag', () => {
    const lampCalls: Call[] = [];
    drawPhotoelectric(recordingContext(lampCalls), 900, 500, false, makeScene({ drag: 'lamp', dragPointer: [180, 40] }));
    const lampText = lampCalls.filter((call) => call.name === 'fillText').map((call) => String(call.args[0])).join('');
    expect(lampText).toContain('Brightness: 50%');

    const supplyCalls: Call[] = [];
    drawPhotoelectric(recordingContext(supplyCalls), 900, 500, false, makeScene({ drag: 'supply', voltage: -3.5, dragPointer: [220, 360] }));
    const supplyText = supplyCalls.filter((call) => call.name === 'fillText').map((call) => String(call.args[0])).join('');
    expect(supplyText).toContain('stopping voltage reached');
  });
});
