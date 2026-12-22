import { ThemeProvider } from '@mui/material/styles';
import { render } from '@testing-library/react';
import type { ComponentType } from 'react';
import { describe, expect, it } from 'vitest';
import { theme } from '../../../theme/theme';
import { energyKept, neutronVelocityFraction, targetVelocityFraction, CollideEnergyGraph, CollideSituation, CollideSpeedGraph } from './collide';
import { sampleCurve } from './mechanicsGraph';
import { OrbitCatchUp, OrbitGeostationary, OrbitPeriodGraph, OrbitSituation, orbitPeriodHours } from './orbit';
import { RangeComponents, RangeFromHeight, RangeGraph, RangeSituation, RangeWithWind, rangeFraction } from './range';
import { RollingForces, RollingGraph, RollingSituation, rollingSpeedFraction } from './rolling';
import { ShmBungyGraph, ShmCombinations, ShmForceLine, ShmHangingSpring, ShmWaveGraph, bungySpeed, shmFractions } from './shm';

const figures: Record<string, ComponentType> = {
  RangeSituation,
  RangeComponents,
  RangeGraph,
  RangeFromHeight,
  RangeWithWind,
  RollingSituation,
  RollingForces,
  RollingGraph,
  CollideSituation,
  CollideSpeedGraph,
  CollideEnergyGraph,
  OrbitSituation,
  OrbitGeostationary,
  OrbitPeriodGraph,
  OrbitCatchUp,
  ShmHangingSpring,
  ShmForceLine,
  ShmWaveGraph,
  ShmCombinations,
  ShmBungyGraph,
};

const peakOf = (y: (x: number) => number, from: number, to: number) => sampleCurve(y, from, to, 900).reduce((best, point) => (point[1] > best[1] ? point : best));

describe('mechanics toolkit figures', () => {
  it.each(Object.entries(figures))('draws %s as a labelled svg with a caption', (_name, Figure) => {
    const { container } = render(
      <ThemeProvider theme={theme} defaultMode="light">
        <Figure />
      </ThemeProvider>,
    );

    expect(container.querySelector('svg')).not.toBeNull();
    expect(container.querySelectorAll('svg text').length).toBeGreaterThan(0);
    expect(container.querySelector('figcaption')?.textContent).toBeTruthy();
  });

  it('puts the maximum projectile range at 45 degrees and zero at the ends', () => {
    const [angle, range] = peakOf(rangeFraction, 0, 90);

    expect(angle).toBeCloseTo(45, 1);
    expect(range).toBeCloseTo(1, 5);
    expect(rangeFraction(0)).toBeCloseTo(0, 10);
    expect(rangeFraction(90)).toBeCloseTo(0, 10);
    expect(rangeFraction(30)).toBeCloseTo(rangeFraction(60), 10);
  });

  it('ranks rolling bodies sphere, disc, hoop and keeps a frictionless slider at 1', () => {
    expect(rollingSpeedFraction(0)).toBe(1);
    expect(rollingSpeedFraction(0.4)).toBeGreaterThan(rollingSpeedFraction(0.5));
    expect(rollingSpeedFraction(0.5)).toBeGreaterThan(rollingSpeedFraction(1));
    expect(rollingSpeedFraction(1)).toBeCloseTo(Math.SQRT1_2, 10);
  });

  it('stops the neutron at n = 1 and sends it back at the same speed from a wall', () => {
    expect(neutronVelocityFraction(1)).toBe(0);
    expect(targetVelocityFraction(1)).toBe(1);
    expect(neutronVelocityFraction(1e9)).toBeCloseTo(-1, 6);
    expect(energyKept(12)).toBeCloseTo(0.716, 3);
  });

  it('gives a 24 hour period at the geostationary radius and 92 minutes at 400 km', () => {
    expect(orbitPeriodHours(4.22e7)).toBeCloseTo(23.93, 1);
    expect(orbitPeriodHours(6.77e6) * 60).toBeCloseTo(92.4, 0);
  });

  it('keeps the SHM acceleration opposite the displacement and the speed greatest at x = 0', () => {
    const { x, v, a } = shmFractions(0.25);

    expect(x).toBeCloseTo(0, 10);
    expect(Math.abs(v)).toBeCloseTo(1, 10);
    expect(shmFractions(0.1).a).toBeCloseTo(-shmFractions(0.1).x, 10);
    expect(a).toBeCloseTo(0, 10);
  });

  it('puts the greatest bungy speed 4.9 m below the taut point at 21.0 m/s', () => {
    const [fallen, speed] = peakOf(bungySpeed, 0, 40);

    expect(fallen).toBeCloseTo(24.9, 1);
    expect(speed).toBeCloseTo(21.0, 1);
    expect(bungySpeed(0)).toBe(0);
  });
});
