import { useRef, useState } from 'react';
import { ControlBar, SliderControl } from '../../../simulation/controls';
import { arrow, ball, box3d, clear, line, path, plotFrame } from '../../../simulation/drawing';
import { fixed, nice } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { ActionButton, ButtonRow, MechReadout, ToggleBox } from './MechControls';
import { circle, G0, isNarrow, plain, TAU } from './mechCommon';
import { accelerationOf, advance, DROP, inertia, newRun, toMetres, torqueWorking, WHEEL_INERTIA, type TorquePoint, type TorqueRun } from './torque';

const DEFAULTS = { m: 0.5, r: 4, d: 20, friction: false };
const MAX_PREVIOUS_RUNS = 4;
const MIN_POINTS_TO_KEEP = 2;
const LEGEND = [
  { color: palette.cyan, label: 'This run, ω–t' },
  { color: palette.grey, label: 'Previous runs' },
  { color: palette.red, label: 'Tension (provides the torque)' },
  { color: palette.yellow, label: 'Weight of hanging mass' },
];
const GO_LABELS = { ready: 'Release', run: 'Pause', pause: 'Continue', done: 'Run again' } as const;

const readoutLines = (run: TorqueRun, p: ReturnType<typeof toMetres>) => {
  const i = inertia(p);
  const { alpha, tension } = accelerationOf(run, p);
  const v = run.w * p.r;
  const lines = [`Rotational inertia $I$ = ${fixed(WHEEL_INERTIA, 3)} + 2 × 0.25 × ${fixed(p.d, 2)}² = **${fixed(i, 4)} kg m²**.`];
  if (run.y < DROP) {
    lines.push(
      `Tension $T$ = ${fixed(tension, 2)} N (weight ${fixed(p.m * G0, 2)} N); torque $\\tau = Tr$ = ${fixed(tension * p.r, 3)} N m.`,
      `Angular acceleration $\\alpha$ = **${fixed(alpha, 2)} rad s⁻²**; linear acceleration of the mass $a = r\\alpha$ = ${fixed(alpha * p.r, 3)} m s⁻².`,
    );
  } else lines.push(`The mass has hit the floor: no more torque from the string. ${p.friction ? 'Friction slows the wheel.' : 'With no friction, $\\omega$ stays constant.'}`);
  lines.push(
    `Now: $t$ = ${fixed(run.t, 2)} s, $\\omega$ = ${fixed(run.w, 2)} rad s⁻¹.`,
    `Energy: $mgh$ lost = ${fixed(p.m * G0 * run.y, 3)} J = $\\tfrac{1}{2}mv^{2}$ ${fixed(0.5 * p.m * v * v, 3)} J + $\\tfrac{1}{2}I\\omega^{2}$ ${fixed(0.5 * i * run.w * run.w, 3)} J${p.friction ? ` + friction ${fixed(run.fw, 3)} J` : ''}.`,
  );

  return lines;
};

/** How far the back face of the wheel sits from the front, as a fraction of its radius, up and to the right like `box3d`. */
const WHEEL_DEPTH = { x: 0.14, y: -0.11 };
const WHEEL_SIDE_STEPS = 10;

/** A thick flywheel seen slightly from the side: a dark rim band behind a lit front face with four spokes. */
const drawWheel = (context: CanvasRenderingContext2D, cx: number, cy: number, radius: number, turn: number) => {
  for (let i = WHEEL_SIDE_STEPS; i > 0; i--) {
    const depth = i / WHEEL_SIDE_STEPS;
    circle(context, cx + WHEEL_DEPTH.x * radius * depth, cy + WHEEL_DEPTH.y * radius * depth, radius, '#2a3450');
    if (i < WHEEL_SIDE_STEPS) continue;

    context.strokeStyle = '#56648a';
    context.lineWidth = 1.5;
    context.stroke();
  }

  const face = context.createRadialGradient(cx - 0.3 * radius, cy - 0.35 * radius, 0.1 * radius, cx, cy, radius);
  face.addColorStop(0, '#2c3a5c');
  face.addColorStop(1, '#141d33');
  circle(context, cx, cy, radius, face);
  context.strokeStyle = '#7c88a6';
  context.lineWidth = 4;
  context.stroke();
  context.beginPath();
  context.arc(cx, cy, radius - 1, Math.PI * 0.9, Math.PI * 1.45);
  context.strokeStyle = 'rgba(255,255,255,.35)';
  context.lineWidth = 2;
  context.stroke();

  for (let i = 0; i < 4; i++) {
    const a = turn + (i * Math.PI) / 2;
    line(context, cx, cy, cx + Math.cos(a) * radius, cy + Math.sin(a) * radius, '#56648a', 4);
  }
};

const drawApparatus =(context: CanvasRenderingContext2D, lw: number, height: number, narrow: boolean, run: TorqueRun, p: ReturnType<typeof toMetres>) => {
  const cx = lw * 0.42;
  const cy = narrow ? 120 : 110;
  const wheelRadius = narrow ? 80 : Math.min(95, lw * 0.3);
  const s = wheelRadius / 0.32;
  const floorY = narrow ? 300 : height - 30;
  drawWheel(context, cx, cy, wheelRadius, run.th);
  for (const offset of [0, Math.PI]) {
    const a = run.th + offset;
    ball(context, cx + Math.cos(a) * p.d * s, cy + Math.sin(a) * p.d * s, 9, '#d4a24a');
  }
  const axleRadius = Math.max(5, p.r * s);
  ball(context, cx, cy, axleRadius, '#8a96b0');
  const sx = cx + axleRadius;
  const my = cy + 30 + (run.y / DROP) * (floorY - cy - 60);
  if (run.y < DROP) line(context, sx, cy, sx, my, palette.ink, 1.5);
  box3d(context, sx, my + 11, 24, 22, palette.violet);
  plain(context, `${fixed(p.m, 2)} kg`, sx + 22, my + 14, palette.muted, 10);
  line(context, cx - wheelRadius * 1.2, floorY, lw - 10, floorY, '#4a5878', 2);
  plain(context, 'floor (drop = 1.5 m)', lw - 12, floorY + 14, palette.muted, 10, 'right');
  if (run.y < DROP) {
    const { tension } = accelerationOf(run, p);
    arrow(context, sx, cy + axleRadius + 4, sx, cy + axleRadius + 4 + tension * 6, palette.red, 2.4);
    arrow(context, sx, my + 22, sx, my + 22 + p.m * G0 * 6, palette.yellow, 2.4);
    arrow(context, sx, my, sx, my - tension * 6, palette.red, 2.4);
  }
};

const draw = ({ context, width, height }: CanvasFrame, run: TorqueRun, previous: readonly (readonly TorquePoint[])[], p: ReturnType<typeof toMetres>) => {
  clear(context, width, height);
  const narrow = isNarrow(width);
  const lw = narrow ? width : width * 0.45;
  drawApparatus(context, lw, height, narrow, run, p);

  const gx = narrow ? 40 : lw + 40;
  const gy = narrow ? 330 : 30;
  const gw = narrow ? width - 60 : width - lw - 60;
  const gh = narrow ? height - gy - 40 : height - 80;
  const all = [...previous.flat(), ...run.hist];
  const wMax = nice(Math.max(5, ...all.map((q) => q[1])) * 1.05);
  const tMax = Math.max(4, Math.ceil(Math.max(...all.map((q) => q[0]), 0)));
  const { toX, toY } = plotFrame(context, { x: gx, y: gy, width: gw, height: gh }, { xMin: 0, xMax: tMax, yMin: 0, yMax: wMax }, { y: '​ω (rad s⁻¹)', x: '​t (s)', formatY: (v) => fixed(v, 0) });
  for (let t = 1; t <= tMax; t++) plain(context, String(t), toX(t), gy + gh + 13, palette.muted, 10, 'center');
  previous.forEach((r) => path(context, r, toX, toY, palette.grey, 1.6));
  path(context, run.hist, toX, toY, palette.cyan, 2.6);
};

export const TorqueSim = () => {
  const [params, setParams] = useState(DEFAULTS);
  const run = useRef(newRun());
  const previous = useRef<TorquePoint[][]>([]);
  const [, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);
  const p = toMetres(params);

  const rewind = () => {
    if (run.current.hist.length > MIN_POINTS_TO_KEEP) previous.current = [...previous.current, run.current.hist].slice(-MAX_PREVIOUS_RUNS);
    run.current = newRun();
    refresh();
  };
  const change = (patch: Partial<typeof DEFAULTS>) => {
    setParams({ ...params, ...patch });
    if (run.current.phase !== 'run') rewind();
  };
  const go = () => {
    if (run.current.phase === 'done') rewind();
    run.current.phase = run.current.phase === 'run' ? 'pause' : 'run';
    refresh();
  };

  return (
    <div>
      <SimulationCanvas
        label="A flywheel with two sliding masses on its spokes, driven by a falling mass on a string, with an angular velocity against time graph"
        height={{ wide: 380, narrow: 560 }}
        onAdvance={(seconds) => advance(run.current, p, seconds)}
        onReadout={refresh}
        onDraw={(frame) => draw(frame, run.current, previous.current, p)}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SliderControl label="Hanging mass, m" value={params.m} text={`${fixed(params.m, 2)} kg`} min={0.1} max={2} step={0.05} onChange={(m) => change({ m })} />
        <SliderControl label="Axle radius, r" value={params.r} text={`${fixed(params.r, 1)} cm`} min={2} max={8} step={0.5} onChange={(r) => change({ r })} />
        <SliderControl label="Brass masses' distance from the axis" value={params.d} text={`${params.d} cm`} min={5} max={30} step={1} onChange={(d) => change({ d })} />
        <ButtonRow>
          <ActionButton label={GO_LABELS[run.current.phase]} onClick={go} />
          <ActionButton label="Wind back up" onClick={rewind} />
          <ActionButton
            label="Clear graph"
            onClick={() => {
              previous.current = [];
              rewind();
            }}
          />
        </ButtonRow>
        <ToggleBox label="Include friction at the axle (0.02 N m)" checked={params.friction} onChange={(friction) => change({ friction })} />
        <MechReadout lines={readoutLines(run.current, p)} />
        <WorkingSteps steps={torqueWorking(p)} />
      </ControlBar>
    </div>
  );
};
