import { arrow, line, path, plotFrame, type Point } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { plain, TAU } from './mechCommon';
import { momentAt, type ShmDerived, type ShmMoment, type ShmRun } from './shm';

export const LINK = 'rgba(255,215,106,.75)';
export const GUIDE = '#3a4868';
const NOW_LINE = '#33405e';
const TRAIL_STEPS = 22;
const TRAIL_SPAN_PERIODS = 0.45;
const NARROW_LABEL_MARGIN = 70;

type Context = CanvasRenderingContext2D;

export const dot = (context: Context, x: number, y: number, color: string, radius = 5) => {
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, radius, 0, TAU);
  context.fill();
  context.strokeStyle = '#0b1020';
  context.lineWidth = 1.5;
  context.stroke();
};

/** An arrow drawn only when it is long enough to see. */
export const directionArrow = (context: Context, x: number, y: number, dx: number, dy: number, color: string) => {
  if (Math.hypot(dx, dy) < 3) return;

  arrow(context, x, y, x + dx, y + dy, color, 2, 7);
};

/** Fading trail of where the object has just been, recomputed from the motion itself so it follows slow motion and damping. */
export const trail = (context: Context, d: ShmDerived, run: ShmRun, position: (x: number) => Point, color: string) => {
  const span = TRAIL_SPAN_PERIODS * (TAU / d.w);
  for (let i = TRAIL_STEPS; i >= 1; i--) {
    const time = run.t - (span * i) / TRAIL_STEPS;
    if (time < 0) continue;

    const [px, py] = position(momentAt(d, time).x);
    const fresh = 1 - i / TRAIL_STEPS;
    context.globalAlpha = 0.08 + 0.62 * fresh;
    context.fillStyle = color;
    context.beginPath();
    context.arc(px, py, 1.5 + 3.2 * fresh, 0, TAU);
    context.fill();
  }
  context.globalAlpha = 1;
};

type TimeWindow = { readonly t0: number; readonly t1: number };
type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** One quantity against time, with a dot at the present moment. */
export const timeGraph = (context: Context, box: Box, time: TimeWindow, range: number, label: string, color: string, index: 1 | 2 | 3, run: ShmRun, value: number, showTimeLabel: boolean) => {
  const { x, y, w, h } = box;
  const { toX, toY } = plotFrame(context, { x, y, width: w, height: h }, { xMin: time.t0, xMax: time.t1, yMin: -range, yMax: range }, { y: `​${label}`, x: showTimeLabel ? '​time' : undefined, formatY: (v) => fixed(v, 2) });
  path(context, run.hist.map((q): Point => [q[0], q[index]]), toX, toY, color, 2.2);
  const nowX = toX(run.t);
  const nowY = toY(value);
  line(context, nowX, y, nowX, y + h, NOW_LINE, 1, [3, 4]);
  dot(context, nowX, nowY, color, 5);
  const unit = /\((.*)\)/.exec(label)?.[1] ?? '';
  const leftSide = nowX > x + w - NARROW_LABEL_MARGIN;
  plain(context, `${fixed(value, 2)} ${unit}`, nowX + (leftSide ? -9 : 9), nowY + (value >= 0 ? -8 : 15), color, 11, leftSide ? 'right' : 'left');
};

/** Energy against time on the same time axis: kinetic, potential and total. */
export const energyGraph = (context: Context, box: Box, time: TimeWindow, d: ShmDerived, run: ShmRun, kinetic: number, potential: number) => {
  const { x, y, w, h } = box;
  const total = 0.5 * d.k * d.A * d.A;
  const { toX, toY } = plotFrame(context, { x, y, width: w, height: h }, { xMin: time.t0, xMax: time.t1, yMin: 0, yMax: total * 1.4 }, { y: '​energy (J)', x: '​time', formatY: (v) => fixed(v, 3) });
  const energyAt = (q: ShmRun['hist'][number]) => ({ ep: 0.5 * d.k * q[1] * q[1], ek: 0.5 * d.m * q[2] * q[2] });
  path(context, run.hist.map((q): Point => [q[0], energyAt(q).ek + energyAt(q).ep]), toX, toY, palette.muted, 1.6);
  path(context, run.hist.map((q): Point => [q[0], energyAt(q).ep]), toX, toY, palette.green, 2.2);
  path(context, run.hist.map((q): Point => [q[0], energyAt(q).ek]), toX, toY, palette.cyan, 2.2);
  const nowX = toX(run.t);
  line(context, nowX, y, nowX, y + h, NOW_LINE, 1, [3, 4]);
  dot(context, nowX, toY(potential), palette.green, 4.5);
  dot(context, nowX, toY(kinetic), palette.cyan, 4.5);
  const leftSide = nowX > x + w - NARROW_LABEL_MARGIN;
  const labelX = nowX + (leftSide ? -9 : 9);
  const align = leftSide ? 'right' : 'left';
  drawRichText(context, 'E_k', labelX, toY(kinetic) + (kinetic >= potential ? -7 : 14), palette.cyan, 11, align);
  drawRichText(context, 'E_p', labelX, toY(potential) + (potential > kinetic ? -7 : 14), palette.green, 11, align);
  plain(context, 'total mechanical energy', x + w - 4, toY(total) - 5, '#c8d0e0', 10, 'right');
};

/** Energy against position: potential energy parabola, kinetic energy upside-down parabola, total line. */
export const positionEnergyGraph = (context: Context, box: Box, d: ShmDerived, now: ShmMoment, kinetic: number, potential: number) => {
  const { x, y, w, h } = box;
  const total = 0.5 * d.k * d.A * d.A;
  const energy = kinetic + potential;
  const cx = x + w / 2;
  const base = y + h - 18;
  const halfWidth = w / 2 - 10;
  const top = y + 30;
  const toX = (q: number) => cx + (q / d.A) * halfWidth;
  const toY = (e: number) => base - (e / total) * (base - top - 8);
  line(context, x, base, x + w, base, palette.axis, 1.3);
  line(context, cx, y + 4, cx, base, '#4a5878', 1, [4, 4]);
  plain(context, 'energy', cx + 5, y + 12, palette.muted, 10);
  plain(context, 'position x', cx, y + h - 3, palette.muted, 10, 'center');
  plain(context, '−A', toX(-d.A), base + 13, palette.muted, 10, 'center');
  plain(context, '+A', toX(d.A), base + 13, palette.muted, 10, 'center');
  const potentialCurve: Point[] = [];
  const kineticCurve: Point[] = [];
  const reach = Math.sqrt((2 * energy) / d.k);
  for (let i = -40; i <= 40; i++) {
    const q = (d.A * i) / 40;
    potentialCurve.push([q, 0.5 * d.k * q * q]);
    if (Math.abs(q) <= reach + 1e-9) kineticCurve.push([q, energy - 0.5 * d.k * q * q]);
  }
  line(context, toX(-d.A), toY(total), toX(d.A), toY(total), '#56657f', 1, [3, 4]);
  line(context, toX(-reach), toY(energy), toX(reach), toY(energy), palette.muted, 1.6);
  plain(context, 'total mechanical energy', cx, toY(energy) - 6, '#c8d0e0', 10, 'center');
  path(context, potentialCurve, toX, toY, palette.green, 2.2);
  path(context, kineticCurve, toX, toY, palette.cyan, 2.2);
  const markX = toX(now.x);
  line(context, markX, toY(energy), markX, base, LINK, 1.2, [3, 4]);
  dot(context, markX, toY(potential), palette.green, 5);
  dot(context, markX, toY(kinetic), palette.cyan, 5);
  dot(context, markX, base, palette.violet, 4);
  const leftSide = now.x > 0;
  const align = leftSide ? 'right' : 'left';
  drawRichText(context, 'E_k', markX + (leftSide ? -9 : 9), toY(kinetic) + 4, palette.cyan, 11, align);
  drawRichText(context, 'E_p', markX + (leftSide ? -9 : 9), toY(potential) + 4, palette.green, 11, align);
};
