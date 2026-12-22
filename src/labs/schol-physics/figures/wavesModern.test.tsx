import { ThemeProvider } from '@mui/material/styles';
import { render } from '@testing-library/react';
import type { ComponentType } from 'react';
import { describe, expect, it } from 'vitest';
import { theme } from '../../../theme/theme';
import { AlphaShareGraph, DecaySituation, EnergyShare, alphaShare } from './binding';
import { ClosestPotentialGraph, ClosestRecoil, ClosestSituation, closestApproachFm, potentialMeV } from './closest';
import { DopplerGraph, DopplerSituation, DopplerWavefronts, observerRatio, sourceRatio } from './doppler';
import { FilmReflectanceGraph, FilmSituation, SlabOverSlit, filmReflectance, thinnestBrightNm } from './films';
import { AbsorptionLevels, PhotoelectricEnergy, PhotoelectricGraph, hydrogenLevelEv, maxKineticEv, thresholdUnits } from './photo';
import { PhotonAbsorbed, PhotonReflected, RadiationForceGraph, radiationForceNn } from './photonp';
import { PipeEndCorrectionGraph, PipeSituation, PipeStandingWaves, displacementShape, idealReciprocalFrequencyMs, lengthIntercept, reciprocalFrequencyMs, standingWavePositions } from './pipes';
import { StringBeats, StringFrequencyGraph, StringHarmonics, StringSituation, StringTensionGraph, beatEnvelope, beatSum, tensionFrequencyRatio } from './strings';
import { plotMapper, plotPath } from './wavesModernPlot';

const FIGURES: Readonly<Record<string, ComponentType>> = {
  DopplerSituation,
  DopplerWavefronts,
  DopplerGraph,
  StringSituation,
  StringHarmonics,
  StringFrequencyGraph,
  StringTensionGraph,
  StringBeats,
  PipeSituation,
  PipeStandingWaves,
  PipeEndCorrectionGraph,
  FilmSituation,
  SlabOverSlit,
  FilmReflectanceGraph,
  AbsorptionLevels,
  PhotoelectricEnergy,
  PhotoelectricGraph,
  ClosestSituation,
  ClosestRecoil,
  ClosestPotentialGraph,
  DecaySituation,
  EnergyShare,
  AlphaShareGraph,
  PhotonAbsorbed,
  PhotonReflected,
  RadiationForceGraph,
};

describe('waves and modern toolkit figures', () => {
  it.each(Object.entries(FIGURES))('draws %s as a captioned, labelled svg', (_, Figure) => {
    const { container } = render(
      <ThemeProvider theme={theme}>
        <Figure />
      </ThemeProvider>,
    );

    const svg = container.querySelector('svg');

    expect(svg?.getAttribute('aria-label')).toBeTruthy();
    expect(container.querySelector('figcaption')?.textContent).toBe(svg?.getAttribute('aria-label'));
    expect(svg?.querySelectorAll('text').length).toBeGreaterThan(0);
  });

  it('maps data to svg coordinates with y growing downward', () => {
    const map = plotMapper({ left: 10, right: 110, top: 0, bottom: 100, xMin: 0, xMax: 10, yMin: 0, yMax: 5 });

    expect([map.x(10), map.y(5), map.y(0)]).toEqual([110, 0, 100]);
  });

  it('starts a plotted path at the first sample', () => {
    const frame = { left: 0, right: 100, top: 0, bottom: 100, xMin: 0, xMax: 1, yMin: 0, yMax: 1 };

    expect(plotPath(frame, 0, 1, (x) => x).startsWith('M0.0,100.0')).toBe(true);
  });

  it('gives a source curve that diverges and an observer line that stops at 2', () => {
    expect(sourceRatio(0)).toBe(1);
    expect(sourceRatio(0.9)).toBeCloseTo(10);
    expect(observerRatio(1)).toBe(2);
  });

  it('gives the bat echo 41.18 kHz from the two-step ratio', () => {
    const wallHears = sourceRatio(5 / 343);

    expect(40 * wallHears * observerRatio(5 / 343)).toBeCloseTo(41.18, 2);
  });

  it('doubles the string frequency when the tension is quadrupled', () => {
    expect(tensionFrequencyRatio(4)).toBe(2);
  });

  it('beats at full strength at t = 0 and fades to nothing half a beat period later', () => {
    expect(beatSum(0)).toBeCloseTo(0);
    expect(beatEnvelope(0)).toBe(2);
    expect(beatEnvelope(0.5)).toBeCloseTo(0);
    expect(Math.abs(beatSum(0.5))).toBeLessThan(1e-9);
  });

  it('puts displacement nodes and antinodes at the right places in a closed pipe', () => {
    const { nodes, antinodes } = standingWavePositions('closed', 3);

    expect(nodes[0]).toBe(0);
    expect(antinodes).toEqual([1 / 3, 1]);
    expect(displacementShape('closed', 3, 1)).toBeCloseTo(-1);
    expect(displacementShape('open', 1, 0)).toBe(1);
    expect(displacementShape('open', 1, 0.5)).toBeCloseTo(0);
  });

  it('gives the open-pipe line a positive intercept and an L-axis crossing at -2kr', () => {
    expect(reciprocalFrequencyMs(0)).toBeGreaterThan(0);
    expect(reciprocalFrequencyMs(lengthIntercept)).toBeCloseTo(0);
    expect(idealReciprocalFrequencyMs(0)).toBe(0);
  });

  it('makes the film dark at t = 0 and brightest at lambda / 4n', () => {
    expect(filmReflectance(0)).toBe(0);
    expect(filmReflectance(thinnestBrightNm)).toBeCloseTo(1);
    expect(thinnestBrightNm).toBeCloseTo(103.4, 1);
  });

  it('puts the photoelectric line at zero at the threshold and at minus phi at f = 0', () => {
    expect(maxKineticEv(thresholdUnits)).toBeCloseTo(0);
    expect(maxKineticEv(0)).toBeCloseTo(-2.3);
    expect(hydrogenLevelEv(2)).toBeCloseTo(-3.4);
  });

  it('stops a 5 MeV alpha at 45.5 fm where U equals K', () => {
    expect(closestApproachFm(5)).toBeCloseTo(45.5, 1);
    expect(potentialMeV(closestApproachFm(5))).toBeCloseTo(5);
  });

  it('gives the alpha 98.3 percent of Q for uranium-238 and half for equal masses', () => {
    expect(alphaShare(234)).toBeCloseTo(0.983, 3);
    expect(alphaShare(4)).toBe(0.5);
  });

  it('gives a mirror twice the radiation force of an absorber', () => {
    expect(radiationForceNn(1, false)).toBeCloseTo(3.33, 2);
    expect(radiationForceNn(50, true)).toBeCloseTo(2 * radiationForceNn(50, false));
  });
});
