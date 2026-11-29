import { useRef, useState } from 'react';
import { ControlBar, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { ActionButton, ButtonRow, MechReadout } from './MechControls';
import { bar, circle, isNarrow, plain, TAU } from './mechCommon';
import { advance, kineticBefore, momentumBefore, newRun, START_RADIUS, type RoundaboutParams, type RoundaboutRun } from './roundabout';

const DEFAULTS: RoundaboutParams = { m: 40, v: 4, I: 200, w0: 0 };
const LEGEND = [
  { color: palette.green, label: 'Angular momentum' },
  { color: palette.grey, label: 'Kinetic energy before' },
  { color: palette.cyan, label: 'Kinetic energy now' },
];
const GO_LABELS = { ready: 'Run and jump', run: 'Running…', on: 'Start again' } as const;
const SPOKES = 6;
const RADIUS_TOLERANCE = 0.02;

const readoutLines = (run: RoundaboutRun, p: RoundaboutParams) => {
  const on = run.phase === 'on';
  const Lnow = on ? run.L : momentumBefore(p);
  const lines = [`Before landing: $L = mvr$ = ${fixed(p.m, 0)} × ${fixed(p.v, 1)} × 1.5 = ${fixed(p.m * p.v * START_RADIUS, 0)} kg m² s⁻¹${p.w0 ? ` plus the roundabout's $I\\omega$ = ${fixed(p.I * p.w0, 0)}, total **${fixed(Lnow, 0)} kg m² s⁻¹**` : ''}.`];
  if (!on) {
    lines.push('The child is moving in a straight line, but still has angular momentum about the axle, because the line of motion passes 1.5 m from it.', 'Press **Run and jump**.');

    return lines;
  }

  const Enow = 0.5 * (p.I + p.m * run.rr * run.rr) * run.w * run.w;
  lines.push(
    `After landing, child and roundabout turn together: $\\omega = L/(I + mr^{2})$ = ${fixed(run.L, 0)} ÷ (${fixed(p.I, 0)} + ${fixed(p.m, 0)} × ${fixed(run.rr, 2)}²) = **${fixed(run.w, 2)} rad s⁻¹**.`,
    `Landing is an inelastic collision: kinetic energy fell from ${fixed(run.E0, 0)} J to ${fixed(run.E1, 0)} J, but $L$ did not change.`,
    Math.abs(run.rr - START_RADIUS) > RADIUS_TOLERANCE
      ? `The child has moved to ${fixed(run.rr, 2)} m from the centre: $I$ is smaller, so $\\omega$ is larger. Kinetic energy is now ${fixed(Enow, 0)} J: the child does work pulling inwards.`
      : "Now move the **child's distance from the centre** slider and watch $\\omega$ change.",
  );

  return lines;
};

const draw = ({ context, width, height }: CanvasFrame, run: RoundaboutRun, p: RoundaboutParams) => {
  clear(context, width, height);
  const narrow = isNarrow(width);
  const on = run.phase === 'on';
  const lw = narrow ? width : width * 0.6;
  const lh = narrow ? 300 : height;
  const s = Math.min((lh - 50) / (2 * START_RADIUS + 0.6), (lw - 40) / (2 * START_RADIUS + 5.4));
  const cx = lw * 0.62;
  const cy = lh / 2 + 4;
  circle(context, cx, cy, START_RADIUS * s, '#1b2740');
  context.strokeStyle = '#6c7894';
  context.lineWidth = 4;
  context.stroke();
  for (let i = 0; i < SPOKES; i++) {
    const a = -(run.th + (i * Math.PI) / 3);
    line(context, cx, cy, cx + Math.cos(a) * START_RADIUS * s, cy + Math.sin(a) * START_RADIUS * s, i ? '#4a5878' : palette.orange, 3);
  }
  circle(context, cx, cy, 6, '#8a96b0');

  let kx: number;
  let ky: number;
  if (on) {
    const a = -(run.th + run.childAngle);
    kx = cx + Math.cos(a) * run.rr * s;
    ky = cy + Math.sin(a) * run.rr * s;
  } else {
    kx = cx + run.x * s;
    ky = cy + START_RADIUS * s;
    line(context, cx - 5 * s, ky, cx, ky, '#3a4868', 1.2, [5, 5]);
    if (run.phase === 'ready' || run.phase === 'run') arrow(context, kx + 12, ky, kx + 12 + p.v * 9, ky, palette.cyan, 2.6);
  }
  circle(context, kx, ky, 8 + p.m / 12, palette.violet);
  context.strokeStyle = '#0b1020';
  context.lineWidth = 2;
  context.stroke();
  if (!on) {
    line(context, cx, cy, cx, cy + START_RADIUS * s, palette.yellow, 1.4, [4, 4]);
    plain(context, 'r = 1.5 m', cx + 6, cy + (START_RADIUS * s) / 2, palette.yellow, 11);
    plain(context, 'child runs along a tangent', cx - 2.5 * s, ky + 18, palette.muted, 10, 'center');
  } else line(context, cx, cy, kx, ky, palette.yellow, 1.4, [4, 4]);
  plain(context, 'Viewed from above', lw / 2, lh - 10, palette.muted, 10, 'center');

  const Lnow = on ? run.L : momentumBefore(p);
  const Inow = p.I + p.m * run.rr * run.rr;
  const Enow = on ? 0.5 * Inow * run.w * run.w : kineticBefore(p);
  const bx = narrow ? width / 2 - 120 : lw + (width - lw) / 2 - 120;
  const by = narrow ? lh + 44 : 64;
  const bh = narrow ? height - lh - 96 : height - 140;
  if (!narrow) line(context, lw, 16, lw, height - 16, '#26324d', 1);
  const Lmax = Math.max(Lnow * 1.5, 200);
  const Emax = Math.max(Enow, run.E0 || 0, kineticBefore(p), 1) * 1.2;
  plain(context, 'Angular momentum', bx + 45, by - 28, palette.ink, 12, 'center');
  plain(context, 'Kinetic energy', bx + 195, by - 28, palette.ink, 12, 'center');
  bar(context, bx + 20, by, 50, bh, Lnow / Lmax, palette.green, 'L', `${fixed(Lnow, 0)} kg m² s⁻¹`);
  bar(context, bx + 140, by, 50, bh, (on ? run.E0 : Enow) / Emax, palette.grey, '​before', `${fixed(on ? run.E0 : Enow, 0)} J`);
  bar(context, bx + 205, by, 50, bh, (on ? Enow : 0) / Emax, palette.cyan, '​now', on ? `${fixed(Enow, 0)} J` : '—');
};

export const RoundaboutSim = () => {
  const [p, setP] = useState(DEFAULTS);
  const run = useRef(newRun());
  const [, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);

  const restart = (next: RoundaboutParams = p) => {
    setP(next);
    run.current = newRun();
    refresh();
  };
  const go = () => {
    if (run.current.phase === 'ready') run.current.phase = 'run';
    else if (run.current.phase === 'on') restart();
    refresh();
  };

  return (
    <div>
      <SimulationCanvas
        label="Top view of a child running towards and jumping onto a roundabout, with bars for angular momentum and kinetic energy"
        height={{ wide: 380, narrow: 560 }}
        onAdvance={(seconds) => advance(run.current, p, seconds)}
        onReadout={refresh}
        onDraw={(frame) => draw(frame, run.current, p)}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SliderControl label="Mass of child, m" value={p.m} text={`${fixed(p.m, 0)} kg`} min={20} max={60} step={5} onChange={(m) => restart({ ...p, m })} />
        <SliderControl label="Running speed, v" value={p.v} text={`${fixed(p.v, 1)} m s⁻¹`} min={1} max={6} step={0.5} onChange={(v) => restart({ ...p, v })} />
        <SliderControl label="Rotational inertia of roundabout, I" value={p.I} text={`${fixed(p.I, 0)} kg m²`} min={50} max={400} step={10} onChange={(I) => restart({ ...p, I })} />
        <SliderControl label="Roundabout's starting spin" value={p.w0} text={`${fixed(p.w0, 1)} rad s⁻¹`} min={0} max={2} step={0.1} onChange={(w0) => restart({ ...p, w0 })} />
        <SliderControl
          label="Child's distance from the centre (after landing)"
          value={run.current.phase === 'on' ? run.current.wantedRadius : START_RADIUS}
          text={`${fixed(run.current.phase === 'on' ? run.current.wantedRadius : START_RADIUS, 2)} m`}
          min={0.2}
          max={START_RADIUS}
          step={0.05}
          onChange={(wantedRadius) => {
            if (run.current.phase !== 'on') return;

            run.current.wantedRadius = wantedRadius;
            refresh();
          }}
        />
        <ButtonRow>
          <ActionButton label={GO_LABELS[run.current.phase]} onClick={go} />
          <ActionButton label="Reset" onClick={() => restart()} />
        </ButtonRow>
        <MechReadout lines={readoutLines(run.current, p)} />
      </ControlBar>
    </div>
  );
};
