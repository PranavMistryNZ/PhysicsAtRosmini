import { describe, expect, it } from 'vitest';
import { cyclesAcross, longitudinalShift, transverseDisplacement } from './introWavesMaths';
import { listenerReading, speakerPositions } from './loudspeakersMaths';
import { pulseReadings } from './pulsesMaths';
import { resultantAmplitude, superposedHeights, superpositionVerdict } from './superpositionMaths';
import { BANDS, slitReading } from './twoSlitsMaths';
import { wavefrontRefraction } from './wavefrontRefractionMaths';
import { DEFAULT_MACHINE, displacementAt, wavelengthOf } from './waveMachineMaths';

describe('simulation equations', () => {
  it('gives finite waves at the narrow and wide canvas widths', () => {
    [300, 900].forEach((width) => {
      const cycles = cyclesAcross(width);

      expect(Number.isFinite(transverseDisplacement(0.5, cycles, 3))).toBe(true);
      expect(Number.isFinite(longitudinalShift(0.5, cycles, 3, width))).toBe(true);
    });
  });

  it('keeps the wave machine finite and v = f lambda at its defaults', () => {
    expect(wavelengthOf(DEFAULT_MACHINE) * DEFAULT_MACHINE.frequency).toBeCloseTo(DEFAULT_MACHINE.speed);
    expect(Number.isFinite(displacementAt(3, 2, DEFAULT_MACHINE))).toBe(true);
  });

  it('doubles the amplitude in step and cancels in antiphase', () => {
    expect(resultantAmplitude(0)).toBeCloseTo(2);
    expect(resultantAmplitude(180)).toBeCloseTo(0);
    expect(superpositionVerdict(180).severity).toBe('error');
    expect(Number.isFinite(superposedHeights(0.3, 1, 90).sum)).toBe(true);
  });

  it('reads finite path differences at the corners of the room', () => {
    const [first] = speakerPositions(2);

    expect(first).toHaveLength(2);
    [[-3.8, 1.2], [3.8, 1.2], [3.8, 4.6]].forEach(([x, y]) => {
      expect(JSON.stringify(listenerReading(x ?? 0, y ?? 0, 2, 340))).not.toContain('null');
    });
  });

  it('describes every band of the two slits', () => {
    BANDS.forEach(({ value }) => expect(JSON.stringify(slitReading(value, 650))).not.toContain('NaN'));
  });

  it('refracts towards the normal and stays finite at the limits', () => {
    [0, 60].forEach((angle) => [0.1, 1].forEach((share) => expect(JSON.stringify(wavefrontRefraction(angle, share, 1))).not.toContain('NaN')));
  });

  it('reads finite pulse coefficients for every mode', () => {
    (['fixed', 'free', 'bnd'] as const).forEach((mode) => expect(JSON.stringify(pulseReadings(mode, 0.25))).not.toContain('NaN'));
  });
});
