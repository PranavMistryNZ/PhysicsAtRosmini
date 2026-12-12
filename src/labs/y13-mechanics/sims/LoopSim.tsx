import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { drawGrip } from '../../../simulation/grip';
import { palette } from '../../../simulation/palette';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { advance, challengeFeedback, heightAt, loopWorking, MAX_DROP_RATIO, MIN_DROP, newRun, outcomeLine, predictionVerdict, speedAt, supportForce, type LoopParams, type LoopPrediction, type LoopRun } from './loop';
import { pointerPoint } from './canvasPointer';
import { drawInspect, NET_COLOUR } from './LoopSim.inspect';
import { angleOnLoop, CAR_LIFT, drawCar, drawSideText, drawTrack, kilonewtons, LEVEL_COLOUR, pixelsPerNewton, sceneOf, spotAt, tipLabel, type Scene, type Spot } from './LoopSim.scene';
import { pointWorking } from './loopPoint';
import { ActionButton, ButtonRow, MechReadout, ToggleBox } from './MechControls';
import { circle, G0, plain } from './mechCommon';

type LoopMode = 'run' | 'inspect';

const DEFAULTS: LoopParams = { h: 9.4, r: 4, m: 400 };
const MODES = [
  ['run', 'Run the car'],
  ['inspect', 'Inspect forces round the loop'],
] as const;
const LEGEND = [
  { color: palette.red, label: 'Weight, Fw = mg' },
  { color: palette.cyan, label: 'Normal force from the track, FN' },
];
const INSPECT_LEGEND = [...LEGEND, { color: palette.red, label: 'Parts of the weight along the radius and along the track (dashed)' }, { color: NET_COLOUR, label: 'Resultant toward the centre, mv²/r' }];
/** Angles in degrees, as text so the angle now can be the pressed choice. */
const PLACES = [
  ['0', 'Bottom'],
  ['90', 'Side'],
  ['180', 'Top'],
] as const;
const RUN_HEIGHT = { wide: 400, narrow: 560 };
/** On a narrow canvas the working runs under the loop, so it needs more room. */
const INSPECT_HEIGHT = { wide: 400, narrow: 660 };
const GRAB_PIXELS = 34;
const SNAP = 0.1;
const ANGLE_SNAP_DEGREES = 5;
const LAST_ANGLE_DEGREES = 355;
const RADIANS_PER_DEGREE = Math.PI / 180;
/** How far up the ramp the grip sits from the car, clear of the force arrows. */
const GRIP_LIFT = 32;
const DIMENSION_X = 14;

const drawForces = (context: CanvasRenderingContext2D, p: LoopParams, run: LoopRun, spot: Spot, centre: { x: number; y: number }) => {
  const weight = p.m * G0;
  const scale = pixelsPerNewton(p);
  const weightX = centre.x + 8;
  arrow(context, weightX, centre.y, weightX, centre.y + weight * scale, palette.red, 2.6);
  plain(context, `Fw = ${kilonewtons(weight)}`, weightX + 8, centre.y + weight * scale + 6, palette.red, 11, 'left', 'middle');
  if (run.free) return;

  const normal = supportForce(p, run.u);
  const tipX = centre.x - 8 + spot.nx * normal * scale;
  const tipY = centre.y + spot.ny * normal * scale;
  arrow(context, centre.x - 8, centre.y, tipX, tipY, palette.cyan, 2.6);
  tipLabel(context, `FN = ${kilonewtons(normal)}`, tipX, tipY, spot.nx, spot.ny, palette.cyan);
};

const draw = ({ context, width, height }: CanvasFrame, run: LoopRun, p: LoopParams, sceneOut: { current: Scene }) => {
  clear(context, width, height);
  const scene = sceneOf(width, height, p);
  sceneOut.current = scene;
  const { scale, cx, gy, radius } = scene;
  const loopCentreY = gy - radius;
  drawTrack(context, scene, true);

  const { free } = run;
  const spot = spotAt(scene, p, run.u);
  if (free) {
    const x = cx + free.x * scale;
    const y = loopCentreY - free.y * scale;
    free.trail.forEach(([tx, ty]) => circle(context, cx + tx * scale, loopCentreY - ty * scale, 1.6, palette.yellow));
    drawCar(context, x, y + CAR_LIFT, 0);
    drawForces(context, p, run, spot, { x, y });
  } else {
    drawCar(context, spot.x, spot.y, spot.tilt);
    const centre = { x: spot.x + spot.nx * CAR_LIFT, y: spot.y + spot.ny * CAR_LIFT };
    drawForces(context, p, run, spot, centre);
    if (!run.isReleased) {
      line(context, DIMENSION_X, spot.y, cx + radius * 1.1, spot.y, LEVEL_COLOUR, 1.2, [5, 5]);
      line(context, DIMENSION_X, gy, DIMENSION_X, spot.y, palette.orange, 2);
      plain(context, `h = ${fixed(p.h, 1)} m`, DIMENSION_X + 8, (gy + spot.y) / 2, palette.orange, 11, 'left', 'middle');
      drawGrip(context, spot.x - Math.cos(spot.tilt) * GRIP_LIFT, spot.y - Math.sin(spot.tilt) * GRIP_LIFT);
    }
  }

  const speed = free ? Math.hypot(free.vx, free.vy) : speedAt(p, run.u);
  const normal = free ? 0 : supportForce(p, run.u);
  const heightNow = free ? free.y + p.r : heightAt(p, run.u);
  const lines = [
    { text: `speed v = ${fixed(speed, 1)} m s⁻¹`, color: palette.yellow },
    { text: `FN = ${kilonewtons(normal)} = ${fixed(normal / (p.m * G0), 2)} mg`, color: palette.cyan },
    { text: `Fw = mg = ${kilonewtons(p.m * G0)}`, color: palette.red },
    { text: `height above the ground = ${fixed(heightNow, 1)} m`, color: palette.muted },
    ...(free ? [{ text: 'The car has left the track', color: palette.red }] : []),
  ];
  drawSideText(context, scene, height, lines, run.isReleased ? undefined : 'Drag the car up the ramp to set the drop height h');
};

const clampDrop = (h: number, r: number) => Math.min(MAX_DROP_RATIO * r, Math.max(MIN_DROP, h));

const snappedDegrees = (theta: number) => (Math.round(theta / RADIANS_PER_DEGREE / ANGLE_SNAP_DEGREES) * ANGLE_SNAP_DEGREES) % 360;

export const LoopSim = () => {
  const [p, setP] = useState(DEFAULTS);
  const [mode, setMode] = useState<LoopMode>('run');
  const [angleDegrees, setAngleDegrees] = useState(0);
  const [prediction, setPrediction] = useState<LoopPrediction>();
  const [isChallenge, setIsChallenge] = useState(false);
  const [bestDrop, setBestDrop] = useState<number>();
  const run = useRef(newRun(DEFAULTS));
  const scene = useRef<Scene>(sceneOf(800, 400, DEFAULTS));
  const isDragging = useRef(false);
  const [, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);
  const isInspecting = mode === 'inspect';
  const theta = angleDegrees * RADIANS_PER_DEGREE;

  const restart = (next: LoopParams) => {
    if (run.current.isReleased) setPrediction(undefined);
    setP(next);
    run.current = newRun(next);
  };
  const change = (patch: Partial<LoopParams>) => {
    const merged = { ...p, ...patch };
    restart({ ...merged, h: clampDrop(merged.h, merged.r) });
  };
  const recordResult = () => {
    if (isChallenge && run.current.outcome === 'made') setBestDrop((best) => Math.min(best ?? p.h, p.h));
    refresh();
  };

  const isNearCar = (event: PointerEvent<HTMLCanvasElement>) => {
    const [x, y] = pointerPoint(event);
    const spot = spotAt(scene.current, p, run.current.u);

    return Math.hypot(x - spot.x, y - spot.y) < GRAB_PIXELS + GRIP_LIFT / 2;
  };
  const isNearLoop = (event: PointerEvent<HTMLCanvasElement>) => {
    const [x, y] = pointerPoint(event);
    const { cx, gy, radius } = scene.current;

    return Math.abs(Math.hypot(x - cx, y - (gy - radius)) - radius) < GRAB_PIXELS;
  };
  const moveRound = (event: PointerEvent<HTMLCanvasElement>) => {
    const [x, y] = pointerPoint(event);
    setAngleDegrees(snappedDegrees(angleOnLoop(scene.current, x, y)));
  };
  const startDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    const canGrab = isInspecting ? isNearLoop(event) : !run.current.isReleased && isNearCar(event);
    if (!canGrab) return;

    isDragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    if (isInspecting) moveRound(event);
  };
  const moveDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!isDragging.current) return;
    if (isInspecting) {
      moveRound(event);
      return;
    }

    const [, y] = pointerPoint(event);
    const dropMetres = (scene.current.gy - y) / scene.current.scale;
    change({ h: clampDrop(Math.round(dropMetres / SNAP) * SNAP, p.r) });
  };
  const endDrag = () => {
    isDragging.current = false;
  };

  const { outcome, isReleased } = run.current;
  const needsPrediction = !isChallenge && prediction === undefined;
  const readout = !isReleased
    ? [needsPrediction ? 'Drag the car to set the drop height, choose your prediction, then press Release.' : 'Press Release to run the car.']
    : outcome === undefined
      ? ['The car is running.']
      : [
          ...(prediction ? [predictionVerdict(prediction, outcome)] : []),
          outcomeLine(p, outcome),
          ...(isChallenge ? [challengeFeedback(p, outcome), bestDrop === undefined ? 'No successful drop yet.' : `Smallest drop that has got round so far: ${fixed(bestDrop, 2)} m.`] : []),
        ];

  const runControls = (
    <>
      <ToggleBox
        label="Challenge: find the smallest drop height that just gets round"
        checked={isChallenge}
        onChange={(checked) => {
          setIsChallenge(checked);
          setBestDrop(undefined);
          restart(p);
        }}
      />
      {!isChallenge && (
        <ToggleButtonGroup
          exclusive
          size="small"
          value={prediction ?? null}
          aria-label="Your prediction"
          disabled={isReleased}
          sx={{ gridColumn: '1 / -1', flexWrap: 'wrap', justifySelf: 'start' }}
          onChange={(_event, next: LoopPrediction | null) => setPrediction(next ?? undefined)}
        >
          <ToggleButton value="makes">I predict it gets round</ToggleButton>
          <ToggleButton value="falls">I predict it falls off</ToggleButton>
        </ToggleButtonGroup>
      )}
      <ButtonRow>
        <ActionButton
          label="Release"
          isDisabled={isReleased || needsPrediction}
          onClick={() => {
            run.current.isReleased = true;
            refresh();
          }}
        />
        <ActionButton label="Reset" onClick={() => restart(p)} />
      </ButtonRow>
      <MechReadout lines={readout} />
      <WorkingSteps key="run" steps={loopWorking(p)} />
    </>
  );
  const inspectControls = (
    <>
      <SegmentedControl label="Jump to" value={String(angleDegrees)} options={PLACES} onChange={(degrees) => setAngleDegrees(Number(degrees))} />
      <SliderControl label="Angle from the bottom, θ" value={angleDegrees} text={`${angleDegrees}°`} min={0} max={LAST_ANGLE_DEGREES} step={ANGLE_SNAP_DEGREES} onChange={setAngleDegrees} />
    </>
  );

  return (
    <div>
      <SimulationCanvas
        label={
          isInspecting
            ? 'A car held at a point of a vertical loop, dragged round the loop, with its weight, the parts of the weight along the radius and along the track, the normal force and the resultant toward the centre'
            : 'A car on a ramp that is dragged up to set the drop height, then released into a vertical loop, with weight and normal force arrows on the car'
        }
        height={isInspecting ? INSPECT_HEIGHT : RUN_HEIGHT}
        onAdvance={isInspecting ? undefined : (seconds) => advance(run.current, p, seconds)}
        onReadout={recordResult}
        onDraw={(frame) => (isInspecting ? drawInspect(frame, p, theta, scene) : draw(frame, run.current, p, scene))}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      />
      <SimLegend items={isInspecting ? INSPECT_LEGEND : LEGEND} />
      <ControlBar>
        <SegmentedControl
          label="What to do"
          value={mode}
          options={MODES}
          onChange={(next) => {
            setMode(next);
            restart(p);
          }}
        />
        {isInspecting && inspectControls}
        <SliderControl label="Drop height, h" value={p.h} text={`${fixed(p.h, 1)} m`} min={MIN_DROP} max={MAX_DROP_RATIO * p.r} step={SNAP} onChange={(h) => change({ h })} />
        <SliderControl label="Loop radius, r" value={p.r} text={`${fixed(p.r, 1)} m`} min={3} max={12} step={0.5} onChange={(r) => change({ r })} />
        <SliderControl label="Mass of car and riders, m" value={p.m} text={`${p.m} kg`} min={200} max={1000} step={50} onChange={(m) => change({ m })} />
        {isInspecting ? <WorkingSteps key="inspect" steps={pointWorking(p, theta)} /> : runControls}
      </ControlBar>
    </div>
  );
};
