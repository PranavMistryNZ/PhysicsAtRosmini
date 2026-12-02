import { useRef, useState } from 'react';
import { ControlBar, SelectControl, SliderControl } from '../../../simulation/controls';
import { clear, line, path, plotFrame, type Point } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { ActionButton, ButtonRow, MechReadout, ToggleBox } from './MechControls';
import { bar, isNarrow, panel, plain, TAU } from './mechCommon';
import { advance, dampingWord, derive, momentAt, newRun, PAGE_PERIODS, periodOf, type ShmDerived, type ShmMode, type ShmParams, type SharedValues, type ShmRun } from './shm';
import { directionArrow, dot, energyGraph, GUIDE, LINK, positionEnergyGraph, timeGraph, trail } from './shmDrawing';

const DEFAULTS: ShmParams = { mode: 'spring', m: 0.5, k: 20, l: 1, A: 0.1, b: 0 };
const LEGEND = [
  { color: palette.yellow, label: 'Projection line and point on the circle' },
  { color: palette.violet, label: 'Displacement, x' },
  { color: palette.yellow, label: 'Velocity, v' },
  { color: palette.red, label: 'Acceleration, a' },
  { color: palette.cyan, label: 'Kinetic energy, $E_k$' },
  { color: palette.green, label: 'Potential energy, $E_p$' },
];
const MODE_OPTIONS = [
  { value: 'spring', label: 'Mass on a spring' },
  { value: 'pend', label: 'Simple pendulum' },
];
const PENDULUM_ARM = 150;
const PENDULUM_SCALE = 400;
const BIG_SWING_RATIO = 0.26;

type View = { readonly link: boolean; readonly velocityAcceleration: boolean };

const readoutLines = (d: ShmDerived, run: ShmRun) => {
  const now = momentAt(d, run.t);
  const T = periodOf(d);
  const kinetic = 0.5 * d.m * now.v * now.v;
  const potential = 0.5 * d.k * now.x * now.x;
  const phase = (d.wd * run.t) % TAU;
  const damped = d.gam > 0;
  const lines = [
    `${d.mode === 'spring' ? '$T = 2\\pi\\sqrt{m/k}$' : '$T = 2\\pi\\sqrt{l/g}$'} = **${fixed(T, 3)} s**; $f$ = ${fixed(1 / T, 3)} Hz; $\\omega$ = ${fixed(d.w, 2)} rad s⁻¹.`,
    `$v_{\\text{max}} = A\\omega$ = ${fixed(d.A * d.w, 3)} m s⁻¹; $a_{\\text{max}} = A\\omega^{2}$ = ${fixed(d.A * d.w * d.w, 3)} m s⁻².`,
    damped
      ? `Now: phase = ${fixed(phase, 2)} rad; $x$ = ${fixed(now.x, 3)} m, $v$ = ${fixed(now.v, 3)} m s⁻¹, $a$ = ${fixed(now.a, 3)} m s⁻².`
      : `Now: phase $\\omega t$ = ${fixed(phase, 2)} rad; $x = A\\cos\\omega t$ = ${fixed(now.x, 3)} m, $v$ = ${fixed(now.v, 3)} m s⁻¹, $a$ = ${fixed(now.a, 3)} m s⁻².`,
    `Energy: $E_{k}$ ${fixed(kinetic, 4)} J + $E_{p}$ ${fixed(potential, 4)} J = ${fixed(kinetic + potential, 4)} J${damped ? ' (falling: damping turns it into heat)' : ' (constant)'}.`,
  ];
  if (d.mode === 'pend' && d.A / d.l > BIG_SWING_RATIO) lines.push('**Note:** this swing is more than 15°, so a real pendulum would be slightly slower than the SHM formula predicts.');

  return lines;
};

const drawSpring = (context: CanvasRenderingContext2D, width: number, d: ShmDerived, run: ShmRun, view: View, narrow: boolean) => {
  const now = momentAt(d, run.t);
  const T = periodOf(d);
  const t0 = run.page * PAGE_PERIODS * T;
  const t1 = t0 + PAGE_PERIODS * T;
  const decay = Math.exp(-d.gam * run.t);
  const phase = d.wd * run.t;
  const kinetic = 0.5 * d.m * now.v * now.v;
  const potential = 0.5 * d.k * now.x * now.x;
  const sc = Math.min(500, (width * 0.155) / 0.2);
  const circleRadius = 0.2 * sc;
  const midY = narrow ? 90 : 140;
  const half = 0.25 * sc;
  const ox = narrow ? 40 : Math.max(56, width * 0.075);
  const rcx = ox + (narrow ? 30 : 54) + circleRadius + 10;
  const gx = rcx + circleRadius + (narrow ? 34 : 50);
  const gw = width - gx - (narrow ? 10 : 16);
  const my = midY - now.x * sc;

  const graph = plotFrame(context, { x: gx, y: midY - half, width: gw, height: 2 * half }, { xMin: t0, xMax: t1, yMin: -0.25, yMax: 0.25 }, { y: '​x (m)', x: '​time', formatY: (v) => fixed(v, 2) });
  for (const sign of [1, -1]) {
    const yy = midY - sign * d.A * sc;
    line(context, ox - 24, yy, gx + gw, yy, GUIDE, 1, [2, 5]);
    plain(context, sign > 0 ? '+A' : '−A', gx + gw - 4, yy + (sign > 0 ? -5 : 13), palette.muted, 11, 'right');
  }
  line(context, ox - 24, midY, gx, midY, '#4a5878', 1, [4, 4]);
  plain(context, 'equilibrium', gx + 8, midY + 13, palette.muted, 9);
  path(context, run.hist.map((q): Point => [q[0], q[1]]), graph.toX, graph.toY, palette.violet, 2.4);

  const top = 8;
  line(context, ox - 30, top, ox + 30, top, '#6c7894', 4);
  const coils = 12;
  context.strokeStyle = '#9aa6bd';
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(ox, top);
  for (let i = 0; i <= coils; i++) context.lineTo(ox + (i > 0 && i < coils ? (i % 2 ? 10 : -10) : 0), top + 6 + ((my - 18 - top - 12) * i) / coils);
  context.lineTo(ox, my - 16);
  context.stroke();
  context.fillStyle = palette.violet;
  context.fillRect(ox - 17, my - 16, 34, 32);

  context.strokeStyle = '#3a4560';
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(rcx, midY, d.A * sc, 0, TAU);
  context.stroke();
  if (d.gam > 0) {
    context.strokeStyle = '#5a4a80';
    context.beginPath();
    context.arc(rcx, midY, d.A * sc * decay, 0, TAU);
    context.stroke();
  }
  const rr = d.A * sc * decay;
  const qx = rcx - rr * Math.sin(phase);
  const qy = midY - rr * Math.cos(phase);
  line(context, rcx, midY, qx, qy, palette.violet, 1.6);
  line(context, rcx, midY - circleRadius - 4, rcx, midY + circleRadius + 4, '#26324d', 1);
  plain(context, 'reference circle', rcx, midY + circleRadius + (narrow ? 16 : 20), palette.muted, 10, 'center');

  const dx = graph.toX(run.t);
  if (view.link) line(context, ox + 5, my, dx, my, LINK, 1.4, [5, 4]);
  trail(context, d, run, (x): Point => [ox, midY - x * sc], palette.yellow);
  dot(context, ox, my, palette.yellow, 5);
  directionArrow(context, ox + 28, my, 0, -Math.max(-1, Math.min(1, now.v / (d.A * d.w))) * 30, palette.yellow);
  line(context, dx, midY - half, dx, midY + half, '#33405e', 1, [3, 4]);
  dot(context, qx, qy, palette.yellow, 5);
  dot(context, gx, my, palette.yellow, 3.5);
  dot(context, dx, my, palette.violet, 5.5);
  const leftSide = dx > gx + gw - 70;
  plain(context, `x = ${fixed(now.x, 3)} m`, dx + (leftSide ? -10 : 10), my + (now.x >= 0 ? -9 : 16), palette.violet, 11, leftSide ? 'right' : 'left');
  if (!narrow) plain(context, 'The mass, the point on the circle and the graph are always at the same height.', gx + gw / 2, midY + half + 17, palette.muted, 10, 'center');

  const barsY = narrow ? 222 : 322;
  const barsHeight = narrow ? 52 : 96;
  drawBars(context, narrow ? 20 : 22, barsY, barsHeight, d, kinetic, potential);
  if (narrow) positionEnergyGraph(context, { x: 146, y: 196, w: width - 156, h: 112 }, d, now, kinetic, potential);
  else positionEnergyGraph(context, { x: 150, y: 300, w: gx - 150 - 40, h: view.velocityAcceleration ? 230 : 110 }, d, now, kinetic, potential);

  const vx = narrow ? 46 : gx;
  const vw = narrow ? width - 62 : gw;
  const vh = narrow ? 112 : 70;
  const gap = narrow ? 46 : 22;
  let vy = narrow ? 318 : 308;
  const timeWindow = { t0, t1 };
  if (view.velocityAcceleration) {
    timeGraph(context, { x: vx, y: vy, w: vw, h: vh }, timeWindow, d.A * d.w * 1.1, 'v (m s⁻¹)', palette.yellow, 2, run, now.v, false);
    vy += vh + gap;
    timeGraph(context, { x: vx, y: vy, w: vw, h: vh }, timeWindow, d.A * d.w * d.w * 1.1, 'a (m s⁻²)', palette.red, 3, run, now.a, false);
    vy += vh + gap;
  }
  energyGraph(context, { x: vx, y: vy, w: vw, h: vh }, timeWindow, d, run, kinetic, potential);
};

const drawBars = (context: CanvasRenderingContext2D, x: number, y: number, height: number, d: ShmDerived, kinetic: number, potential: number) => {
  const total = 0.5 * d.k * d.A * d.A;
  bar(context, x, y, 26, height, kinetic / total, palette.cyan, 'E_k');
  bar(context, x + 40, y, 26, height, potential / total, palette.green, 'E_p');
  bar(context, x + 80, y, 26, height, (kinetic + potential) / total, palette.muted, 'total');
};

const drawPendulum = (context: CanvasRenderingContext2D, width: number, height: number, d: ShmDerived, run: ShmRun, view: View, narrow: boolean) => {
  const now = momentAt(d, run.t);
  const T = periodOf(d);
  const t0 = run.page * PAGE_PERIODS * T;
  const t1 = t0 + PAGE_PERIODS * T;
  const decay = Math.exp(-d.gam * run.t);
  const phase = d.wd * run.t;
  const kinetic = 0.5 * d.m * now.v * now.v;
  const potential = 0.5 * d.k * now.x * now.x;
  const colW = narrow ? 190 : width * 0.38;
  const px = colW / 2 + (narrow ? 4 : 10);
  const pv = 26;
  const R = PENDULUM_SCALE * d.A;
  const swing = (x: number): Point => {
    const sideways = (x / d.A) * R;
    const angle = Math.asin(Math.max(-1, Math.min(1, sideways / PENDULUM_ARM)));

    return [px + sideways, pv + Math.cos(angle) * PENDULUM_ARM];
  };
  const [bx, by] = swing(now.x);
  const floorY = pv + PENDULUM_ARM + 28;
  const circleY = floorY + 24 + 80;
  const paperTop = circleY + 80 + 26;
  const paperHeight = (narrow ? height - 150 : height) - paperTop - 18;
  panel(context, px - 84, paperTop, 168, paperHeight);
  const toPaperY = (t: number) => paperTop + ((t - t0) / (t1 - t0)) * paperHeight;
  const toPaperX = (x: number) => px + (x / d.A) * R;
  for (const sign of [1, -1]) {
    line(context, px + sign * R, floorY - 6, px + sign * R, paperTop + paperHeight, GUIDE, 1, [2, 5]);
    plain(context, sign > 0 ? '+A' : '−A', px + sign * R + (sign > 0 ? 4 : -4), paperTop + paperHeight - 4, palette.muted, 11, sign > 0 ? 'left' : 'right');
  }
  line(context, px, pv, px, paperTop + paperHeight, '#4a5878', 1, [4, 4]);
  if (run.hist.length > 1) {
    context.strokeStyle = palette.violet;
    context.lineWidth = 2.4;
    context.beginPath();
    run.hist.forEach((q, i) => (i ? context.lineTo(toPaperX(q[1]), toPaperY(q[0])) : context.moveTo(toPaperX(q[1]), toPaperY(q[0]))));
    context.stroke();
  }
  plain(context, 'time ↓', px + 88, paperTop + 14, palette.muted, 10);
  plain(context, 'x', px + 88, paperTop + paperHeight - 4, palette.muted, 10);

  line(context, px - 40, pv, px + 40, pv, '#6c7894', 4);
  line(context, px, pv, bx, by, '#9aa6bd', 2);
  line(context, px - colW / 2 + 14, floorY, px + colW / 2 - 14, floorY, '#6c7894', 3);
  plain(context, 'floor', px + colW / 2 - 16, floorY - 5, palette.muted, 9, 'right');
  context.fillStyle = 'rgba(0,0,0,.75)';
  context.beginPath();
  context.ellipse(bx, floorY + 1, 13, 4, 0, 0, TAU);
  context.fill();
  context.strokeStyle = palette.yellow;
  context.lineWidth = 1;
  context.stroke();
  plain(context, 'shadow', px - colW / 2 + 16, floorY - 5, palette.yellow, 9);

  context.strokeStyle = '#3a4560';
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(px, circleY, R, 0, TAU);
  context.stroke();
  if (d.gam > 0) {
    context.strokeStyle = '#5a4a80';
    context.beginPath();
    context.arc(px, circleY, R * decay, 0, TAU);
    context.stroke();
  }
  const qx = px + R * decay * Math.cos(phase);
  const qy = circleY + R * decay * Math.sin(phase);
  line(context, px, circleY, qx, qy, palette.violet, 1.6);
  line(context, px - 84, circleY, px + 84, circleY, '#26324d', 1);
  plain(context, 'reference circle', px - colW / 2 + 16, floorY + 18, palette.muted, 9);

  const dy = toPaperY(run.t);
  if (view.link) line(context, bx, by + 5, bx, dy, LINK, 1.4, [5, 4]);
  context.fillStyle = palette.violet;
  context.beginPath();
  context.arc(bx, by, 13, 0, TAU);
  context.fill();
  trail(context, d, run, swing, palette.yellow);
  dot(context, bx, by, palette.yellow, 5);
  directionArrow(context, bx, by + 24, Math.max(-1, Math.min(1, now.v / (d.A * d.w))) * 30, 0, palette.yellow);
  plain(context, `${fixed(((now.x / d.l) * 180) / Math.PI, 1)}°`, px + 8, pv + 30, palette.muted, 10);
  dot(context, qx, qy, palette.yellow, 5);
  dot(context, bx, dy, palette.violet, 5.5);
  plain(context, `x = ${fixed(now.x, 3)} m`, px + 88, dy + 4, palette.violet, 11);
  if (!narrow) plain(context, 'Sideways swing drawn larger than life', px, height - 4, palette.muted, 9, 'center');

  const timeWindow = { t0, t1 };
  const rx = narrow ? colW + 8 : colW + 20;
  const va = view.velocityAcceleration;
  if (narrow) {
    const gx = rx + 34;
    const gw = width - gx - 8;
    const gh = va ? 92 : 150;
    let y = 20;
    timeGraph(context, { x: gx, y, w: gw, h: gh }, timeWindow, d.A * 1.1, 'x (m)', palette.violet, 1, run, now.x, false);
    y += gh + 26;
    if (va) {
      timeGraph(context, { x: gx, y, w: gw, h: gh }, timeWindow, d.A * d.w * 1.1, 'v (m s⁻¹)', palette.yellow, 2, run, now.v, false);
      y += gh + 26;
      timeGraph(context, { x: gx, y, w: gw, h: gh }, timeWindow, d.A * d.w * d.w * 1.1, 'a (m s⁻²)', palette.red, 3, run, now.a, false);
      y += gh + 26;
    }
    energyGraph(context, { x: gx, y, w: gw, h: gh }, timeWindow, d, run, kinetic, potential);
    drawBars(context, 20, height - 96, 52, d, kinetic, potential);
    positionEnergyGraph(context, { x: 146, y: height - 136, w: width - 156, h: 124 }, d, now, kinetic, potential);

    return;
  }

  line(context, colW + 6, 16, colW + 6, height - 16, '#26324d', 1);
  drawBars(context, rx + 6, 54, 110, d, kinetic, potential);
  plain(context, 'Energy', rx + 59, 30, palette.ink, 12, 'center');
  positionEnergyGraph(context, { x: rx - 2, y: 230, w: 160, h: 230 }, d, now, kinetic, potential);
  const gx = rx + 170;
  const gw = width - gx - 16;
  const gh = va ? (height - 40 - 66 - 14) / 4 : 200;
  let y = 20;
  timeGraph(context, { x: gx, y, w: gw, h: gh }, timeWindow, d.A * 1.1, 'x (m)', palette.violet, 1, run, now.x, false);
  y += gh + 22;
  if (va) {
    timeGraph(context, { x: gx, y, w: gw, h: gh }, timeWindow, d.A * d.w * 1.1, 'v (m s⁻¹)', palette.yellow, 2, run, now.v, false);
    y += gh + 22;
    timeGraph(context, { x: gx, y, w: gw, h: gh }, timeWindow, d.A * d.w * d.w * 1.1, 'a (m s⁻²)', palette.red, 3, run, now.a, false);
    y += gh + 22;
  }
  energyGraph(context, { x: gx, y, w: gw, h: gh }, timeWindow, d, run, kinetic, potential);
  plain(context, 'The x graph is the trace on the paper, turned so that time runs across.', rx + 6, height - 10, palette.muted, 9);
};

const draw = ({ context, width, height }: CanvasFrame, p: ShmParams, run: ShmRun, view: View) => {
  clear(context, width, height);
  const narrow = isNarrow(width);
  const d = derive(p);
  if (p.mode === 'pend') drawPendulum(context, width, height, d, run, view, narrow);
  else drawSpring(context, width, d, run, view, narrow);
};

export const ShmSim = ({ shared, onShared }: { shared: SharedValues; onShared: (values: SharedValues) => void }) => {
  const [own, setOwn] = useState(DEFAULTS);
  const p: ShmParams = { ...own, ...shared };
  const setP = (next: ShmParams) => {
    setOwn(next);
    onShared({ m: next.m, k: next.k, A: next.A });
  };
  const [view, setView] = useState<View>({ link: true, velocityAcceleration: true });
  const [playing, setPlaying] = useState(true);
  const [slow, setSlow] = useState(false);
  const run = useRef(newRun());
  const [, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);

  const change = (next: ShmParams) => {
    setP(next);
    run.current = Object.assign(newRun(), { playing, slow });
  };
  const d = derive(p);
  const pendulum = p.mode === 'pend';
  const heights = pendulum ? { wide: 580, narrow: 780 } : view.velocityAcceleration ? { wide: 584, narrow: 790 } : { wide: 420, narrow: 470 };

  return (
    <div>
      <SimulationCanvas
        label="Mass on a spring or pendulum beside its reference circle, with displacement, velocity and acceleration graphs and energy bars"
        height={heights}
        onAdvance={(seconds) => advance(run.current, derive(p), seconds)}
        onReadout={refresh}
        onDraw={(frame) => draw(frame, p, run.current, view)}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SelectControl label="Oscillator" value={p.mode} options={MODE_OPTIONS} onChange={(mode) => change({ ...p, mode: mode as ShmMode })} />
        {!pendulum && <SliderControl label="Spring constant, k" value={p.k} text={`${p.k} N m⁻¹`} min={5} max={60} step={1} onChange={(k) => change({ ...p, k })} />}
        <SliderControl label="Mass, m" value={p.m} text={`${fixed(p.m, 2)} kg`} min={0.1} max={2} step={0.05} onChange={(m) => change({ ...p, m })} />
        {pendulum && <SliderControl label="Length, l" value={p.l} text={`${fixed(p.l, 2)} m`} min={0.2} max={2} step={0.05} onChange={(l) => change({ ...p, l })} />}
        <SliderControl label="Amplitude, A" value={p.A} text={`${fixed(p.A, 2)} m`} min={0.02} max={0.2} step={0.01} onChange={(A) => change({ ...p, A })} />
        <SliderControl label="Damping" value={p.b} text={dampingWord(p.b)} min={0} max={1} step={0.05} onChange={(b) => change({ ...p, b })} />
        <ButtonRow>
          <ActionButton
            label={playing ? 'Pause' : 'Play'}
            onClick={() => {
              run.current.playing = !playing;
              setPlaying(!playing);
            }}
          />
          <ActionButton label="Release again" onClick={() => change(p)} />
          <ActionButton
            label={`Slow motion: ${slow ? 'on' : 'off'}`}
            onClick={() => {
              run.current.slow = !slow;
              setSlow(!slow);
            }}
          />
        </ButtonRow>
        <ToggleBox label="Show the projection line" checked={view.link} onChange={(link) => setView({ ...view, link })} />
        <ToggleBox label="Show velocity and acceleration graphs" checked={view.velocityAcceleration} onChange={(velocityAcceleration) => setView({ ...view, velocityAcceleration })} />
        <MechReadout lines={readoutLines(d, run.current)} />
      </ControlBar>
    </div>
  );
};
