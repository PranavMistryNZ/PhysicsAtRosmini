import { describe, expect, it } from 'vitest';
import { advanceLaunch, energiesAt, launcherNote, newLaunch, predictedHeight, type LauncherSettings } from './launcherMaths';

const settings: LauncherSettings = { k: 120, x: 0.15, m: 0.3, isRough: false };

const fire = (options: LauncherSettings) => {
  const launch = newLaunch(options.x);
  launch.isRunning = true;
  while (launch.isRunning) advanceLaunch(launch, options, 1 / 60);

  return launch;
};

describe('spring launcher equations', () => {
  it('rises to the predicted height with no friction and keeps total energy', () => {
    const launch = fire(settings);
    const e = energiesAt(launch, settings);

    expect(launch.maxHeight).toBeCloseTo(predictedHeight(settings), 1);
    expect(e.spring + e.kinetic + e.gravity + e.heat).toBeCloseTo(0.5 * 120 * 0.15 ** 2, 2);
  });

  it('rises lower and makes heat on the rough surface, with finite values', () => {
    const rough = { ...settings, isRough: true };
    const launch = fire(rough);

    expect(launch.maxHeight).toBeLessThan(predictedHeight(rough));
    expect(launch.heat).toBeGreaterThan(0);
    expect(Number.isFinite(launcherNote(rough).length)).toBe(true);
  });
});
