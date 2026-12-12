import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, SliderControl } from '../../../simulation/controls';
import { clear, line, path, plotFrame, type Point } from '../../../simulation/drawing';
import { fixed, nice } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { ActionButton, ButtonRow, MechReadout } from './MechControls';
import { isNarrow, plain, TAU } from './mechCommon';
import { advance, dampingWord, DRIVE_AMPLITUDE, HEAVIEST, HISTORY_SECONDS, LIGHTEST, MAX_FREQUENCY, MIN_FREQUENCY, newRun, rateOf, resonanceWorking, steadyAmplitude, type ResonanceParams, type ResonanceRun } from './resonance';

const LEGEND = [
  { color: palette.violet, label: 'Displacement of the mass' },
  { color: palette.cyan, label: 'Resonance curve (this damping)' },
  { color: palette.yellow, label: 'Current driver frequency' },
  { color: palette.green, label: 'Natural frequency' },
];
const DEFAULTS: ResonanceParams = { f0: 1.2, f: 0.5, damping: 0.3 };
const NEAR_RESONANCE = 0.06;
const GUIDE = '#6c5a3a';
const PICK_MARGIN = 8;
const PICK_BELOW = 22;

type Geometry = { x: number; y: number; w: number; h: number };

const readoutLines = (p: ResonanceParams, run: ResonanceRun) => {
  const rate = rateOf(p.damping);
  const steady = steadyAmplitude(p.f, p.f0, rate);
  const ratio = p.f / p.f0;
  const behaviour =
    Math.abs(ratio - 1) < NEAR_RESONANCE
      ? '**Resonance:** the driver frequency matches the natural frequency. Each push arrives in step with the motion, so energy is added every cycle. The amplitude grows until damping removes energy as fast as the driver supplies it.'
      : ratio < 1
        ? 'Below $f_0$: the mass follows the driver, almost in step with it, and moves only a little further than the driver does.'
        : 'Above $f_0$: the mass cannot keep up. It moves the opposite way to the driver, with a small amplitude.';

  return [
    `Natural frequency $f_0$ = ${fixed(p.f0, 2)} Hz; driver frequency $f$ = ${fixed(p.f, 2)} Hz, so $f/f_0$ = **${fixed(ratio, 2)}**.`,
    `Steady amplitude of the mass: **${fixed(steady * 100, 1)} cm**, which is **${fixed(steady / DRIVE_AMPLITUDE, 1)} ×** the driver's 1.0 cm (currently ${fixed(run.amp * 100, 1)} cm).`,
    behaviour,
    "The mass always oscillates at the driver's frequency. Resonance changes the amplitude, not the frequency.",
  ];
};

const draw = ({ context, width, height }: CanvasFrame, p: ResonanceParams, run: ResonanceRun, geometry: { current: Geometry | undefined }) => {
  clear(context, width, height);
  const narrow = isNarrow(width);
  const rate = rateOf(p.damping);
  const w = TAU * p.f;
  const yMax = nice(steadyAmplitude(p.f0, p.f0, LIGHTEST) * 1.05);
  const steady = steadyAmplitude(p.f, p.f0, rate);

  const lw = narrow ? width : width * 0.27;
  const lh = narrow ? 240 : height;
  const cx = lw * 0.46;
  const py = 62;
  const scale = ((lh - py - 70) * 0.36) / yMax;
  const support = DRIVE_AMPLITUDE * Math.cos(w * run.t);
  const dy = py + support * scale * 2.2;
  const eq = py + (lh - py) * 0.52;
  const my = eq + run.x * scale;
  const motorX = cx + 52;
  const motorY = py - 30;
  const angle = w * run.t;
  context.strokeStyle = '#8a96b0';
  context.lineWidth = 2;
  context.beginPath();
  context.arc(motorX, motorY, 13, 0, TAU);
  context.stroke();
  const kx = motorX + Math.sin(angle) * 8;
  const ky = motorY + Math.cos(angle) * 8;
  line(context, kx, ky, cx + 30, dy, '#8a96b0', 2);
  context.fillStyle = palette.yellow;
  context.beginPath();
  context.arc(kx, ky, 3.5, 0, TAU);
  context.fill();
  plain(context, 'motor (driver)', motorX - 18, motorY - 18, palette.muted, 10, 'right');
  line(context, cx - 34, dy, cx + 34, dy, palette.orange, 5);
  plain(context, 'support', cx - 40, dy + 4, palette.orange, 10, 'right');
  const coils = 13;
  context.strokeStyle = '#9aa6bd';
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(cx, dy);
  for (let i = 0; i < coils; i++) context.lineTo(cx + (i % 2 ? 10 : -10), dy + 6 + ((my - 14 - dy - 12) * (i + 0.5)) / coils);
  context.lineTo(cx, my - 14);
  context.stroke();
  line(context, cx - 52, eq, cx + 52, eq, '#4a5878', 1, [4, 4]);
  for (const sign of [1, -1]) line(context, cx - 40, eq + sign * steady * scale, cx + 40, eq + sign * steady * scale, GUIDE, 1.2, [6, 5]);
  context.fillStyle = palette.violet;
  context.fillRect(cx - 17, my - 14, 34, 28);
  plain(context, 'dashed: steady amplitude', cx, lh - 12, palette.muted, 10, 'center');

  const gx = narrow ? 46 : lw + 52;
  const gw = narrow ? width - 66 : width - lw - 72;
  const g1y = narrow ? lh + 16 : 26;
  const g1h = narrow ? (height - lh - 104) / 2 : (height - 116) / 2;
  const g2y = g1y + g1h + 46;
  if (!narrow) line(context, lw, 16, lw, height - 16, '#26324d', 1);
  const t1 = Math.max(HISTORY_SECONDS, run.t);
  const t0 = t1 - HISTORY_SECONDS;
  const upper = plotFrame(context, { x: gx, y: g1y, width: gw, height: g1h }, { xMin: t0, xMax: t1, yMin: -yMax, yMax }, { y: '​displacement of the mass (cm)', x: '​time (s)', formatY: (v) => fixed(v * 100, 0) });
  for (const sign of [1, -1]) line(context, gx, upper.toY(sign * DRIVE_AMPLITUDE), gx + gw, upper.toY(sign * DRIVE_AMPLITUDE), GUIDE, 1, [2, 5]);
  plain(context, 'driver ±1 cm', gx + gw - 4, upper.toY(DRIVE_AMPLITUDE) - 4, palette.orange, 9, 'right');
  path(context, run.hist as Point[], upper.toX, upper.toY, palette.violet, 2.2);

  const lower = plotFrame(context, { x: gx, y: g2y, width: gw, height: g1h }, { xMin: 0, xMax: MAX_FREQUENCY, yMin: 0, yMax }, { y: '​amplitude (cm)', formatY: (v) => fixed(v * 100, 0) });
  geometry.current = { x: gx, y: g2y, w: gw, h: g1h };
  for (let f = 0; f <= MAX_FREQUENCY; f += 0.5) plain(context, `${f}`, lower.toX(f), g2y + g1h + 13, palette.muted, 10, 'center');
  plain(context, 'driver frequency (Hz) · click or drag here to choose', gx + gw, g2y + g1h + 27, palette.muted, 10, 'right');
  const curve = (r: number) => {
    const points: Point[] = [];
    for (let f = 0.04; f <= MAX_FREQUENCY; f += 0.015) points.push([f, Math.min(yMax, steadyAmplitude(f, p.f0, r))]);

    return points;
  };
  for (const r of [LIGHTEST, HEAVIEST]) {
    context.setLineDash([5, 5]);
    path(context, curve(r), lower.toX, lower.toY, '#46557a', 1.3);
    context.setLineDash([]);
  }
  plain(context, 'dashed: very light and heavy damping', gx + 8, g2y + 26, palette.muted, 9);
  path(context, curve(rate), lower.toX, lower.toY, palette.cyan, 2.6);
  line(context, lower.toX(p.f0), g2y - 4, lower.toX(p.f0), g2y + g1h, palette.green, 1.3, [4, 4]);
  plain(context, 'f₀', lower.toX(p.f0), g2y - 8, palette.green, 11, 'center');
  const dotY = lower.toY(Math.min(yMax, steady));
  line(context, lower.toX(p.f), g2y + g1h, lower.toX(p.f), dotY, palette.yellow, 1.2, [3, 4]);
  context.fillStyle = palette.yellow;
  context.beginPath();
  context.arc(lower.toX(p.f), dotY, 6.5, 0, TAU);
  context.fill();
  context.strokeStyle = '#0b1020';
  context.lineWidth = 2;
  context.stroke();
};

export const ResonanceSim = () => {
  const [p, setP] = useState(DEFAULTS);
  const [running, setRunning] = useState(true);
  const run = useRef(newRun());
  const geometry = useRef<Geometry>(undefined);
  const dragging = useRef(false);
  const [, setTick] = useState(0);

  const restart = (next: ResonanceParams) => {
    setP(next);
    run.current = newRun();
  };
  const pick = (event: PointerEvent<HTMLCanvasElement>) => {
    const g = geometry.current;
    if (!g) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (!dragging.current && (x < g.x - PICK_MARGIN || x > g.x + g.w + PICK_MARGIN || y < g.y - PICK_MARGIN || y > g.y + g.h + PICK_BELOW)) return;

    dragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    setP((old) => ({ ...old, f: Math.round(Math.max(MIN_FREQUENCY, Math.min(MAX_FREQUENCY, ((x - g.x) / g.w) * MAX_FREQUENCY)) * 100) / 100 }));
  };

  return (
    <div>
      <SimulationCanvas
        label="A mass on a spring driven from the top, with a displacement against time graph and an amplitude against driver frequency graph"
        height={{ wide: 440, narrow: 660 }}
        isPaused={!running}
        onAdvance={(seconds) => advance(run.current, p, seconds)}
        onReadout={() => setTick((n) => n + 1)}
        onDraw={(frame) => draw(frame, p, run.current, geometry)}
        onPointerDown={pick}
        onPointerMove={(event) => dragging.current && pick(event)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SliderControl label="Driver frequency, f" value={p.f} text={`${fixed(p.f, 2)} Hz`} min={MIN_FREQUENCY} max={MAX_FREQUENCY} step={0.01} onChange={(f) => setP({ ...p, f })} />
        <SliderControl label="Natural frequency, f₀" value={p.f0} text={`${fixed(p.f0, 2)} Hz`} min={0.6} max={2} step={0.05} onChange={(f0) => restart({ ...p, f0 })} />
        <SliderControl label="Damping" value={p.damping} text={dampingWord(p.damping)} min={0} max={1} step={0.01} onChange={(damping) => restart({ ...p, damping })} />
        <ButtonRow>
          <ActionButton label="Match the natural frequency" onClick={() => setP({ ...p, f: p.f0 })} />
          <ActionButton label={running ? 'Pause' : 'Play'} onClick={() => setRunning(!running)} />
          <ActionButton label="Start from rest" onClick={() => (run.current = newRun())} />
        </ButtonRow>
        <MechReadout lines={readoutLines(p, run.current)} />
        <WorkingSteps steps={resonanceWorking(p)} />
      </ControlBar>
    </div>
  );
};
