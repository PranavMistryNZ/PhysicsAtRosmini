import { ThemeProvider } from '@mui/material/styles';
import { render } from '@testing-library/react';
import type { ComponentType } from 'react';
import { describe, expect, it } from 'vitest';
import { theme } from '../../../theme/theme';
import { CellsGraph, CellsNoLoad, CellsSituation, parallelVoltage } from './cells';
import { DielectricCircuits, DielectricGraph, DielectricSituation, workConstantQ, workConstantV } from './dielectric';
import { mapX, mapY, plotPath, type Axis } from './electricityGraph';
import { LcrCircuit, LcrCurrentGraph, LcrImpedance, LcrReactanceGraph, RESONANT_RAD_PER_S, relativeCurrent } from './lcr';
import { LimitsApproachGraph, LimitsRangeGraph, projectileRange, recoilApproach } from './limits';
import { EfficiencyGraph, PowerGraph, PowerParallelLoads, PowerSituation, efficiency, loadPower } from './power';
import { RailsForces, RailsGraph, RailsSituation, RailsVerticalField, railSpeed } from './rails';
import { PendulumUnits, StringUnits } from './units';

const figures: Record<string, ComponentType> = {
  PowerSituation,
  PowerGraph,
  EfficiencyGraph,
  PowerParallelLoads,
  CellsSituation,
  CellsNoLoad,
  CellsGraph,
  DielectricSituation,
  DielectricCircuits,
  DielectricGraph,
  RailsSituation,
  RailsForces,
  RailsVerticalField,
  RailsGraph,
  LcrCircuit,
  LcrReactanceGraph,
  LcrCurrentGraph,
  LcrImpedance,
  PendulumUnits,
  StringUnits,
  LimitsRangeGraph,
  LimitsApproachGraph,
};

const peakOf = (f: (value: number) => number, from: number, to: number) => {
  const steps = 10000;
  const samples = Array.from({ length: steps + 1 }, (_, index) => from + ((to - from) * index) / steps);

  return samples.reduce((best, value) => (f(value) > f(best) ? value : best));
};

describe('electricity toolkit figures', () => {
  it.each(Object.entries(figures))('draws %s as a labelled svg', (_name, Figure) => {
    const { container } = render(
      <ThemeProvider theme={theme} defaultMode="light">
        <Figure />
      </ThemeProvider>,
    );

    expect(container.querySelector('svg')).not.toBeNull();
    expect(container.querySelectorAll('svg text').length).toBeGreaterThan(0);
  });

  it('puts the load power maximum at R = r with P = emf squared over 4r', () => {
    expect(peakOf(loadPower, 0.01, 10)).toBeCloseTo(2, 2);
    expect(loadPower(2)).toBeCloseTo(1.125, 6);
    expect(efficiency(2)).toBe(0.5);
  });

  it('gives the no-load voltage of the two cells as 1.30 V', () => {
    expect(parallelVoltage(1e9)).toBeCloseTo(1.3, 6);
    expect(parallelVoltage(0)).toBe(0);
  });

  it('gives the slab work 576 nJ and 192 nJ for kappa = 3', () => {
    const unitJoules = 0.5 * 4e-9 * 12 ** 2;

    expect(workConstantV(3) * unitJoules).toBeCloseTo(576e-9, 12);
    expect(workConstantQ(3) * unitJoules).toBeCloseTo(192e-9, 12);
  });

  it('levels the rod speeds off at 2.88 and 3.51 m/s', () => {
    expect(railSpeed(100, 1)).toBeCloseTo(2.88, 2);
    expect(railSpeed(100, Math.cos((25 * Math.PI) / 180))).toBeCloseTo(3.51, 2);
    expect(railSpeed(0, 1)).toBe(0);
  });

  it('gives equal current at 1500 and 2667 rad/s with resonance at their geometric mean', () => {
    expect(RESONANT_RAD_PER_S).toBeCloseTo(2000, 6);
    expect(relativeCurrent(1500)).toBeCloseTo(relativeCurrent(2666.7), 4);
    expect(relativeCurrent(RESONANT_RAD_PER_S)).toBeCloseTo(1, 9);
  });

  it('puts the flat ground range maximum at 45 degrees and the limits at their values', () => {
    expect(peakOf((degrees) => projectileRange(degrees, 0), 1, 89)).toBeCloseTo(45, 1);
    expect(projectileRange(0, 5)).toBeCloseTo(10 * Math.sqrt((2 * 5) / 9.81), 6);
    expect(recoilApproach(1e9)).toBeCloseTo(1, 6);
    expect(recoilApproach(1)).toBe(2);
  });

  it('maps axis values onto the plot box and clamps curves to the y axis', () => {
    const axis: Axis = { min: 0, max: 10, label: '', ticks: [] };

    expect(mapX(axis, 10)).toBeGreaterThan(mapX(axis, 0));
    expect(mapY(axis, 10)).toBeLessThan(mapY(axis, 0));
    expect(plotPath(axis, axis, () => 1e6).split(' ').every((point) => point.endsWith(`,${mapY(axis, 10).toFixed(1)}`))).toBe(true);
  });
});
