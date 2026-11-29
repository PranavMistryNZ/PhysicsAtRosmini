import { useState } from 'react';
import { ControlBar, SelectControl, SliderControl } from '../../../simulation/controls';
import { clear, line, path, type Point } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { ActionButton, ButtonRow, MechReadout } from './MechControls';
import { isNarrow, plain, TAU } from './mechCommon';
import { displacementAt } from './damping';

type Start = 'cos' | 'sin' | 'push';
type Coach = { readonly crit: boolean; readonly N: number; readonly F: number; readonly start: Start };
type Step = readonly [title: string, text: string];

const W0 = TAU; // one period is one time unit on the drawing
const PERIODS = 5;
const LIGHT_RATE = 0.43;
const LIGHT_COLOR = '#8f86c9';
const PALE = '#c8d0e0';

/** Critical damping as a fraction of A: released from +A, started at equilibrium, or pushed towards equilibrium. */
const critX = (t: number, start: Start) => (start === 'push' ? (1 - W0 * t) * Math.exp(-W0 * t) : start === 'sin' ? W0 * t * Math.exp(-W0 * t) : (1 + W0 * t) * Math.exp(-W0 * t));

const stepsOf = ({ crit, N, F, start }: Coach): Step[] => {
  const sin = start === 'sin';
  const push = start === 'push';
  const r = Math.pow(F, 1 / N);
  const percent = Math.round(r * 100);
  const first: Step = [
    'Draw and label the axes',
    `Displacement goes up the page and time goes across. Mark **+A** and **−A** on the displacement axis. ${push ? 'The oscillator starts at +A but is already moving **towards** equilibrium, so the curve starts at +A sloping steeply down.' : sin ? 'The oscillator is pushed from equilibrium, so the curve will start at **zero**, moving upwards.' : 'The oscillator is released from rest at +A, so the curve will start there.'}`,
  ];
  if (!crit)
    return [
      first,
      ['Mark the periods on the time axis', 'Mark **T, 2T, 3T…** at **equal spacing**. Damping makes the swings smaller, but the period stays the same. Marking half-periods as well makes the next steps easier.'],
      [
        'Draw the envelope',
        `The question gives the decay: the amplitude falls to **${fixed(F, 2)}A after ${N} period${N > 1 ? 's' : ''}**. Mark that point first: at **${N > 1 ? N : ''}T**, a height of ${fixed(F, 2)}A above the axis (and the same distance below). Then draw a smooth **exponential decay** from +A through the point: steep at first, flattening towards the axis without ever touching it. Draw its mirror image from −A. The amplitude falls by the **same fraction** every period: ${fixed(F, 2)}${N > 1 ? `^(1/${N})` : ''} = **${fixed(r, 2)}**, so each peak is ${percent}% of the one before.${sin ? ' The envelope still starts at ±A at time zero, even though the curve itself starts at zero.' : ''}`,
      ],
      sin
        ? ['Mark where the curve touches and crosses', 'The curve crosses the time axis at **0, ½T, T, 1½T…** Peaks sit **on the top envelope** at ¼T, 1¼T, 2¼T… Troughs sit **on the bottom envelope** at ¾T, 1¾T…']
        : ['Mark where the curve touches and crosses', 'Peaks sit **on the top envelope** at 0, T, 2T… Troughs sit **on the bottom envelope** at ½T, 1½T… The curve crosses the time axis halfway between: at ¼T, ¾T, 1¼T…'],
      sin
        ? ['Draw the sine curve inside the envelope', 'Join the points with a smooth curve. It must touch the envelope at each peak and trough and **never go outside it**. Start at zero going upwards (a sine shape), steepest as it crosses the axis, because the oscillator starts at equilibrium moving at its fastest.']
        : ['Draw the cosine curve inside the envelope', 'Join the points with a smooth curve. It must touch the envelope at each peak and trough and **never go outside it**. Start flat at +A (a cosine shape), because the oscillator is released from rest.'],
      ['Check your sketch', `Check four things. The curve crosses the axis at **evenly spaced** times: damping does not change the period. Every peak and trough **touches the envelope**. Each peak is **${percent}%** of the one before. The curve **never goes outside** the envelope. ${sin ? 'It starts at zero, steepest there.' : 'It starts flat at +A.'}`],
    ];

  return [
    first,
    ['Mark the periods on the time axis', 'Mark **T, 2T, 3T…** at equal spacing. Here T is the period the system **would have without damping**. It sets the time scale: critical damping brings the system back to equilibrium in about **one period**.'],
    ['Draw the envelope', 'Critical damping removes the energy so quickly that the amplitude falls to almost **zero within about one period**. From +A, draw a dashed envelope that falls steeply and is almost on the axis by **T**. Draw its mirror image from −A. Compare it with light damping, where the envelope takes many periods to die away.'],
    push
      ? ['Mark the key points', 'Start at **+A**, sloping **steeply down** (it was pushed towards equilibrium). It crosses the axis early, at about **0.16T**, dips to a small minimum of about **−0.14A** at about 0.32T, then is back at equilibrium by about **T**.']
      : sin
        ? ['Mark the key points', 'Start at **zero**, where the curve is **steepest** (it was given a push). It rises to a small maximum, about **0.37A**, at roughly **0.16T**, well inside the envelope. By **T** it is back at equilibrium, and it **never crosses** the axis.']
        : ['Mark the key points', 'Start at **+A**, where the curve is **flat** (released from rest). About a quarter of a period later it is roughly halfway down, **0.5A**. By **T** it is back at equilibrium, and it **never crosses** the axis.'],
    push
      ? ['Draw the curve inside the envelope', 'Join the points with a smooth curve: a steep fall through the axis, **one small dip** below it, then level onto the axis by about T. Critical damping can overshoot equilibrium **once at most** (only when it starts moving towards equilibrium), but it never oscillates.']
      : sin
        ? ['Draw the curve inside the envelope', 'Join the points with one smooth hump: up from zero, over the small maximum, then down and levelling onto the axis by about T. There is **no oscillation**: it never goes below the axis.']
        : ['Draw the curve inside the envelope', 'Join the points with a smooth curve: flat at +A, steepest part in the first quarter period, then levelling onto the axis by about T. Released from +A, the curve follows the envelope all the way down. There is **no oscillation**: it never crosses the axis.'],
    ['Compare with other damping', `Critical damping is the **fastest return** to equilibrium${push ? ', overshooting once at most.' : ' without crossing it.'} **Over-damping** also never crosses, but is slower to get back. **Light damping** gets to the axis sooner but overshoots and keeps oscillating.`],
  ];
};

const draw = ({ context: c, width, height }: CanvasFrame, coach: Coach, n: number) => {
  clear(c, width, height);
  const narrow = isNarrow(width);
  const sin = coach.start === 'sin';
  const push = coach.start === 'push';
  const crit = coach.crit;
  const r = Math.pow(coach.F, 1 / coach.N);
  const g = -Math.log(r);
  const x0 = narrow ? 48 : 70;
  const x1 = width - (narrow ? 16 : 30);
  const ym = height / 2 - 6;
  const Ap = height * 0.36;
  const X = (t: number) => x0 + (t / PERIODS) * (x1 - x0);
  const Y = (v: number) => ym - v * Ap;
  const env = crit ? (t: number) => critX(t, 'cos') : (t: number) => Math.exp(-g * t);
  const curve = crit ? (t: number) => critX(t, coach.start) : (t: number) => Math.exp(-g * t) * (sin ? Math.sin(W0 * t) : Math.cos(W0 * t));
  const dot = (t: number, v: number, radius: number, color: string) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(X(t), Y(v), radius, 0, TAU);
    c.fill();
  };
  const dashed = (points: Point[], color: string, w: number, dash: number[]) => {
    c.setLineDash(dash);
    path(c, points, X, Y, color, w);
    c.setLineDash([]);
  };
  const sample = (f: (t: number) => number, step: number) => {
    const points: Point[] = [];
    for (let t = 0; t <= PERIODS; t += step) points.push([t, f(t)]);

    return points;
  };
  const mirror = (points: Point[]): Point[] => points.map(([t, v]) => [t, -v]);

  // 1 axes
  line(c, x0, ym, x1, ym, palette.axis, 1.6);
  line(c, x0, Y(1.12), x0, Y(-1.12), palette.axis, 1.6);
  plain(c, 'displacement', x0 + 6, Y(1.12) + 4, palette.muted, 11);
  plain(c, 'time', x1, ym + (n >= 2 ? 30 : 16), palette.muted, 11, 'right');
  for (const sign of [1, -1]) {
    line(c, x0 - 6, Y(sign), x0 + 6, Y(sign), palette.ink, 1.6);
    plain(c, sign > 0 ? '+A' : '−A', x0 - 10, Y(sign), n === 1 ? palette.yellow : palette.ink, 13, 'right', 'middle');
  }
  // 2 periods
  if (n >= 2)
    for (let k = 1; k <= PERIODS * 2; k++) {
      const big = k % 2 === 0;
      line(c, X(k / 2), ym - (big ? 7 : 4), X(k / 2), ym + (big ? 7 : 4), n === 2 ? palette.yellow : '#8a96b0', big ? 1.8 : 1.1);
      if (big) plain(c, `${k / 2 === 1 ? '' : k / 2}T`, X(k / 2), ym + 19, n === 2 ? palette.yellow : palette.ink, 12, 'center');
    }
  // 3 envelope
  if (n >= 3) {
    const envColor = n === 3 ? palette.yellow : palette.orange;
    const envWidth = n === 3 ? 2.4 : 1.7;
    if (crit && n === 3) {
      const light = sample((t) => Math.exp(-LIGHT_RATE * t), 0.05);
      c.globalAlpha = 0.45;
      dashed(light, LIGHT_COLOR, 1.3, [3, 5]);
      dashed(mirror(light), LIGHT_COLOR, 1.3, [3, 5]);
      c.globalAlpha = 1;
      plain(c, 'light damping envelope, for comparison', X(2.3), Y(Math.exp(-LIGHT_RATE * 2.3)) - 10, LIGHT_COLOR, 10);
    }
    if (n < 6 || !crit) {
      const top = sample(env, 0.02);
      dashed(top, n === 6 ? 'rgba(240,166,106,.55)' : envColor, envWidth, [7, 5]);
      dashed(mirror(top), n === 6 ? 'rgba(240,166,106,.55)' : envColor, envWidth, [7, 5]);
    }
    if (!crit && n < 6) {
      if (n === 3) {
        const te = Math.abs(coach.N - 1.6) < 1.1 ? coach.N + 1.3 : 1.6;
        plain(c, 'envelope: exponential decay', X(te), Y(Math.exp(-g * te)) - 10, palette.yellow, 11);
      }
      const color = n === 3 ? palette.yellow : PALE;
      const tx = X(coach.N);
      const ty = Y(coach.F);
      line(c, x0, ty, tx, ty, color, 1, [2, 4]);
      line(c, tx, ty, tx, ym, color, 1, [2, 4]);
      for (const sign of [1, -1]) dot(coach.N, sign * coach.F, n === 3 ? 5.5 : 3.5, color);
      line(c, x0 - 5, ty, x0 + 5, ty, color, 1.6);
      plain(c, `${fixed(coach.F, 2)}A`, x0 - 10, ty, color, 11, 'right', 'middle');
      if (n === 3) plain(c, `${fixed(coach.F, 2)}A after ${coach.N > 1 ? coach.N : ''}T`, tx + 8, ty - 12, palette.yellow, 11);
    }
    if (crit && n < 6) {
      const color = n === 3 ? palette.yellow : PALE;
      line(c, X(1), Y(1), X(1), ym, color, 1, [3, 4]);
      plain(c, 'amplitude almost zero by T', X(1) + 6, Y(0.55), color, 11);
    }
  }
  // 4 key points
  if (n >= 4 && n < 6) {
    const color = n === 4 ? palette.yellow : PALE;
    const radius = n === 4 ? 4.5 : 3;
    if (!crit) {
      for (let k = 0; k <= PERIODS * 4; k++) {
        const t = k / 4;
        const m = (k + (sin ? 3 : 0)) % 4;
        dot(t, m === 0 ? Math.exp(-g * t) : m === 2 ? -Math.exp(-g * t) : 0, radius, color);
      }
    } else {
      const tick = (t: number, v: number, slope: number, len: number) => {
        const dx = len / Math.hypot(1, slope);
        const dy = slope * dx;
        c.strokeStyle = color;
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(X(t) - dx, Y(v) + dy);
        c.lineTo(X(t) + dx, Y(v) - dy);
        c.stroke();
      };
      const k = (x1 - x0) / PERIODS / Ap;
      if (push) {
        dot(0, 1, radius, color);
        tick(0, 1, (-2 * W0) / k, 16);
        dot(1 / W0, 0, radius, color);
        dot(2 / W0, critX(2 / W0, 'push'), radius, color);
        if (n === 4) plain(c, 'one small dip ≈ −0.14A', X(2 / W0) + 8, Y(critX(2 / W0, 'push')) + 14, palette.yellow, 11);
      } else if (sin) {
        dot(0, 0, radius, color);
        tick(0, 0, W0 / k, 16);
        const tm = 1 / W0;
        dot(tm, critX(tm, 'sin'), radius, color);
        if (n === 4) plain(c, 'small maximum ≈ 0.37A at ≈ 0.16T', X(tm) + 8, Y(critX(tm, 'sin')) - 12, palette.yellow, 11);
      } else {
        dot(0, 1, radius, color);
        tick(0, 1, 0, 16);
        const th = 0.267;
        dot(th, critX(th, 'cos'), radius, color);
        if (n === 4) plain(c, '≈ 0.5A at ≈ ¼T', X(th) + 8, Y(0.5) - 8, palette.yellow, 11);
      }
      dot(1, critX(1, coach.start), radius, color);
      if (n === 4) plain(c, 'back at equilibrium by T', X(1) + 8, ym - 12, palette.yellow, 11);
    }
  }
  // 5 curve (kept on for the light-damping check in step 6)
  if (n === 5 || (n === 6 && !crit)) path(c, sample(curve, 0.005), X, Y, palette.violet, 2.8);
  // 6 light damping: check the sketch
  if (n === 6 && !crit) {
    const peaks: Point[] = [];
    for (let k = 0; k < PERIODS * 2; k++) {
      const t = sin ? k / 2 + 0.25 : k / 2;
      peaks.push([t, (k % 2 ? -1 : 1) * Math.exp(-g * t)]);
    }
    for (const [t, v] of peaks) dot(t, v, 4, palette.yellow);
    for (let k = 0; k + 2 < peaks.length && k < 4; k += 2) {
      const next = peaks[k + 2]!;
      plain(c, `×${fixed(r, 2)} of the last peak`, X(next[0]) + 8, Y(next[1]) - 14, palette.yellow, 11);
    }
    const z0 = sin ? 0 : 0.25;
    const yb = Y(-1.02);
    for (let k = 0; k < 3; k++) {
      const ta = z0 + k / 2;
      const tb = ta + 0.5;
      line(c, X(ta), yb, X(tb), yb, palette.green, 1.4);
      line(c, X(ta), yb - 4, X(ta), yb + 4, palette.green, 1.4);
      line(c, X(tb), yb - 4, X(tb), yb + 4, palette.green, 1.4);
      line(c, X(ta), ym, X(ta), yb, palette.green, 1, [2, 4]);
    }
    line(c, X(z0 + 1.5), ym, X(z0 + 1.5), yb, palette.green, 1, [2, 4]);
    plain(c, 'equal gaps between crossings: the period does not change', X(z0 + 1.6), yb, palette.green, 11, 'left', 'middle');
  }
  // 6 critical damping: compare
  if (n === 6 && crit) {
    const zo = 2.5;
    const so = W0 * Math.sqrt(zo * zo - 1);
    const r1 = -(zo * W0 - so);
    const r2 = -(zo * W0 + so);
    const c1 = (-2 * W0 - r2) / (r1 - r2);
    const cm = coach.start;
    const lightOf = (t: number) => Math.exp(-LIGHT_RATE * t) * (sin ? Math.sin(W0 * t) : Math.cos(W0 * t));
    const overOf = (t: number) => (push ? c1 * Math.exp(r1 * t) + (1 - c1) * Math.exp(r2 * t) : sin ? (W0 / (2 * so)) * (Math.exp(-(zo * W0 - so) * t) - Math.exp(-(zo * W0 + so) * t)) : displacementAt(zo, W0, 1, t));
    path(c, sample(lightOf, 0.01), X, Y, '#4a4370', 1.6);
    dashed(sample(overOf, 0.01), palette.red, 2, [6, 5]);
    path(c, sample((t) => critX(t, cm), 0.01), X, Y, palette.green, 3);
    if (push) {
      plain(c, 'critical damping: one small overshoot', X(0.36), Y(-0.3), palette.green, 12);
      plain(c, 'over-damped (slower)', X(1.45), Y(0.3), palette.red, 11);
    } else if (sin) {
      plain(c, 'critical damping', X(0.3), Y(0.5), palette.green, 12);
      plain(c, 'over-damped (rises less, returns slower)', X(1.2), Y(0.22), palette.red, 11);
    } else {
      plain(c, 'critical damping', X(0.42), Y(0.62), palette.green, 12);
      plain(c, 'over-damped (slower)', X(1.45), Y(0.3), palette.red, 11);
    }
    plain(c, 'light damping (overshoots)', X(2.6), Y(-0.62), LIGHT_COLOR, 11);
    line(c, X(1), Y(0.9), X(1), ym, palette.green, 1, [3, 4]);
    plain(c, 'critical: back by about T', X(1) + 6, Y(0.92), palette.green, 10);
  }
};

export const DampingDrawSim = () => {
  const [coach, setCoach] = useState<Coach>({ crit: false, N: 4, F: 0.2, start: 'cos' });
  const [step, setStep] = useState(1);
  const steps = stepsOf(coach);
  const n = Math.min(step, steps.length);
  const [title, text] = steps[n - 1]!;
  const change = (next: Coach) => setCoach(next.crit || next.start !== 'push' ? next : { ...next, start: 'cos' });

  return (
    <div>
      <SimulationCanvas label="A graph drawing coach: axes, period marks, envelope, key points and the damped curve, built up step by step" height={{ wide: 330, narrow: 330 }} onDraw={(frame) => draw(frame, coach, n)} />
      <ControlBar>
        <SelectControl
          label="Damping"
          value={coach.crit ? 'crit' : 'light'}
          options={[
            { value: 'light', label: 'Light damping: oscillates and dies away' },
            { value: 'crit', label: 'Critical damping: back to equilibrium in about one period' },
          ]}
          onChange={(kind) => change({ ...coach, crit: kind === 'crit' })}
        />
        {!coach.crit && <SliderControl label="Given: amplitude after" value={coach.N} text={`${coach.N} period${coach.N > 1 ? 's' : ''}`} min={1} max={5} step={1} onChange={(N) => change({ ...coach, N })} />}
        {!coach.crit && <SliderControl label="has fallen to" value={coach.F} text={`${fixed(coach.F, 2)}A`} min={0.05} max={0.9} step={0.05} onChange={(F) => change({ ...coach, F })} />}
        <SelectControl
          label="How it starts"
          value={coach.start}
          options={[
            { value: 'cos', label: 'Released from rest at +A (cosine)' },
            { value: 'sin', label: 'Pushed from equilibrium (sine)' },
            ...(coach.crit ? [{ value: 'push', label: 'From +A, pushed towards equilibrium (critical only)' }] : []),
          ]}
          onChange={(start) => change({ ...coach, start: start as Start })}
        />
        <MechReadout lines={[`**Step ${n} of ${steps.length} · ${title}**`, text]} />
        <ButtonRow>
          <ActionButton label="Back" onClick={() => setStep(Math.max(1, n - 1))} />
          <ActionButton label="Next" onClick={() => setStep(Math.min(steps.length, n + 1))} />
        </ButtonRow>
      </ControlBar>
    </div>
  );
};
