import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { drawGrip } from '../../../simulation/grip';
import { palette } from '../../../simulation/palette';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { pointerPoint } from './canvasPointer';
import { ActionButton, ButtonRow, MechReadout } from './MechControls';
import { bar, isNarrow, plain, TAU } from './mechCommon';
import { drawSkater, handHeight, VIEW_TILT, VIEW_UPRIGHT } from './SpinSim.skater';
import { advance, angularMomentumOf, inertiaAt, kineticAt, MAX_REACH, MIN_REACH, newRun, omegaAt, skaterWorking, type SkaterParams, type SkaterRun } from './spin';

const DEFAULTS: SkaterParams = { startRevs: 1, hasWeights: false };
const WEIGHT_OPTIONS = [
  ['empty', 'Empty hands'],
  ['weights', 'Holding 2 kg weights'],
] as const;
const SKATER_HEIGHT = 1.8;
const ICE = '#1b2740';
const ICE_EDGE = '#3a4a6c';
const GRAB_PX = 18;

type Geometry = { cx: number; railY: number; s: number };

const readoutLines = (run: SkaterRun, p: SkaterParams) => {
  const omega = omegaAt(run.reach, p);

  return [
    `Hands **${fixed(run.reach, 2)} m** from the axis: $I$ = **${fixed(inertiaAt(run.reach, p), 2)} kg m²**, $\\omega$ = **${fixed(omega, 2)} rad s⁻¹** = ${fixed(omega / TAU, 2)} turns per second.`,
    `$L = I\\omega$ = **${fixed(angularMomentumOf(p), 2)} kg m² s⁻¹** (the same at every reach), $E_{k}$ = $\\tfrac{1}{2}I\\omega^{2}$ = **${fixed(kineticAt(run.reach, p), 1)} J** (${fixed(kineticAt(MAX_REACH, p), 1)} J with the arms out).`,
  ];
};

const drawScene = (context: CanvasRenderingContext2D, cx: number, iceY: number, s: number, run: SkaterRun, p: SkaterParams) => {
  const iceRadius = (MAX_REACH + 0.15) * s;
  context.beginPath();
  context.ellipse(cx, iceY, iceRadius, iceRadius * VIEW_TILT, 0, 0, TAU);
  context.fillStyle = ICE;
  context.fill();
  context.strokeStyle = ICE_EDGE;
  context.lineWidth = 1.5;
  context.stroke();
  line(context, cx, iceY + 8, cx, iceY - (SKATER_HEIGHT + 0.12) * s, palette.muted, 1, [3, 4]);

  // The circle the hands sweep, split so its near half is drawn over the skater.
  const handY = iceY - handHeight(run.reach) * s * VIEW_UPRIGHT;
  const sweep = (start: number, end: number) => {
    context.beginPath();
    context.ellipse(cx, handY, run.reach * s, run.reach * s * VIEW_TILT, 0, start, end);
    context.strokeStyle = palette.muted;
    context.lineWidth = 1;
    context.setLineDash([4, 5]);
    context.stroke();
    context.setLineDash([]);
  };
  sweep(Math.PI, TAU);
  drawSkater(context, cx, iceY, s, run.turn, run.reach, p.hasWeights);
  sweep(0, Math.PI);
};

/** The reach rail under the ice: its grip sits at the hands' target distance from the axis. */
const drawRail = (context: CanvasRenderingContext2D, { cx, railY, s }: Geometry, run: SkaterRun) => {
  line(context, cx + MIN_REACH * s, railY, cx + MAX_REACH * s, railY, ICE_EDGE, 4);
  plain(context, 'in', cx + MIN_REACH * s, railY + 18, palette.muted, 11, 'center');
  plain(context, 'out', cx + MAX_REACH * s, railY + 18, palette.muted, 11, 'center');
  plain(context, 'hands from the axis (drag)', cx + MIN_REACH * s - 12, railY + 4, palette.muted, 11, 'right');
  drawGrip(context, cx + run.target * s, railY);
};

const drawBars = (context: CanvasRenderingContext2D, frame: CanvasFrame, run: SkaterRun, p: SkaterParams, sceneWidth: number) => {
  const { width, height } = frame;
  const narrow = isNarrow(width);
  const bx = narrow ? 20 : sceneWidth + 20;
  const by = narrow ? 360 : 50;
  const bw = narrow ? (width - 40) / 4 - 14 : Math.min(56, (width - sceneWidth - 40) / 4 - 14);
  const bh = narrow ? height - by - 40 : height - 120;
  const most = { inertia: inertiaAt(MAX_REACH, p), omega: omegaAt(MIN_REACH, p), kinetic: kineticAt(MIN_REACH, p) };
  const ratio = (now: number, out: number) => `${fixed(now / out, 2)}×`;
  const inertia = inertiaAt(run.reach, p);
  const omega = omegaAt(run.reach, p);
  const kinetic = kineticAt(run.reach, p);
  const items = [
    { label: '​I', fraction: inertia / most.inertia, value: ratio(inertia, most.inertia), color: palette.cyan },
    { label: 'ω', fraction: omega / most.omega, value: ratio(omega, omegaAt(MAX_REACH, p)), color: palette.yellow },
    { label: 'L', fraction: 1, value: '1×', color: palette.green },
    { label: 'E_k', fraction: kinetic / most.kinetic, value: ratio(kinetic, kineticAt(MAX_REACH, p)), color: palette.red },
  ];
  items.forEach((item, k) => bar(context, bx + k * (bw + 14), by, bw, bh, item.fraction, item.color, item.label, item.value));
  plain(context, 'compared with arms out', bx, by - 24, palette.muted, 11);
};

const draw = (frame: CanvasFrame, run: SkaterRun, p: SkaterParams): Geometry => {
  const { context, width, height } = frame;
  clear(context, width, height);
  const narrow = isNarrow(width);
  const sceneWidth = narrow ? width : width * 0.55;
  const sceneHeight = narrow ? 320 : height;
  const s = Math.min((sceneWidth / 2 - 30) / (MAX_REACH + 0.15), (sceneHeight - 90) / SKATER_HEIGHT);
  const cx = sceneWidth / 2;
  const iceY = sceneHeight - 60;
  const geometry = { cx, railY: iceY + 38, s };

  drawScene(context, cx, iceY, s, run, p);
  drawRail(context, geometry, run);
  plain(context, 'ice friction ignored: no external torque', 10, 18, palette.muted, 11);
  drawBars(context, frame, run, p, sceneWidth);

  return geometry;
};

export const SpinSim = () => {
  const [params, setParams] = useState(DEFAULTS);
  const run = useRef(newRun());
  const geometry = useRef<Geometry>({ cx: 0, railY: 0, s: 1 });
  const isDragging = useRef(false);
  const [, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);

  const reachTo = (target: number) => {
    run.current.target = Math.min(MAX_REACH, Math.max(MIN_REACH, target));
    refresh();
  };
  const reachAt = (event: PointerEvent<HTMLCanvasElement>) => {
    const [x] = pointerPoint(event);
    const { cx, s } = geometry.current;

    return (x - cx) / s;
  };
  const startDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    const [x, y] = pointerPoint(event);
    const { cx, railY, s } = geometry.current;
    if (Math.hypot(x - (cx + run.current.target * s), y - railY) > GRAB_PX) return;

    isDragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const moveDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    if (isDragging.current) reachTo(reachAt(event));
  };
  const endDrag = () => {
    isDragging.current = false;
  };

  return (
    <div>
      <SimulationCanvas
        label="A skater spinning on the ice with arms that move in and out, a handle to set how far the hands are from the axis, and bars comparing I, omega, L and kinetic energy with the arms out"
        height={{ wide: 380, narrow: 620 }}
        onAdvance={(seconds) => advance(run.current, params, seconds)}
        onReadout={refresh}
        onDraw={(frame) => {
          geometry.current = draw(frame, run.current, params);
        }}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      />
      <ControlBar>
        <ButtonRow>
          <ActionButton label="Arms out" onClick={() => reachTo(MAX_REACH)} />
          <ActionButton label="Arms in" onClick={() => reachTo(MIN_REACH)} />
        </ButtonRow>
        <SliderControl label="Hands from the axis, r" value={run.current.target} text={`${fixed(run.current.target, 2)} m`} min={MIN_REACH} max={MAX_REACH} step={0.01} onChange={reachTo} />
        <SliderControl label="Spin with the arms out" value={params.startRevs} text={`${fixed(params.startRevs, 1)} turns per second`} min={0.5} max={2} step={0.1} onChange={(startRevs) => setParams({ ...params, startRevs })} />
        <SegmentedControl label="Hands" value={params.hasWeights ? 'weights' : 'empty'} options={WEIGHT_OPTIONS} onChange={(choice) => setParams({ ...params, hasWeights: choice === 'weights' })} />
        <MechReadout lines={readoutLines(run.current, params)} />
        <WorkingSteps steps={skaterWorking(run.current.reach, params)} />
      </ControlBar>
    </div>
  );
};
