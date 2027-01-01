import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { dragOrbit, makeCamera, nearestView, polyline, spot, type Camera, type SceneBox, type Vec3 } from '../../../simulation/orbitScene';
import { palette } from '../../../simulation/palette';
import { drawRichText, plain } from '../../../simulation/richText';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { advanceEuler, chooseEulerView, EULER_VIEWS, eulerPoint, eulerSpiral, LENGTH_PER_RADIAN, newEulerRun, piMultiple, THETA_MAX, type EulerRun, type EulerView } from './euler';

const VIEW_OPTIONS: readonly (readonly [EulerView, string])[] = [
  ['plane', 'Complex plane'],
  ['im', 'Side: Im = sin θ'],
  ['re', 'Above: Re = cos θ'],
  ['3d', '3D'],
];
const DEGREES = Math.PI / 180;
const QUARTER_TURN_DEGREES = 90;
const HALF_TURN_DEGREES = 180;
const DRAG_THRESHOLD = 4;
const SNAP_DISTANCE = 0.35;
const WALL = 1.45;
const AXIS_REACH = 1.3;
const THETA_END = THETA_MAX * LENGTH_PER_RADIAN;
const RING_POINTS = 72;
const AXIS_COLOR = '#8c97b3';
const RING_COLOR = 'rgba(160,180,230,.25)';
const SHADOW_ALPHA = 0.6;
const TICK = 0.07;
const PI_TICKS = [1, 2, 3, 4] as const;

type Layers = { readonly second: boolean; readonly shadows: boolean; readonly phaseDegrees: number };
type Gesture = { isOrbiting: boolean; x: number; y: number; moved: number };

/** Canvas label for e^(i(theta + phase)), using the short names for a quarter and a half turn. */
const secondName = (phaseDegrees: number) => {
  if (phaseDegrees === QUARTER_TURN_DEGREES) return 'ie^{iθ}';
  if (phaseDegrees === HALF_TURN_DEGREES) return '−e^{iθ}';

  return `e^{i(θ + ${phaseDegrees}°)}`;
};

const label = (context: CanvasRenderingContext2D, camera: Camera, point: Vec3, text: string, color: string, dx = 6, dy = 0) => {
  const [x, y] = camera.project(...point);
  drawRichText(context, text, x + dx, y + dy, color, 13);
};

const ring = (z: number) => Array.from({ length: RING_POINTS + 1 }, (_, i): Vec3 => [Math.cos((i / RING_POINTS) * 2 * Math.PI), Math.sin((i / RING_POINTS) * 2 * Math.PI), z]);

const drawAxes = (context: CanvasRenderingContext2D, camera: Camera, run: EulerRun) => {
  polyline(context, camera, ring(0), RING_COLOR, 1.2);
  polyline(context, camera, [[0, 0, 0], [0, 0, THETA_END + 0.4]], AXIS_COLOR, 1.6);
  polyline(context, camera, [[-AXIS_REACH, 0, 0], [AXIS_REACH, 0, 0]], AXIS_COLOR, 1.2);
  polyline(context, camera, [[0, -AXIS_REACH, 0], [0, AXIS_REACH, 0]], AXIS_COLOR, 1.2);
  if (run.view !== 'im') label(context, camera, [AXIS_REACH, 0, 0], 'Re', palette.muted);
  if (run.view !== 're') label(context, camera, [0, AXIS_REACH, 0], 'Im', palette.muted);
  // End on, the theta axis is a point, so its labels would pile up at the centre.
  if (run.view === 'plane') return;

  label(context, camera, [0, 0, THETA_END + 0.4], 'θ (rad)', palette.muted);
  PI_TICKS.forEach((multiple) => {
    const z = multiple * Math.PI * LENGTH_PER_RADIAN;
    polyline(context, camera, [[0, -TICK, z], [0, TICK, z]], AXIS_COLOR, 1.4);
    label(context, camera, [0, 0, z], plain(multiple === 1 ? 'π' : `${multiple}π`), palette.muted, 0, 16);
  });
};

/** Im on the back wall (the sine graph) and Re on the floor (the cosine graph). */
const drawShadows = (context: CanvasRenderingContext2D, camera: Camera, spiral: readonly Vec3[], tip: Vec3) => {
  const [re, im, z] = tip;
  context.setLineDash([4, 4]);
  polyline(context, camera, [tip, [WALL, im, z]], palette.orange, 1.2, SHADOW_ALPHA);
  polyline(context, camera, [tip, [re, -WALL, z]], palette.cyan, 1.2, SHADOW_ALPHA);
  context.setLineDash([]);

  polyline(context, camera, [[WALL, 0, 0], [WALL, 0, THETA_END]], AXIS_COLOR, 1, SHADOW_ALPHA);
  polyline(context, camera, [[WALL, -1, 0], [WALL, 1, 0]], AXIS_COLOR, 1, SHADOW_ALPHA);
  polyline(context, camera, spiral.map(([, y, pz]): Vec3 => [WALL, y, pz]), palette.orange, 2, SHADOW_ALPHA);
  spot(context, camera, [WALL, im, z], 4, palette.orange, SHADOW_ALPHA);
  label(context, camera, [WALL, 1, 0], 'sin θ', palette.orange, 4, -8);

  polyline(context, camera, [[0, -WALL, 0], [0, -WALL, THETA_END]], AXIS_COLOR, 1, SHADOW_ALPHA);
  polyline(context, camera, [[-1, -WALL, 0], [1, -WALL, 0]], AXIS_COLOR, 1, SHADOW_ALPHA);
  polyline(context, camera, spiral.map(([x, , pz]): Vec3 => [x, -WALL, pz]), palette.cyan, 2, SHADOW_ALPHA);
  spot(context, camera, [re, -WALL, z], 4, palette.cyan, SHADOW_ALPHA);
  label(context, camera, [0, -WALL, THETA_END], 'cos θ', palette.cyan);
};

const drawPhasor = (context: CanvasRenderingContext2D, camera: Camera, tip: Vec3, color: string, name: string) => {
  const [ax, ay] = camera.project(0, 0, tip[2]);
  const [tx, ty] = camera.project(...tip);
  arrow(context, ax, ay, tx, ty, color, 3);
  spot(context, camera, tip, 5, color);
  drawRichText(context, name, tx + 9, ty - 10, color, 15);
};

const draw = ({ context, width, height }: CanvasFrame, run: EulerRun, layers: Layers) => {
  clear(context, width, height);
  const box: SceneBox = [-WALL, WALL, -WALL, WALL, -0.3, THETA_END + 0.5];
  const camera = makeCamera(run, width, height, box);
  const phase = layers.phaseDegrees * DEGREES;
  const spiral = eulerSpiral(run.theta, 0);
  const tip = eulerPoint(run.theta, 0);

  // Side on or from above, a shadow lies exactly on the spiral's own outline, so it only adds clutter.
  const isFlatGraph = run.view === 'im' || run.view === 're';

  drawAxes(context, camera, run);
  if (layers.shadows && !isFlatGraph) drawShadows(context, camera, spiral, tip);
  polyline(context, camera, ring(tip[2]), RING_COLOR, 1.4);
  if (layers.second) polyline(context, camera, eulerSpiral(run.theta, phase), palette.green, 2, 0.85);
  polyline(context, camera, spiral, palette.orange, 2.6);
  if (layers.second) drawPhasor(context, camera, eulerPoint(run.theta, phase), palette.green, secondName(layers.phaseDegrees));
  drawPhasor(context, camera, tip, palette.orange, 'e^{iθ}');
};

const complex = (re: number, im: number) => `${fixed(re, 2)} ${im < 0 ? '−' : '+'} ${fixed(Math.abs(im), 2)}i`;

export const EulerSpiralSim = () => {
  const [layers, setLayers] = useState<Layers>({ second: true, shadows: true, phaseDegrees: QUARTER_TURN_DEGREES });
  const [playing, setPlaying] = useState(true);
  const [slow, setSlow] = useState(false);
  const [view, setView] = useState<EulerView | 'free'>('3d');
  const run = useRef(newEulerRun());
  const gesture = useRef<Gesture>({ isOrbiting: false, x: 0, y: 0, moved: 0 });
  const [, setTick] = useState(0);

  const choose = (next: EulerView | 'free') => {
    if (next === 'free') return;

    chooseEulerView(run.current, next);
    setView(next);
  };
  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    gesture.current = { isOrbiting: true, x: event.clientX, y: event.clientY, moved: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const g = gesture.current;
    if (!g.isOrbiting) return;

    const dx = event.clientX - g.x;
    const dy = event.clientY - g.y;
    Object.assign(g, { x: event.clientX, y: event.clientY, moved: g.moved + Math.abs(dx) + Math.abs(dy) });
    if (g.moved <= DRAG_THRESHOLD) return;

    dragOrbit(run.current, dx, dy);
    run.current.view = 'free';
    setView('free');
  };
  const onPointerUp = () => {
    const g = gesture.current;
    const near = g.moved > DRAG_THRESHOLD ? nearestView(run.current, EULER_VIEWS, SNAP_DISTANCE) : undefined;
    if (near) choose(near);
    g.isOrbiting = false;
  };

  const { theta } = run.current;
  const phase = layers.phaseDegrees * DEGREES;
  const [re, im] = eulerPoint(theta, 0);
  const [secondRe, secondIm] = eulerPoint(theta, phase);

  return (
    <div>
      <SimulationCanvas
        label="The spiral traced by e to the i theta as theta grows along an axis, with its sine shadow on the back wall, its cosine shadow on the floor, and a second spiral a set phase ahead"
        height={{ wide: 560, narrow: 400 }}
        onAdvance={(seconds) => advanceEuler(run.current, seconds)}
        onReadout={() => setTick((n) => n + 1)}
        onDraw={(frame) => draw(frame, run.current, layers)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (gesture.current.isOrbiting = false)}
      />
      <SimLegend
        items={[
          { color: palette.orange, label: 'e^(iθ) and its sin θ shadow' },
          { color: palette.cyan, label: 'cos θ shadow' },
          ...(layers.second ? [{ color: palette.green, label: `Second spiral, ${layers.phaseDegrees}° ahead` }] : []),
        ]}
      />
      <ControlBar>
        <SegmentedControl<EulerView | 'free'> label="View" value={view} options={VIEW_OPTIONS} onChange={choose} />
        <div>
          <Button
            variant="contained"
            onClick={() => {
              run.current.playing = !playing;
              setPlaying(!playing);
            }}
          >
            {playing ? 'Pause' : 'Play'}
          </Button>{' '}
          <Button variant="outlined" onClick={() => (run.current.theta = 0)}>
            Start again
          </Button>{' '}
          <Button
            variant="outlined"
            onClick={() => {
              run.current.slow = !slow;
              setSlow(!slow);
            }}
          >
            Slow motion: {slow ? 'on' : 'off'}
          </Button>
        </div>
        <FormControlLabel control={<Checkbox checked={layers.second} onChange={(_, second) => setLayers({ ...layers, second })} />} label="Second spiral" />
        <FormControlLabel control={<Checkbox checked={layers.shadows} onChange={(_, shadows) => setLayers({ ...layers, shadows })} />} label="Shadows: sin θ on the wall, cos θ on the floor" />
        <SliderControl
          label="Second spiral ahead by"
          value={layers.phaseDegrees}
          text={`${layers.phaseDegrees}°`}
          min={0}
          max={HALF_TURN_DEGREES}
          step={15}
          isDisabled={!layers.second}
          onChange={(phaseDegrees) => setLayers({ ...layers, phaseDegrees })}
        />
        <Readout>
          θ = {piMultiple(theta)} rad
          <br />
          e<sup>iθ</sup> = cos θ + i sin θ = {complex(re, im)}
          {layers.second && (
            <>
              <br />
              Second spiral = {complex(secondRe, secondIm)}
            </>
          )}
        </Readout>
      </ControlBar>
    </div>
  );
};
