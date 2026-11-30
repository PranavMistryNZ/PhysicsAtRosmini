import { fmt } from '../../../simulation/format';
import { gradientThroughOrigin, type Reading } from './practicalsMaths';
import { GRAVITY } from './signed';

export const BUNG_MASS = 0.025;
export const REVOLUTIONS = 10;
const REVOLUTION_TOLERANCE = 0.6;
const AGREEMENT = 0.05;

export type BungRow = { readonly hanging: number; readonly radius: number; readonly tenPeriods: number; readonly period: number; readonly speed: number; readonly force: number };

/** Seconds for one revolution when the hanging weight provides the centripetal force. */
export const bungPeriod = (hanging: number, radius: number) => (2 * Math.PI * radius) / Math.sqrt((hanging * GRAVITY * radius) / BUNG_MASS);

export const bungRow = (hanging: number, radius: number, tenPeriods: number): BungRow => {
  const period = tenPeriods / REVOLUTIONS;
  const speed = (2 * Math.PI * radius) / period;

  return { hanging, radius, tenPeriods, period, speed, force: (BUNG_MASS * speed * speed) / radius };
};

/** Judges a stopwatch time. A good one gives the row to record. */
export const judgeTiming = (hanging: number, radius: number, tenPeriods: number | null, isRunning: boolean) => {
  if (isRunning || tenPeriods === null) return { kind: 'info' as const, text: `Start the stopwatch as the bung passes the marker, then stop it after ${REVOLUTIONS} revolutions.`, row: null };
  const period = bungPeriod(hanging, radius);
  const revolutions = tenPeriods / period;
  if (Math.abs(revolutions - REVOLUTIONS) > REVOLUTION_TOLERANCE) return { kind: 'bad' as const, text: `That time is about ${fmt(revolutions, 2)} revolutions, not ${REVOLUTIONS}. Reset and try again.`, row: null };

  return {
    kind: 'ok' as const,
    text: `Recorded: 10T = ${tenPeriods.toFixed(2)} s. That's ${fmt(Math.abs(revolutions - REVOLUTIONS) * period, 2)} s from a perfect timing.`,
    row: bungRow(hanging, radius, tenPeriods),
  };
};

export const bungPoints = (rows: readonly BungRow[]): Reading[] => rows.map(({ hanging, force }) => ({ x: hanging * GRAVITY, y: force, isUsed: true }));

export const bungGradient = (rows: readonly BungRow[]) => gradientThroughOrigin(bungPoints(rows), 2);

export const bungNote = (rows: readonly BungRow[]) => {
  const gradient = bungGradient(rows);
  if (gradient === null) return 'Record at least three different hanging masses to compare $F_{c}$ with $Mg$.';
  const verdict = Math.abs(gradient - 1) < AGREEMENT ? 'Your results agree within 5%.' : `Your results are ${fmt(Math.abs(gradient - 1) * 100, 2)}% out, most likely from timing errors.`;

  return `Best-fit gradient = ${fmt(gradient)}. A gradient of 1 means $F_{c} = Mg$ exactly: the hanging weight provides the centripetal force. ${verdict}`;
};
