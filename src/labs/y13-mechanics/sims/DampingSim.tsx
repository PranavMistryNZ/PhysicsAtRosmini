import { useRef, useState } from 'react';
import { ControlBar, SelectControl, SliderControl } from '../../../simulation/controls';
import { clear, line, path, plotFrame, type Point } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { ActionButton, ButtonRow, MechReadout, ToggleBox } from './MechControls';
import { isNarrow, plain, TAU } from './mechCommon';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { advance, dampingWorking, displacementAt, KINDS, markedPeriod, NAMES, naturalOmega, newRun, PERIODS_SHOWN, RATIOS, type DampingKind, type DampingRun } from './damping';

const LEGEND = [
  { color: palette.violet, label: 'Light damping' },
  { color: palette.cyan, label: 'Heavy damping' },
  { color: palette.green, label: 'Critical damping' },
  { color: palette.red, label: 'Over-damping' },
  { color: palette.orange, label: 'Envelope' },
];
const COLORS: Record<DampingKind, string> = { none: palette.violet, light: palette.violet, heavy: palette.cyan, critical: palette.green, over: palette.red };
const LIQUID: Record<DampingKind, string> = { none: 'rgba(0,0,0,0)', light: 'rgba(120,217,247,.10)', heavy: 'rgba(120,217,247,.28)', critical: 'rgba(95,211,154,.38)', over: 'rgba(255,138,122,.42)' };
const DAMPER: Record<DampingKind, string> = { none: 'no damper', light: 'damper: air', heavy: 'damper: water', critical: 'damper: oil', over: 'damper: thick oil' };
const KIND_OPTIONS: { value: DampingKind; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'light', label: 'Light' },
  { value: 'heavy', label: 'Heavy' },
  { value: 'critical', label: 'Critical' },
  { value: 'over', label: 'Over-damped' },
];
const GRAPH_RANGE = 0.115;

type Params = { readonly kind: DampingKind; readonly T: number; readonly A: number };
type View = { readonly envelope: boolean; readonly marks: boolean; readonly compare: boolean };

const readoutLines = (p: Params, run: DampingRun) => {
  const z = RATIOS[p.kind];
  const w0 = naturalOmega(p.T);
  const g = z * w0;
  const Td = markedPeriod(z, p.T);
  const x = displacementAt(z, w0, p.A, run.t);
  const lines = [`**${NAMES[p.kind]}.**`];
  if (z === 0) lines.push(`No energy is lost, so the amplitude stays at ${fixed(p.A * 100, 0)} cm for ever and the period is $T$ = ${fixed(p.T, 2)} s. Real oscillators always have some damping.`);
  else if (z < 1) {
    lines.push(
      'The system still oscillates, but each swing is smaller than the last.',
      `Each peak is **${fixed(Math.exp(-g * Td) * 100, 0)}%** of the one before: the amplitude falls by the same fraction every period, which makes the envelope an exponential decay curve.`,
      `The amplitude halves about every ${fixed(Math.log(2) / (g * Td), 1)} periods. The period stays almost the same: ${fixed(Td, 2)} s compared with ${fixed(p.T, 2)} s undamped.`,
    );
  } else if (z === 1) lines.push(`The damping is just enough to stop the system oscillating. It returns to equilibrium in the **shortest possible time**, about one period (${fixed(p.T, 2)} s), **without crossing** the equilibrium position.`);
  else lines.push('The damping is so strong that the system creeps back to equilibrium. There is no oscillation and it never crosses equilibrium, but it takes **longer** than critical damping.');
  lines.push(`Now: $t$ = ${fixed(run.t, 2)} s (${fixed(run.t / p.T, 2)} periods), $x$ = ${fixed(x * 100, 2)} cm.`);

  return lines;
};

const draw = ({ context, width, height }: CanvasFrame, p: Params, run: DampingRun, view: View) => {
  clear(context, width, height);
  const narrow = isNarrow(width);
  const z = RATIOS[p.kind];
  const w0 = naturalOmega(p.T);
  const g = z * w0;
  const midY = narrow ? 150 : height / 2 - 8;
  const half = narrow ? 120 : Math.min(170, height / 2 - 40);
  const scale = half / GRAPH_RANGE;
  const ox = narrow ? 40 : Math.max(70, width * 0.085);
  const gx = ox + (narrow ? 52 : 110);
  const gw = width - gx - (narrow ? 10 : 20);
  const tMax = PERIODS_SHOWN * p.T;
  const x = displacementAt(z, w0, p.A, run.t);
  const my = midY - x * scale;
  const graph = plotFrame(context, { x: gx, y: midY - half, width: gw, height: 2 * half }, { xMin: 0, xMax: tMax, yMin: -GRAPH_RANGE, yMax: GRAPH_RANGE }, { y: '​x (m)', x: '​time', formatY: (v) => fixed(v, 2) });
  for (const sign of [1, -1]) {
    const yy = midY - sign * p.A * scale;
    line(context, ox - 26, yy, gx + gw, yy, '#3a4868', 1, [2, 5]);
    plain(context, sign > 0 ? '+A' : '−A', gx - 6, yy, palette.muted, 11, 'right', 'middle');
  }
  const Td = markedPeriod(z, p.T);
  if (view.marks)
    for (let k = 1; k * Td <= tMax + 1e-9; k++) {
      const xx = graph.toX(k * Td);
      line(context, xx, midY - 6, xx, midY + 6, '#c8d0e0', 1.6);
      plain(context, `${k === 1 ? '' : k}T`, xx, midY + 19, '#c8d0e0', 11, 'center');
    }
  const curveOf = (kind: DampingKind, until: number) => {
    const points: Point[] = [];
    for (let t = 0; t <= until; t += tMax / 400) points.push([t, displacementAt(RATIOS[kind], w0, p.A, t)]);

    return points;
  };
  if (view.compare)
    for (const kind of KINDS) {
      if (kind === p.kind) continue;

      context.globalAlpha = 0.5;
      path(context, curveOf(kind, tMax), graph.toX, graph.toY, COLORS[kind], 1.3);
      context.globalAlpha = 1;
    }
  if (view.envelope && z > 0 && z < 1)
    for (const sign of [1, -1]) {
      const points: Point[] = [];
      for (let t = 0; t <= tMax; t += tMax / 200) points.push([t, sign * p.A * Math.exp(-g * t)]);
      context.setLineDash([7, 5]);
      path(context, points, graph.toX, graph.toY, palette.orange, 1.8);
      context.setLineDash([]);
    }
  path(context, [...curveOf(p.kind, run.t), [run.t, x]], graph.toX, graph.toY, COLORS[p.kind], 2.6);
  const dx = graph.toX(run.t);
  line(context, ox + 17, my, dx, my, 'rgba(255,215,106,.7)', 1.3, [5, 4]);
  context.fillStyle = palette.yellow;
  context.beginPath();
  context.arc(dx, my, 5.5, 0, TAU);
  context.fill();
  context.strokeStyle = '#0b1020';
  context.lineWidth = 1.5;
  context.stroke();

  const top = midY - half - (narrow ? 14 : 4);
  line(context, ox - 30, top, ox + 30, top, '#6c7894', 4);
  const coils = 12;
  context.strokeStyle = '#9aa6bd';
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(ox, top);
  for (let i = 0; i <= coils; i++) context.lineTo(ox + (i > 0 && i < coils ? (i % 2 ? 10 : -10) : 0), top + 6 + ((my - 16 - top - 12) * i) / coils);
  context.lineTo(ox, my - 16);
  context.stroke();
  const tankTop = midY + p.A * scale + 34;
  const tankHeight = Math.max(40, Math.min(70, height - tankTop - 26));
  context.fillStyle = LIQUID[p.kind];
  context.fillRect(ox - 30, tankTop + 8, 60, tankHeight - 8);
  context.strokeStyle = '#6c7894';
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(ox - 30, tankTop);
  context.lineTo(ox - 30, tankTop + tankHeight);
  context.lineTo(ox + 30, tankTop + tankHeight);
  context.lineTo(ox + 30, tankTop);
  context.stroke();
  const paddleY = Math.min(tankTop + tankHeight - 8, Math.max(tankTop + 12, tankTop + tankHeight / 2 - x * scale * 0.25));
  line(context, ox, my + 16, ox, paddleY, '#9aa6bd', 2);
  line(context, ox - 16, paddleY, ox + 16, paddleY, '#c8d0e0', 4);
  plain(context, DAMPER[p.kind], ox, tankTop + tankHeight + 15, palette.muted, 10, 'center');
  context.fillStyle = palette.violet;
  context.fillRect(ox - 17, my - 16, 34, 32);
  if (view.compare) {
    let lx = gx + 10;
    for (const kind of KINDS) {
      context.fillStyle = COLORS[kind];
      context.fillRect(lx, midY - half + 22, 14, 3);
      plain(context, NAMES[kind].replace(' damping', '').replace('-damping', '').toLowerCase(), lx + 18, midY - half + 26, kind === p.kind ? palette.ink : palette.muted, 10);
      lx += narrow ? 62 : 92;
    }
  }
};

export const DampingSim = () => {
  const [p, setP] = useState<Params>({ kind: 'light', T: 1, A: 0.1 });
  const [view, setView] = useState<View>({ envelope: true, marks: true, compare: false });
  const [running, setRunning] = useState(true);
  const run = useRef(newRun());
  const [, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);
  const change = (next: Params) => {
    setP(next);
    run.current = newRun();
    setRunning(true);
  };

  return (
    <div>
      <SimulationCanvas
        label="A mass on a spring with a damper, beside its displacement against time graph showing the decay envelope and period marks"
        height={{ wide: 400, narrow: 520 }}
        isPaused={!running}
        onAdvance={(seconds) => advance(run.current, p.T, seconds)}
        onReadout={refresh}
        onDraw={(frame) => draw(frame, p, run.current, view)}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SelectControl label="Damping" value={p.kind} options={KIND_OPTIONS} onChange={(kind) => change({ ...p, kind: kind as DampingKind })} />
        <SliderControl label="Natural period, T" value={p.T} text={`${fixed(p.T, 2)} s`} min={0.5} max={2} step={0.05} onChange={(T) => change({ ...p, T })} />
        <SliderControl label="Starting amplitude, A" value={p.A * 100} text={`${fixed(p.A * 100, 0)} cm`} min={4} max={10} step={1} onChange={(cm) => change({ ...p, A: cm / 100 })} />
        <ButtonRow>
          <ActionButton label="Release again" onClick={() => change(p)} />
          <ActionButton
            label={running && run.current.running ? 'Pause' : 'Play'}
            onClick={() => {
              run.current.running = !run.current.running;
              setRunning(run.current.running);
            }}
          />
        </ButtonRow>
        <ToggleBox label="Show the envelope" checked={view.envelope} onChange={(envelope) => setView({ ...view, envelope })} />
        <ToggleBox label="Show period marks" checked={view.marks} onChange={(marks) => setView({ ...view, marks })} />
        <ToggleBox label="Compare all damping levels" checked={view.compare} onChange={(compare) => setView({ ...view, compare })} />
        <MechReadout lines={readoutLines(p, run.current)} />
        <WorkingSteps steps={dampingWorking(p.kind, p.T, p.A, run.current.t)} />
      </ControlBar>
    </div>
  );
};
