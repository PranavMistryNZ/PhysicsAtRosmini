import { useRef, useState } from 'react';
import { ControlBar, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line, plotFrame, path, type Point } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { advance, minimumBottomSpeed, newRun, speedSquared, supportForce, type LoopParams, type LoopRun } from './loop';
import { ActionButton, ButtonRow, MechReadout } from './MechControls';
import { circle, G0, isNarrow, plain, TAU } from './mechCommon';

const DEFAULTS: LoopParams = { vb: 22, r: 9, m: 500 };
const NET_COLOUR = '#8fd694';
const LEGEND = [
  { color: palette.red, label: 'Weight, mg' },
  { color: palette.cyan, label: 'Support force, N' },
  { color: NET_COLOUR, label: 'Net force' },
  { color: palette.yellow, label: 'Velocity' },
];
const GRAPH_POINTS = 180;
const FLOOR_G = -3;

const readoutLines = (run: LoopRun, p: LoopParams) => {
  const { phi } = run;
  const degrees = fixed(((phi * 180) / Math.PI) % 360, 0);
  const lines: string[] = [];
  if (run.free) lines.push('The support force would have to be negative to keep the car in the circle, so the car leaves the track and becomes a projectile.');
  else {
    const N = supportForce(p, phi);
    const v = Math.sqrt(Math.max(speedSquared(p, phi), 0));
    lines.push(
      `Position: ${degrees}° from the bottom, height ${fixed(p.r * (1 - Math.cos(phi)), 1)} m.`,
      `Speed $v$ = ${fixed(v, 1)} m s⁻¹; $mv^{2}/r$ = ${fixed((p.m * v * v) / p.r, 0)} N.`,
      `Support force $N$ = ${fixed(Math.max(N, 0), 0)} N = **${fixed(N / (p.m * G0), 2)} g** (weight = ${fixed(p.m * G0, 0)} N).`,
    );
  }
  lines.push(`Minimum speed at the bottom to loop: $\\sqrt{5gr}$ = ${fixed(minimumBottomSpeed(p.r), 1)} m s⁻¹ (gives $\\sqrt{gr}$ = ${fixed(Math.sqrt(G0 * p.r), 1)} m s⁻¹ at the top).`);

  return lines;
};

const drawCar = (context: CanvasRenderingContext2D, x: number, y: number, tilt: number) => {
  context.save();
  context.translate(x, y);
  context.rotate(tilt);
  context.fillStyle = '#d9534f';
  context.fillRect(-14, -16, 28, 14);
  context.fillStyle = '#111';
  context.beginPath();
  context.arc(-8, 0, 4, 0, TAU);
  context.arc(8, 0, 4, 0, TAU);
  context.fill();
  context.restore();
};

const draw = ({ context, width, height }: CanvasFrame, run: LoopRun, p: LoopParams) => {
  clear(context, width, height);
  const narrow = isNarrow(width);
  const lw = narrow ? width : width * 0.55;
  const cy = narrow ? 170 : height / 2 + 10;
  const cx = lw / 2;
  const radius = Math.min(lw * 0.36, narrow ? 150 : height * 0.38);
  const s = radius / p.r;
  context.strokeStyle = '#5a6886';
  context.lineWidth = 6;
  context.beginPath();
  context.arc(cx, cy, radius, 0, TAU);
  context.stroke();
  line(context, cx - radius * 1.6, cy + radius + 4, cx + radius * 1.6, cy + radius + 4, '#2a3550', 2);
  circle(context, cx, cy, 3, palette.muted);

  const { phi, free } = run;
  const px = free ? cx + free.x * s : cx + radius * Math.sin(phi);
  const py = free ? cy - free.y * s : cy + radius * Math.cos(phi);
  drawCar(context, px, py, free ? 0 : -phi);
  const forceScale = 34 / (p.m * G0);
  arrow(context, px, py, px, py + p.m * G0 * forceScale, palette.red, 2.6);
  if (!free) {
    const N = supportForce(p, phi);
    const ix = -Math.sin(phi);
    const iy = -Math.cos(phi);
    if (N > 0) arrow(context, px, py, px + ix * N * forceScale, py + iy * N * forceScale, palette.cyan, 2.6);
    const nx = Math.max(N, 0) * ix;
    const ny = Math.max(N, 0) * iy + p.m * G0;
    arrow(context, px, py, px + nx * forceScale, py + ny * forceScale, NET_COLOUR, 3.4);
    const v = Math.sqrt(Math.max(speedSquared(p, phi), 0));
    arrow(context, px, py, px + Math.cos(phi) * v * 2.4 * run.dir, py - Math.sin(phi) * v * 2.4 * run.dir, palette.yellow, 2);
  }
  plain(context, 'top', cx, cy - radius - 12, palette.muted, 11, 'center');
  plain(context, 'bottom', cx, cy + radius + 20, palette.muted, 11, 'center');
  if (free) plain(context, 'The car has left the track!', cx, cy, palette.red, 13, 'center');

  const gx = narrow ? 40 : lw + 30;
  const gy = narrow ? cy + radius + 50 : 30;
  const gw = narrow ? width - 60 : width - lw - 50;
  const gh = narrow ? height - gy - 40 : height - 80;
  const values: Point[] = [];
  for (let i = 0; i <= GRAPH_POINTS; i++) {
    const a = (i / GRAPH_POINTS) * TAU;
    values.push([i * 2, speedSquared(p, a) > 0 ? supportForce(p, a) / (p.m * G0) : NaN]);
  }
  const finite = values.map((v) => v[1]).filter(Number.isFinite);
  const yMax = Math.ceil(Math.max(2, ...finite));
  const yMin = Math.floor(Math.max(Math.min(-1, ...finite), FLOOR_G));
  const { toX, toY } = plotFrame(context, { x: gx, y: gy, width: gw, height: gh }, { xMin: 0, xMax: 360, yMin, yMax }, { y: '​N ÷ mg (how many g the riders feel)', x: '​position round the loop (degrees from the bottom)', formatY: (v) => fixed(v, 0) });
  line(context, gx, toY(1), gx + gw, toY(1), '#4a5878', 1, [4, 4]);
  plain(context, 'normal weight', gx + gw - 4, toY(1) - 4, palette.muted, 10, 'right');
  context.fillStyle = 'rgba(255,138,122,.12)';
  context.fillRect(gx, toY(0), gw, toY(yMin) - toY(0));
  plain(context, 'N < 0: leaves the track', gx + 6, toY(0) + 14, palette.red, 10);
  path(context, values.filter((v) => Number.isFinite(v[1]) && v[1] >= yMin), toX, toY, palette.cyan, 2.4);
  [0, 90, 180, 270, 360].forEach((d) => plain(context, String(d), toX(d), gy + gh + 13, palette.muted, 10, 'center'));
  if (!free) circle(context, toX(((phi * 180) / Math.PI) % 360), toY(supportForce(p, phi) / (p.m * G0)), 5, palette.yellow);
};

export const LoopSim = () => {
  const [p, setP] = useState(DEFAULTS);
  const [vStep, setVStep] = useState(0.5);
  const run = useRef(newRun());
  const [, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);

  const change = (patch: Partial<LoopParams>) => {
    setP({ ...p, ...patch });
    run.current = newRun();
  };
  const stopAt = (angle: number) => {
    Object.assign(run.current, { stopAt: angle, playing: true });
    refresh();
  };

  return (
    <div>
      <SimulationCanvas
        label="A car going round a vertical loop with weight, support force and net force arrows, and a graph of support force against position"
        height={{ wide: 400, narrow: 560 }}
        onAdvance={(seconds) => advance(run.current, p, seconds)}
        onReadout={refresh}
        onDraw={(frame) => draw(frame, run.current, p)}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SliderControl label="Speed at the bottom, v_b" value={p.vb} text={`${fixed(p.vb, 1)} m s⁻¹`} min={8} max={30} step={vStep} onChange={(vb) => change({ vb })} />
        <SliderControl label="Loop radius, r" value={p.r} text={`${fixed(p.r, 1)} m`} min={4} max={15} step={0.5} onChange={(r) => change({ r })} />
        <SliderControl label="Mass of car and riders, m" value={p.m} text={`${p.m} kg`} min={200} max={1000} step={50} onChange={(m) => change({ m })} />
        <ButtonRow>
          <ActionButton
            label={run.current.playing ? 'Pause' : 'Play'}
            onClick={() => {
              Object.assign(run.current, { playing: !run.current.playing, stopAt: undefined });
              refresh();
            }}
          />
          <ActionButton label="Stop at top" onClick={() => stopAt(Math.PI)} />
          <ActionButton label="Stop at bottom" onClick={() => stopAt(0)} />
          <ActionButton
            label="Set minimum speed"
            onClick={() => {
              setVStep(0.1);
              change({ vb: Math.ceil(minimumBottomSpeed(p.r) * 10) / 10 });
            }}
          />
        </ButtonRow>
        <MechReadout lines={readoutLines(run.current, p)} />
      </ControlBar>
    </div>
  );
};
