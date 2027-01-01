import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, SliderControl } from '../../../simulation/controls';
import { clear, path, plotFrame } from '../../../simulation/drawing';
import { fixed, nice, sci, superscript } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { pointerPoint } from './canvasPointer';
import { ActionButton, ButtonRow, MechReadout, ToggleBox } from './MechControls';
import { DEFAULT_VIEW, groundPoint, orbitPoint, project, sliderOfRing, type GlobeView } from './globe';
import { circle, isNarrow, plain, TAU } from './mechCommon';
import { drawGlobe, globeScale, TRACK_COLOR, type Flight, type GlobeArea } from './OrbitSim.globe';
import {
  addPoint,
  DEFAULT_SLIDER,
  EARTH_SPIN,
  formatClock,
  formatDistance,
  formatPeriod,
  geostationaryLines,
  gravityOn,
  heightOf,
  INCLINATION,
  keplerGradient,
  MAX_MASS,
  MIN_MASS,
  orbitOf,
  orbitWorking,
  pointOf,
  speedUpLabel,
  speedUpOf,
  type OrbitPoint,
  type OrbitSetup,
} from './orbit';

const LEGEND = [
  { color: palette.yellow, label: 'Satellite velocity' },
  { color: palette.red, label: 'Gravitational force (= centripetal force)' },
  { color: palette.orange, label: 'Ground marker on the equator' },
  { color: TRACK_COLOR, label: 'Ground track' },
  { color: palette.cyan, label: 'T\u00B2-r\u00B3 points' },
];
/** A small Earth stays grabbable for turning. */
const MIN_SPIN_GRAB_PX = 36;
const MIN_RING_FRACTION = 0.3;
const NARROW_SPACE_HEIGHT = 340;
const NARROW_CENTRE_Y = 170;
const NARROW_MAX_RADIUS = 158;
const DRAG_RADIANS_PER_PIXEL = 0.008;
const MAX_PITCH = (80 * Math.PI) / 180;
const SPIN_OPTIONS: [string, string][] = [
  ['with', "With Earth's spin"],
  ['against', "Against Earth's spin"],
];
const PLANE_OPTIONS: [string, string][] = [
  ['equator', 'Over the equator'],
  ['inclined', 'Inclined orbit'],
];

/** A drag that began on the Earth turns it; one that began beside it sets the orbit height. */
type Drag = { readonly kind: 'spin'; readonly x: number; readonly y: number } | { readonly kind: 'height' };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const readoutLines = (setup: OrbitSetup) => {
  const { r, v, T } = orbitOf(heightOf(setup.slider));

  return [
    `Orbit radius $r$ = Earth's radius + height = ${formatDistance(r)}. Speed $v = \\sqrt{GM/r}$ = **${fixed(v / 1000, 2)} km s\u207B\u00B9**. Period $T$ = **${formatPeriod(T)}**.`,
    `Gravity on the ${setup.mass} kg satellite = ${sci(gravityOn(setup.mass, r), 3)} N. Change the mass: the speed does not change.`,
  ];
};

const drawGraph = (context: CanvasRenderingContext2D, area: { x: number; y: number; width: number; height: number }, setup: OrbitSetup, points: readonly OrbitPoint[]) => {
  const { r, T } = orbitOf(heightOf(setup.slider));
  const xMax = nice(Math.max(...points.map((q) => q.x), r ** 3) * 1.05);
  const yMax = nice(Math.max(...points.map((q) => q.y), T ** 2) * 1.05);
  const ex = Math.floor(Math.log10(xMax));
  const ey = Math.floor(Math.log10(yMax));
  const { toX, toY } = plotFrame(context, area, { xMin: 0, xMax, yMin: 0, yMax }, { y: `\u200bT\u00B2 (\u00D710${superscript(ey)} s\u00B2)`, x: `\u200br\u00B3 (\u00D710${superscript(ex)} m\u00B3)`, formatY: (v) => fixed(v / Math.pow(10, ey), 1), formatX: (v) => fixed(v / Math.pow(10, ex), 1) });
  path(context, [[0, 0], [xMax, keplerGradient() * xMax]], toX, toY, palette.green, 1.4);
  plain(context, 'gradient 4\u03C0\u00B2/GM', area.x + area.width - 4, area.y + 14, palette.green, 10, 'right');
  points.forEach((q) => q.y <= yMax && circle(context, toX(q.x), toY(q.y), 4.5, q.color));
  context.strokeStyle = palette.yellow;
  context.lineWidth = 2;
  context.beginPath();
  context.arc(toX(r ** 3), toY(T ** 2), 7, 0, TAU);
  context.stroke();
};

const draw = ({ context, width, height }: CanvasFrame, setup: OrbitSetup, flight: Flight, points: readonly OrbitPoint[], view: GlobeView, isTrackShown: boolean, area: { current: GlobeArea }) => {
  clear(context, width, height);
  const narrow = isNarrow(width);
  const laneWidth = narrow ? width : width * 0.5;
  const laneHeight = narrow ? NARROW_SPACE_HEIGHT : height;
  const maxR = narrow ? NARROW_MAX_RADIUS : Math.min(laneWidth, height) / 2 - 18;
  area.current = { cx: laneWidth / 2, cy: narrow ? NARROW_CENTRE_Y : height / 2, maxR, laneWidth, laneHeight };

  drawGlobe(context, area.current, setup, flight, view, isTrackShown);
  plain(context, globeScale(maxR, setup).isEnlarged ? 'Earth drawn larger than scale' : 'Earth and orbit to true scale', 10, 18, palette.muted, 11);
  plain(context, flight.isLaunched ? `Time ${speedUpLabel(flight.speedUp)}   Orbit clock ${formatClock(flight.clock)}` : 'Drag the Earth to turn it. Drag outside it to change the height.', 10, laneHeight - 10, palette.muted, 10);

  const graph = narrow
    ? { x: 50, y: 360, width: width - 70, height: height - 360 - 40 }
    : { x: laneWidth + 50, y: 30, width: width - laneWidth - 70, height: height - 80 };
  drawGraph(context, graph, setup, points);
};

export const OrbitSim = () => {
  const [setup, setSetup] = useState<OrbitSetup>({ slider: DEFAULT_SLIDER, mass: 1000, isWithSpin: true, isEquatorial: true });
  const [points, setPoints] = useState<OrbitPoint[]>([]);
  const [isChallenge, setIsChallenge] = useState(false);
  const [, setTick] = useState(0);
  const flight = useRef<Flight>({ angle: 0, earthTurn: 0, markerLon: 0, clock: 0, speedUp: 1, isLaunched: false });
  const area = useRef<GlobeArea>({ cx: 0, cy: 0, maxR: 1, laneWidth: 0, laneHeight: 0 });
  const [view, setView] = useState<GlobeView>(DEFAULT_VIEW);
  const [isTrackShown, setIsTrackShown] = useState(true);
  const drag = useRef<Drag | undefined>(undefined);
  const refresh = () => setTick((tick) => tick + 1);

  const change = (patch: Partial<OrbitSetup>) => {
    setSetup((old) => ({ ...old, ...patch }));
    flight.current = { ...flight.current, clock: 0, isLaunched: false };
  };
  const launch = () => {
    if (flight.current.isLaunched) return;

    const { T } = orbitOf(heightOf(setup.slider));
    const { angle, earthTurn } = flight.current;
    const below = groundPoint(1, angle, setup.isEquatorial ? 0 : INCLINATION, earthTurn);
    flight.current = { ...flight.current, markerLon: Math.atan2(below[1], below[0]), clock: 0, speedUp: speedUpOf(T), isLaunched: true };
    setPoints((old) => addPoint(old, pointOf(setup, palette.cyan)));
  };

  const startDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    const [x, y] = pointerPoint(event);
    const { cx, cy, maxR, laneWidth, laneHeight } = area.current;
    if (x > laneWidth || y > laneHeight) return;

    const isOnEarth = Math.hypot(x - cx, y - cy) <= Math.max(globeScale(maxR, setup).earthPx, MIN_SPIN_GRAB_PX);
    if (!isOnEarth && flight.current.isLaunched) return;

    drag.current = isOnEarth ? { kind: 'spin', x, y } : { kind: 'height' };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const moveDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    const current = drag.current;
    if (!current) return;

    const [x, y] = pointerPoint(event);
    if (current.kind === 'spin') {
      drag.current = { kind: 'spin', x, y };
      setView(({ yaw, pitch }) => ({ yaw: yaw + (x - current.x) * DRAG_RADIANS_PER_PIXEL, pitch: clamp(pitch + (y - current.y) * DRAG_RADIANS_PER_PIXEL, -MAX_PITCH, MAX_PITCH) }));
      return;
    }

    // The projection is linear in the ring size, so the satellite's screen distance over the ring size is the same at any size.
    const { cx, cy, maxR } = area.current;
    const satellite = project(orbitPoint(1, flight.current.angle, setup.isEquatorial ? 0 : INCLINATION), 0, view);
    const ringFraction = Math.max(MIN_RING_FRACTION, Math.hypot(satellite.x, satellite.y));
    change({ slider: sliderOfRing(maxR, Math.hypot(x - cx, y - cy) / ringFraction) });
  };
  const endDrag = () => {
    drag.current = undefined;
  };

  const advance = (seconds: number) => {
    const current = flight.current;
    if (!current.isLaunched) return;

    const { T } = orbitOf(heightOf(setup.slider));
    const simSeconds = seconds * current.speedUp;
    current.angle += (setup.isWithSpin ? 1 : -1) * (TAU / T) * simSeconds;
    current.earthTurn += EARTH_SPIN * simSeconds;
    current.clock += simSeconds;
  };

  const readout = [
    ...readoutLines(setup),
    ...(flight.current.isLaunched || isChallenge ? geostationaryLines(setup) : []),
    ...(isChallenge && !flight.current.isLaunched ? ['Challenge: make the satellite geostationary. Set the height, the direction and the plane, then launch.'] : []),
  ];
  const planeLabel = setup.isEquatorial ? 'equator' : 'inclined orbit';

  return (
    <div>
      <SimulationCanvas
        label={`A turnable 3D globe of the Earth with a satellite orbiting in ${planeLabel}, beside a graph of period squared against radius cubed`}
        height={{ wide: 600, narrow: 600 }}
        onAdvance={advance}
        onReadout={refresh}
        onDraw={(frame) => draw(frame, setup, flight.current, points, view, isTrackShown, area)}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SliderControl label="Height above the surface" value={setup.slider} text={formatDistance(heightOf(setup.slider))} min={0} max={1} step={0.005} onChange={(slider) => change({ slider })} />
        <SliderControl label="Mass of the satellite" value={setup.mass} text={`${setup.mass} kg`} min={MIN_MASS} max={MAX_MASS} step={100} onChange={(mass) => change({ mass })} />
        <SegmentedControl label="Direction" value={setup.isWithSpin ? 'with' : 'against'} options={SPIN_OPTIONS} onChange={(value) => change({ isWithSpin: value === 'with' })} />
        <SegmentedControl label="Orbit plane" value={setup.isEquatorial ? 'equator' : 'inclined'} options={PLANE_OPTIONS} onChange={(value) => change({ isEquatorial: value === 'equator' })} />
        <ToggleBox label="Challenge: make it geostationary" checked={isChallenge} onChange={setIsChallenge} />
        <ToggleBox label="Show ground track" checked={isTrackShown} onChange={setIsTrackShown} />
        <ButtonRow>
          <ActionButton label="Launch" onClick={launch} />
          <ActionButton label="Reset" onClick={() => change({})} />
          <ActionButton label="Reset view" onClick={() => setView(DEFAULT_VIEW)} />
          <ActionButton label="Clear graph" onClick={() => setPoints([])} />
        </ButtonRow>
        <MechReadout lines={readout} />
        <WorkingSteps steps={orbitWorking(setup)} />
      </ControlBar>
    </div>
  );
};
