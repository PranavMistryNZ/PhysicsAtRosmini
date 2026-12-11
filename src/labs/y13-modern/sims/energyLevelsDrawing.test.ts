import { describe, expect, it } from 'vitest';
import { recordingContext, type CanvasCall } from '../../../test/browserFakes';
import { drawEnergyLevels, type EnergyLevelScene } from './energyLevelsDrawing';
import { transitionWavelength } from './hydrogen';

const lineOf = (from: number, to: number) => ({ wavelength: transitionWavelength(from, to), lowerLevel: to });

const makeScene = (overrides: Partial<EnergyLevelScene> = {}): EnergyLevelScene => ({
  level: 1,
  history: [],
  lines: [lineOf(4, 3), lineOf(3, 2), lineOf(2, 1)],
  animation: undefined,
  preview: undefined,
  mode: 'emission',
  axis: 'wavelength',
  unit: 'eV',
  ...overrides,
});

const drawnTexts = (scene: EnergyLevelScene) => {
  const calls: CanvasCall[] = [];
  drawEnergyLevels(recordingContext(calls), 900, 460, false, scene);

  return calls.filter((call) => call.name === 'fillText').map(({ args: [text, x] }) => ({ text: String(text), x: Number(x) }));
};

const xOf = (texts: readonly { text: string; x: number }[], text: string) => texts.find((drawn) => drawn.text === text)?.x;

describe('drawEnergyLevels', () => {
  it('puts the series in order of rising frequency, Paschen then Balmer then Lyman, on the frequency axis', () => {
    const texts = drawnTexts(makeScene({ axis: 'frequency' }));

    const paschen = xOf(texts, 'Paschen') ?? Number.NaN;
    const balmer = xOf(texts, 'Balmer') ?? Number.NaN;
    const lyman = xOf(texts, 'Lyman') ?? Number.NaN;
    expect(paschen).toBeLessThan(balmer);
    expect(balmer).toBeLessThan(lyman);
  });

  it('marks the low-frequency red end on the left of the frequency axis and on the right of the wavelength axis', () => {
    const frequencyTexts = drawnTexts(makeScene({ axis: 'frequency' }));
    const wavelengthTexts = drawnTexts(makeScene());

    expect(xOf(frequencyTexts, 'low f (red end)')).toBeLessThan(xOf(frequencyTexts, 'high f') ?? Number.NaN);
    expect(xOf(wavelengthTexts, 'low f (red end)')).toBeGreaterThan(xOf(wavelengthTexts, 'high f') ?? Number.NaN);
  });

  it('labels the levels in units of 10^-19 J when joules are chosen', () => {
    const texts = drawnTexts(makeScene({ unit: 'J' })).map(({ text }) => text);

    expect(texts).toContain('Energy (×10⁻¹⁹ J)');
    expect(texts).toEqual(expect.arrayContaining(['-21.8', '-5.44', '-2.42']));
  });

  it('stacks the crowded upper level labels in level order, each written in full and clear of the next', () => {
    const calls: CanvasCall[] = [];
    drawEnergyLevels(recordingContext(calls), 900, 640, false, makeScene());
    const labelY = (text: string) => Number(calls.find((call) => call.name === 'fillText' && call.args[0] === text)?.args[2]);

    const ys = ['n = ∞', 'n = 6', 'n = 5', 'n = 4', 'n = 3'].map(labelY);
    const gaps = ys.slice(1).map((y, index) => y - (ys[index] ?? Number.NaN));

    gaps.forEach((gap) => expect(gap).toBeGreaterThanOrEqual(13));
  });

  it('labels a dragged jump with the energy gap it would make, in the chosen unit', () => {
    const preview = { from: 3, to: 2, x: 300 };

    expect(drawnTexts(makeScene({ preview })).map(({ text }) => text)).toContain('ΔE = 1.89 eV');
    expect(drawnTexts(makeScene({ preview, unit: 'J' })).map(({ text }) => text)).toContain('ΔE = 3.02 ×10⁻¹⁹ J');
  });

  it('groups the jump arrows by series, Lyman on the left, Balmer in the middle and Paschen on the right, whatever order they were made in', () => {
    const calls: CanvasCall[] = [];
    const history = [
      { from: 6, to: 3 },
      { from: 2, to: 1 },
      { from: 4, to: 2 },
    ];
    drawEnergyLevels(recordingContext(calls), 900, 460, false, makeScene({ history }));

    // Above the spectrum strip, an arrow shaft is the only vertical stroke: a moveTo then a lineTo at the same x.
    const spectrumTop = 460 - 92;
    const shafts = calls.flatMap((call, index) => {
      const next = calls[index + 1];
      const isVertical = call.name === 'moveTo' && next?.name === 'lineTo' && next.args[0] === call.args[0] && Number(call.args[1]) < spectrumTop;
      return isVertical ? [{ x: Number(call.args[0]), fromY: Number(call.args[1]) }] : [];
    });
    // Lower on the canvas is a lower start level: from 2 (Lyman), then 4 (Balmer), then 6 (Paschen).
    const xsFromLowestStart = shafts.toSorted((a, b) => b.fromY - a.fromY).map(({ x }) => x);

    expect(xsFromLowestStart).toHaveLength(3);
    expect(xsFromLowestStart).toEqual(xsFromLowestStart.toSorted((a, b) => a - b));
  });
});
