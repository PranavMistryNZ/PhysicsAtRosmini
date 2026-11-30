import { GRAVITY } from './signed';

export type Landing = 'stop' | 'bounce';

export type Impact = { readonly dp: number; readonly average: number; readonly peak: number; readonly timesWeight: number; readonly forceAt: (seconds: number) => number };

/** The force is a half sine over the contact time, so its peak is pi/2 times the average. */
export const impact = (mass: number, speed: number, contactSeconds: number, landing: Landing): Impact => {
  const speedAfter = landing === 'bounce' ? speed / 2 : 0;
  const dp = mass * (speed + speedAfter);
  const average = dp / contactSeconds;
  const peak = (Math.PI / 2) * average;

  return { dp, average, peak, timesWeight: average / (mass * GRAVITY), forceAt: (seconds) => peak * Math.sin((Math.PI * seconds) / contactSeconds) };
};
