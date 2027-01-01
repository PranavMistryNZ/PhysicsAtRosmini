import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, SelectControl, SliderControl } from '../../../simulation/controls';
import { arrow, clear } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { ActionButton, ButtonRow, MechReadout, ToggleBox } from './MechControls';
import { plain, TAU } from './mechCommon';
import type { SharedValues } from './shm';
import { advance, newRun, omegaOf, phaseAtZero, readingsAt, SECONDS_LENGTH, setView, spiralPoints, timeForAngle, VIEWS, WINDOW_SECONDS, wrap, type PhasorParams, type PhasorRun, type StartKind, type ViewName } from './phasor';

const DEFAULTS: PhasorParams = { m: 0.5, k: 20, A: 0.1, start: 'sin' };
const LEGEND = [
  { color: palette.orange, label: 'Displacement x' },
  { color: palette.green, label: 'Velocity v' },
  { color: palette.red, label: 'Acceleration a' },
  { color: palette.violet, label: 'Mass on a spring' },
];
const START_OPTIONS = [
  { value: 'sin', label: 'Equilibrium, moving up: x = A sin ωt' },
  { value: 'cos', label: 'Released from +A: x = A cos ωt' },
];
const VIEW_BUTTONS: readonly { view: ViewName; label: string }[] = [
  { view: 'circle', label: 'Circle view' },
  { view: 'side', label: 'SHM graph view' },
  { view: '3d', label: '3D view' },
  { view: 'top', label: 'Velocity graph view' },
];
const GRAB_RADIUS = 18;
const DRAG_THRESHOLD = 4;
const SNAP_DISTANCE = 0.35;
const WALL = 1.45;
const GRID_COLOR = 'rgba(140,160,210,.16)';
const AXIS_COLOR = '#8c97b3';
const PHASORS = [
  { radius: 1, offset: 0, color: palette.orange, label: 'x' },
  { radius: 0.78, offset: Math.PI / 2, color: palette.green, label: 'v' },
  { radius: 0.58, offset: Math.PI, color: palette.red, label: 'a' },
] as const;

type Layers = { readonly velocity: boolean; readonly acceleration: boolean; readonly mass: boolean; readonly shadows: boolean; readonly grid: boolean };
type Camera = { project: (x: number, y: number, z: number) => readonly [number, number] };

const makeCamera = (run: PhasorRun, width: number, height: number, box: readonly number[]): Camera => {
  const cy = Math.cos(run.yaw);
  const sy = Math.sin(run.yaw);
  const cp = Math.cos(run.pitch);
  const sp = Math.sin(run.pitch);
  const [bx0 = 0, bx1 = 0, by0 = 0, by1 = 0, bz0 = 0, bz1 = 0] = box;
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  for (const X of [bx0, bx1])
    for (const Y of [by0, by1])
      for (const Z of [bz0, bz1]) {
        const sx = X * cy + Z * sy;
        const sz = -X * sy + Z * cy;
        const sv = Y * cp - sz * sp;
        x0 = Math.min(x0, sx);
        x1 = Math.max(x1, sx);
        y0 = Math.min(y0, sv);
        y1 = Math.max(y1, sv);
      }
  const pad = 26;
  const padRight = Math.min(88, width * 0.12);
  const scale = Math.min((width - pad - padRight) / Math.max(x1 - x0, 1e-3), (height - 2 * pad) / Math.max(y1 - y0, 1e-3), height * 0.34);
  const ox = (width - padRight + pad) / 2 - ((x0 + x1) / 2) * scale;
  const oy = height / 2 + ((y0 + y1) / 2) * scale;

  return { project: (X, Y, Z) => [ox + (X * cy + Z * sy) * scale, oy - (Y * cp - (-X * sy + Z * cy) * sp) * scale] };
};

const polyline = (context: CanvasRenderingContext2D, camera: Camera, points: readonly (readonly [number, number, number])[], color: string, width: number, alpha = 1, close = false) => {
  if (points.length < 2) return;

  context.save();
  context.globalAlpha = alpha;
  context.strokeStyle = color;
  context.lineWidth = width;
  context.lineJoin = 'round';
  context.beginPath();
  points.forEach(([x, y, z], i) => {
    const [sx, sy] = camera.project(x, y, z);
    if (i) context.lineTo(sx, sy);
    else context.moveTo(sx, sy);
  });
  if (close) context.closePath();
  context.stroke();
  context.restore();
};

const spot = (context: CanvasRenderingContext2D, camera: Camera, point: readonly [number, number, number], radius: number, color: string, alpha = 1) => {
  const [sx, sy] = camera.project(...point);
  context.save();
  context.globalAlpha = alpha;
  context.fillStyle = color;
  context.beginPath();
  context.arc(sx, sy, radius, 0, TAU);
  context.fill();
  context.restore();

  return [sx, sy] as const;
};

type Vec3 = readonly [number, number, number];

const dot3 = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Unit vector from the scene toward the viewer, for the same yaw and pitch makeCamera uses. */
const towardViewer = ({ yaw, pitch }: PhasorRun): Vec3 => [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];

const SPRING_TURNS = 9;
const SPRING_RADIUS = 0.1;
const SPRING_POINTS_PER_TURN = 20;
/** Straight wire at each end of the coil, in scene units. */
const SPRING_LEAD = 0.08;
const SPRING_BACK_ALPHA = 0.35;

/** A coil spring hanging from `top` down to `bottom` along the vertical through (x, z). The half of each turn behind the axis is drawn fainter. */
const drawSpring = (context: CanvasRenderingContext2D, camera: Camera, viewer: Vec3, x: number, z: number, top: number, bottom: number) => {
  const coilTop = top - SPRING_LEAD;
  const coilBottom = bottom + SPRING_LEAD;
  const count = SPRING_TURNS * SPRING_POINTS_PER_TURN;
  const coil = Array.from({ length: count + 1 }, (_, i): Vec3 => {
    const angle = (i / SPRING_POINTS_PER_TURN) * TAU;

    return [x + SPRING_RADIUS * Math.cos(angle), coilTop + ((coilBottom - coilTop) * i) / count, z + SPRING_RADIUS * Math.sin(angle)];
  });
  const isInFront = ([px, , pz]: Vec3) => dot3([px - x, 0, pz - z], viewer) >= 0;
  const segments = coil.slice(1).map((point, i) => [coil[i] ?? point, point] as const);

  segments.filter(([from]) => !isInFront(from)).forEach((segment) => polyline(context, camera, segment, palette.muted, 1.6, SPRING_BACK_ALPHA));
  polyline(context, camera, [[x, top, z], coil[0] ?? [x, coilTop, z]], palette.muted, 1.8);
  polyline(context, camera, [coil[count] ?? [x, coilBottom, z], [x, bottom, z]], palette.muted, 1.8);
  segments.filter(([from]) => isInFront(from)).forEach((segment) => polyline(context, camera, segment, palette.muted, 1.8));
};

/** Faces of a unit cube as outward normals and corner signs, corners in order round each face. */
const CUBE_FACES: readonly { normal: Vec3; corners: readonly Vec3[] }[] = [
  { normal: [1, 0, 0], corners: [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]] },
  { normal: [-1, 0, 0], corners: [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]] },
  { normal: [0, 1, 0], corners: [[-1, 1, -1], [-1, 1, 1], [1, 1, 1], [1, 1, -1]] },
  { normal: [0, -1, 0], corners: [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]] },
  { normal: [0, 0, 1], corners: [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]] },
  { normal: [0, 0, -1], corners: [[-1, -1, -1], [-1, 1, -1], [1, 1, -1], [1, -1, -1]] },
];
const FACE_FILL_MIN = 0.2;
const FACE_FILL_RANGE = 0.45;

/** A solid cube: only the faces turned toward the viewer, each shaded by how squarely it faces them. */
const drawBlock = (context: CanvasRenderingContext2D, camera: Camera, viewer: Vec3, [cx, cy, cz]: Vec3, half: number) => {
  CUBE_FACES.forEach(({ normal, corners }) => {
    const facing = dot3(normal, viewer);
    if (facing <= 0) return;

    context.save();
    context.beginPath();
    corners.forEach(([sx, sy, sz], i) => {
      const [x, y] = camera.project(cx + sx * half, cy + sy * half, cz + sz * half);
      if (i) context.lineTo(x, y);
      else context.moveTo(x, y);
    });
    context.closePath();
    context.globalAlpha = FACE_FILL_MIN + FACE_FILL_RANGE * facing;
    context.fillStyle = palette.violet;
    context.fill();
    context.globalAlpha = 1;
    context.strokeStyle = palette.violet;
    context.lineWidth = 1.6;
    context.lineJoin = 'round';
    context.stroke();
    context.restore();
  });
};

type Screen = { tip: readonly [number, number] | undefined; axis: readonly [number, number] | undefined };

const draw = ({ context, width, height }: CanvasFrame, p: PhasorParams, run: PhasorRun, layers: Layers, screen: Screen) => {
  clear(context, width, height);
  const om = omegaOf(p);
  const T = TAU / om;
  const z0 = (-WINDOW_SECONDS * SECONDS_LENGTH) / 2;
  const z1 = (WINDOW_SECONDS * SECONDS_LENGTH) / 2;
  // From above, the mass and the wall shadow collapse to clutter beside the v-t graph.
  const isTopView = run.view === 'top';
  const showsMass = layers.mass && !isTopView;
  const showsWall = layers.shadows && !isTopView;
  const hasFloor = layers.shadows || isTopView;
  const box = showsMass ?[-WALL, 2.5, -WALL, 2.1, z0 - 2.5, z1 + 0.55] : [-WALL, WALL, -WALL, WALL, z0 - 0.35, z1 + 0.55];
  const camera = makeCamera(run, width, height, box);
  const zc = z0 + run.t * SECONDS_LENGTH;
  const th = om * run.t + phaseAtZero(p);
  const active = PHASORS.filter((q) => (q.label === 'v' ? layers.velocity : q.label === 'a' ? layers.acceleration : true));
  const spirals = active.map((q) => spiralPoints(p, run, q.radius, q.offset).map(([x, y, z]) => [x, y, z0 + z] as const));

  if (layers.grid) {
    polyline(context, camera, [[-WALL, -WALL, z0], [WALL, -WALL, z0], [WALL, WALL, z0], [-WALL, WALL, z0]], GRID_COLOR, 1, 1, true);
    for (let s = 0; s <= WINDOW_SECONDS; s += 0.5) polyline(context, camera, [[0, -WALL, z0 + s * SECONDS_LENGTH], [0, WALL, z0 + s * SECONDS_LENGTH]], GRID_COLOR, 1);
    for (const y of [-1, -0.5, 0.5, 1]) polyline(context, camera, [[0, y, z0], [0, y, z1 + 0.3]], GRID_COLOR, 1);
  }
  if (showsWall) active.forEach((q, i) => polyline(context, camera, (spirals[i] ?? []).map(([, y, z]) => [WALL, y, z] as const), q.color, i ? 1.6 : 2.2, 0.6));
  // The displacement tip's X is cos of its angle, v / (A omega), so its shadow on the floor is the v-t graph.
  if (hasFloor) {
    const vmax = p.A * om;
    polyline(context, camera, [[0, -WALL, z0], [0, -WALL, z1 + 0.3]], AXIS_COLOR, 1, 0.7);
    polyline(context, camera, [[-1.3, -WALL, z0], [1.3, -WALL, z0]], palette.green, 1.2, 0.8);
    for (const unit of [-1, 1]) {
      polyline(context, camera, [[unit, -WALL, z0 - 0.07], [unit, -WALL, z0 + 0.07]], palette.green, 1.4);
      const [tx, ty] = camera.project(unit, -WALL, z0);
      plain(context, fixed(unit * vmax, 2), tx - 8, ty + 4, palette.green, 11, 'right');
    }
    const [vx, vy] = camera.project(1.3, -WALL, z0);
    plain(context, 'v (m s⁻¹)', vx + 6, vy, palette.green, 12);
  }

  polyline(context, camera, [[0, 0, z0], [0, 0, z1 + 0.55]], AXIS_COLOR, 1.6);
  polyline(context, camera, [[0, -1.3, z0], [0, 1.3, z0]], AXIS_COLOR, 1.2, 0.8);
  const [lx, ly] = camera.project(0, 0, z1 + 0.55);
  plain(context, 'time, t (s)', Math.min(lx + 8, width - 70), ly, palette.muted, 12);
  const [yx, yy] = camera.project(0, 1.3, z0);
  if (!isTopView) plain(context, 'x', yx + 6, yy, palette.muted, 13);
  for (let s = 1; s <= WINDOW_SECONDS; s++) {
    polyline(context, camera, [[0, -0.07, z0 + s * SECONDS_LENGTH], [0, 0.07, z0 + s * SECONDS_LENGTH]], AXIS_COLOR, 1.4);
    const [tx, ty] = camera.project(0, 0, z0 + s * SECONDS_LENGTH);
    plain(context, `${s} s`, tx, ty + 15, palette.muted, 11, 'center');
  }
  if (T < WINDOW_SECONDS) {
    polyline(context, camera, [[0, -1.18, z0], [0, -1.18, z0 + T * SECONDS_LENGTH]], palette.orange, 1.5, 0.7);
    const [tx, ty] = camera.project(0, -1.18, z0 + (T * SECONDS_LENGTH) / 2);
    plain(context, 'T', tx, ty + 12, palette.orange, 12, 'center');
  }
  const ring: [number, number, number][] = [];
  for (let i = 0; i <= 72; i++) ring.push([Math.cos((i / 72) * TAU), Math.sin((i / 72) * TAU), zc]);
  polyline(context, camera, ring, 'rgba(160,180,230,.25)', 1.4);
  active.forEach((q, i) => polyline(context, camera, spirals[i] ?? [], q.color, i ? 1.8 : 2.6, i ? 0.8 : 1));

  const tips = active.map((q) => [q.radius * Math.cos(th + q.offset), q.radius * Math.sin(th + q.offset), zc] as const);
  const displacementTip = tips[0] ?? [0, 0, zc];
  if (hasFloor) {
    // Drawn over the spiral, which lies on top of its own shadow in the top view.
    polyline(context, camera, (spirals[0] ?? []).map(([x, , z]) => [x, -WALL, z] as const), palette.green, 2.4, isTopView ? 1 : 0.7);
    context.setLineDash([4, 4]);
    polyline(context, camera, [displacementTip, [displacementTip[0], -WALL, zc]], palette.green, 1.2, 0.7);
    context.setLineDash([]);
    spot(context, camera, [displacementTip[0], -WALL, zc], 4, palette.green);
  }
  if (showsMass) {
    const mx = 1.9;
    const zm = z0 - 2;
    const my = displacementTip[1];
    const half = 0.17;
    const viewer = towardViewer(run);
    drawSpring(context, camera, viewer, mx, zm, 1.85, my + half);
    drawBlock(context, camera, viewer, [mx, my, zm], half);
    polyline(context, camera, [[mx - 0.3, 1.85, zm], [mx + 0.3, 1.85, zm]], palette.muted, 3);
    polyline(context, camera, [[mx, my, zm], displacementTip], palette.orange, 1.4);
  }
  active.forEach((q, i) => {
    const tip = tips[i];
    if (!tip) return;

    const [ax, ay] = camera.project(0, 0, zc);
    const [tx, ty] = camera.project(...tip);
    arrow(context, ax, ay, tx, ty, q.color, i ? 2.4 : 3.2);
    plain(context, q.label, tx + 8, ty - 8, q.color, 14);
  });
  if (showsWall) spot(context, camera, [WALL, displacementTip[1], zc], 4, palette.orange, 0.7);
  screen.tip = spot(context, camera, displacementTip, 6, palette.orange);
  screen.axis = camera.project(0, 0, zc);
};

const readoutLines = (p: PhasorParams, run: PhasorRun) => {
  const om = omegaOf(p);
  const T = TAU / om;
  const { x, v, a } = readingsAt(p, run.t);
  const cosine = p.start === 'cos';
  const degrees = Math.round(wrap((om * run.t * 180) / Math.PI, 360));

  return [
    `**$T = 2\\pi\\sqrt{m/k}$ = ${fixed(T, 2)} s**`,
    `$\\omega = \\sqrt{k/m}$ = ${fixed(om, 2)} rad s⁻¹ · $f$ = ${fixed(1 / T, 2)} Hz`,
    `Phase angle: ${fixed(wrap(om * run.t, TAU), 2)} rad (${degrees}°) since $t = 0$`,
    `${cosine ? '$x = A\\cos\\omega t$' : '$x = A\\sin\\omega t$'} = **${fixed(x * 100, 1)} cm**`,
    `${cosine ? '$v = -A\\omega\\sin\\omega t$' : '$v = A\\omega\\cos\\omega t$'} = **${fixed(v, 3)} m s⁻¹**`,
    `${cosine ? '$a = -A\\omega^{2}\\cos\\omega t$' : '$a = -A\\omega^{2}\\sin\\omega t$'} = **${fixed(a, 2)} m s⁻²**`,
    `$v_{\\text{max}} = A\\omega$ = ${fixed(p.A * om, 3)} m s⁻¹ · $a_{\\text{max}} = A\\omega^{2}$ = ${fixed(p.A * om * om, 2)} m s⁻²`,
  ];
};

type Gesture = { mode: 'grab' | 'orbit' | undefined; x: number; y: number; moved: number };

const clampTo = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

export const PhasorSim = ({ shared, onShared }: { shared: SharedValues; onShared: (values: SharedValues) => void }) => {
  const [own, setOwn] = useState(DEFAULTS);
  const p: PhasorParams = { ...own, ...shared };
  const setP = (next: PhasorParams) => {
    setOwn(next);
    onShared({ m: next.m, k: next.k, A: next.A });
  };
  const [layers, setLayers] = useState<Layers>({ velocity: false, acceleration: false, mass: true, shadows: false, grid: true });
  const [playing, setPlaying] = useState(true);
  const [slow, setSlow] = useState(false);
  const [view, setViewName] = useState<ViewName | 'free'>('3d');
  const run = useRef(newRun());
  const screen = useRef<Screen>({ tip: undefined, axis: undefined });
  const gesture = useRef<Gesture>({ mode: undefined, x: 0, y: 0, moved: 0 });
  const [, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);

  const restart = (next: PhasorParams) => {
    setP(next);
    run.current.t = 0;
  };
  const choose = (name: ViewName) => {
    setView(run.current, name);
    setViewName(name);
  };
  const local = (event: PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();

    return [event.clientX - rect.left, event.clientY - rect.top] as const;
  };
  const isCircle = () => Math.abs(run.current.yaw) < 0.25 && Math.abs(run.current.pitch) < 0.25;

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const [x, y] = local(event);
    const { tip } = screen.current;
    const hit = tip !== undefined && isCircle() && Math.hypot(x - tip[0], y - tip[1]) < GRAB_RADIUS;
    gesture.current = { mode: hit ? 'grab' : 'orbit', x: event.clientX, y: event.clientY, moved: 0 };
    if (hit) {
      run.current.playing = false;
      setPlaying(false);
    }
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const g = gesture.current;
    if (g.mode === 'grab' && screen.current.axis) {
      const [x, y] = local(event);
      run.current.t = timeForAngle(p, run.current, Math.atan2(-(y - screen.current.axis[1]), x - screen.current.axis[0]));
      refresh();
    } else if (g.mode === 'orbit') {
      const dx = event.clientX - g.x;
      const dy = event.clientY - g.y;
      Object.assign(g, { x: event.clientX, y: event.clientY, moved: g.moved + Math.abs(dx) + Math.abs(dy) });
      if (g.moved <= DRAG_THRESHOLD) return;

      const r = run.current;
      Object.assign(r, { yaw: clampTo(r.yaw + dx * 0.009, -Math.PI, Math.PI), pitch: clampTo(r.pitch + dy * 0.009, -Math.PI / 2, Math.PI / 2), goalYaw: undefined, goalPitch: undefined, view: 'free' });
      setViewName('free');
    }
  };
  const onPointerUp = () => {
    const g = gesture.current;
    if (g.mode === 'orbit' && g.moved >= DRAG_THRESHOLD + 1) {
      const r = run.current;
      const near = (Object.entries(VIEWS) as [ViewName, { yaw: number; pitch: number }][])
        .map(([name, v]) => ({ name, distance: Math.abs(v.yaw - r.yaw) + Math.abs(v.pitch - r.pitch) }))
        .filter((c) => c.distance < SNAP_DISTANCE)
        .sort((a, b) => a.distance - b.distance)[0];
      if (near) choose(near.name);
    }
    g.mode = undefined;
  };

  return (
    <div>
      <SimulationCanvas
        label="Displacement, velocity and acceleration phasors with a mass on a spring and the spirals they trace along a time axis, with the velocity-time graph as a shadow on the floor"
        height={{ wide: 560, narrow: 520 }}
        onAdvance={(seconds) => advance(run.current, seconds)}
        onReadout={refresh}
        onDraw={(frame) => draw(frame, p, run.current, layers, screen.current)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (gesture.current.mode = undefined)}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <ButtonRow>
          {VIEW_BUTTONS.map((button) => (
            <ActionButton key={button.view} label={`${view === button.view ? '● ' : ''}${button.label}`} onClick={() => choose(button.view)} />
          ))}
        </ButtonRow>
        <SelectControl label="Start position" value={p.start} options={START_OPTIONS} onChange={(start) => restart({ ...p, start: start as StartKind })} />
        <SliderControl label="Mass, m" value={p.m} text={`${fixed(p.m, 2)} kg`} min={0.1} max={2} step={0.05} onChange={(m) => setP({ ...p, m })} />
        <SliderControl label="Spring constant, k" value={p.k} text={`${p.k} N m⁻¹`} min={5} max={60} step={1} onChange={(k) => setP({ ...p, k })} />
        <SliderControl label="Amplitude, A" value={p.A} text={`${fixed(p.A, 2)} m`} min={0.02} max={0.2} step={0.01} onChange={(A) => setP({ ...p, A })} />
        <ButtonRow>
          <ActionButton
            label={playing ? 'Pause' : 'Play'}
            onClick={() => {
              run.current.playing = !playing;
              setPlaying(!playing);
            }}
          />
          <ActionButton label="Start again" onClick={() => (run.current.t = 0)} />
          <ActionButton
            label={`Slow motion: ${slow ? 'on' : 'off'}`}
            onClick={() => {
              run.current.slow = !slow;
              setSlow(!slow);
            }}
          />
        </ButtonRow>
        <ToggleBox label="Velocity phasor and spiral" checked={layers.velocity} onChange={(velocity) => setLayers({ ...layers, velocity })} />
        <ToggleBox label="Acceleration phasor and spiral" checked={layers.acceleration} onChange={(acceleration) => setLayers({ ...layers, acceleration })} />
        <ToggleBox label="Mass on a spring" checked={layers.mass} onChange={(mass) => setLayers({ ...layers, mass })} />
        <ToggleBox label="Shadows: x on the wall, v on the floor" checked={layers.shadows} onChange={(shadows) => setLayers({ ...layers, shadows })} />
        <ToggleBox label="Grid" checked={layers.grid} onChange={(grid) => setLayers({ ...layers, grid })} />
        <MechReadout lines={readoutLines(p, run.current)} />
      </ControlBar>
    </div>
  );
};
