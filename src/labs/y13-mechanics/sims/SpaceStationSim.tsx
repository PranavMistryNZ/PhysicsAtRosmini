import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { drawGrip } from '../../../simulation/grip';
import { palette } from '../../../simulation/palette';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { pointerPoint } from './canvasPointer';
import { G0 } from './mechCommon';
import { ActionButton, ButtonRow, MechReadout, ToggleBox } from './MechControls';
import { bar, circle, isNarrow, plain, TAU } from './mechCommon';
import { ANGULAR_MOMENTUM, apparentGravity, CREW_COUNT, FULL_RADIUS, inertiaOf, initialStation, kineticOf, omegaOf, START_OMEGA, stationWorking, turn, withRadius, type Station } from './station';

const LEGEND = [
  { color: palette.orange, label: 'Crew (drag along a spoke)' },
  { color: palette.green, label: 'Astronaut (drag along a spoke)' },
  { color: palette.cyan, label: 'Ring on spokes' },
];
const SPOKES = 6;
const GRAB_PX = 16;
const ASTRONAUT = CREW_COUNT;
const ASTRONAUT_OFFSET = TAU / 8;
const MOST_SPEED_UP = 4;
const MOST_GRAVITY = 2;

type Layout = { readonly cx: number; readonly cy: number; readonly s: number };

const angleOf = (item: number, turned: number) => turned + (item === ASTRONAUT ? ASTRONAUT_OFFSET : (item * TAU) / CREW_COUNT);

const radiusOfItem = (station: Station, item: number) => (item === ASTRONAUT ? station.astronaut : (station.crew[item] ?? 0));

const placeOf = ({ cx, cy, s }: Layout, station: Station, item: number, turned: number): readonly [number, number] => {
  const angle = angleOf(item, turned);
  const radius = radiusOfItem(station, item) * s;

  return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
};

const withItemRadius = (station: Station, item: number, radius: number): Station =>
  item === ASTRONAUT ? { ...station, astronaut: radius } : { ...station, crew: station.crew.map((r, i) => (i === item ? radius : r)) };

const readoutLines = (station: Station) => {
  const omega = omegaOf(station);
  const gravity = apparentGravity(station);

  return [
    `$I$ = **${fixed(inertiaOf(station) / 1e6, 2)} × 10⁶ kg m²**, $L$ = ${fixed(ANGULAR_MOMENTUM / 1e6, 2)} × 10⁶ kg m² s⁻¹ (constant), $\\omega = L/I$ = **${fixed(omega, 3)} rad s⁻¹**.`,
    `$E_{k}$ = **${fixed(kineticOf(station) / 1e6, 3)} × 10⁶ J**. When $I$ changes, $L$ stays and the crew do the work that changes $E_k$.`,
    `Astronaut at ${fixed(station.astronaut, 1)} m: $g'$ = ${station.isWalkingAgainstSpin ? '$(\\omega r - u)^{2}/r$' : '$\\omega^{2}r$'} = **${fixed(gravity, 2)} m s⁻²** = ${fixed(gravity / G0, 2)} of Earth's $g$.`,
  ];
};

const drawStation = ({ context, width, height }: CanvasFrame, station: Station, turned: number): Layout => {
  clear(context, width, height);
  const narrow = isNarrow(width);
  const lw = narrow ? width : width * 0.58;
  const cx = lw / 2;
  const cy = narrow ? 160 : height / 2;
  const s = (narrow ? 130 : Math.min(lw, height) / 2 - 24) / FULL_RADIUS;
  const layout = { cx, cy, s };
  const ring = station.radius * s;

  context.strokeStyle = palette.cyan;
  context.lineWidth = 6;
  context.beginPath();
  context.arc(cx, cy, ring, 0, TAU);
  context.stroke();
  for (let k = 0; k < SPOKES; k++) {
    const a = turned + (k * TAU) / SPOKES;
    line(context, cx, cy, cx + Math.cos(a) * ring, cy + Math.sin(a) * ring, '#4a5878', 2);
  }
  circle(context, cx, cy, 7, '#8a96b0');
  const astronautAngle = angleOf(ASTRONAUT, turned);
  line(context, cx, cy, cx + Math.cos(astronautAngle) * ring, cy + Math.sin(astronautAngle) * ring, palette.green, 4);
  for (let item = 0; item <= ASTRONAUT; item++) {
    const [x, y] = placeOf(layout, station, item, turned);
    const isAstronaut = item === ASTRONAUT;
    circle(context, x, y, isAstronaut ? 9 : 6, isAstronaut ? palette.green : palette.orange);
    drawGrip(context, x, y);
    plain(context, isAstronaut ? 'astronaut' : 'crew', x + 12, y - 12, isAstronaut ? palette.green : palette.orange, 11);
  }
  plain(context, `radius ${fixed(station.radius, 0)} m`, 10, 18, palette.muted, 11);

  const bx = narrow ? 20 : lw + 20;
  const by = narrow ? 340 : 50;
  const bw = narrow ? (width - 60) / 5 - 12 : Math.min(48, (width - lw - 40) / 5 - 12);
  const bh = narrow ? height - by - 50 : height - 130;
  const start = initialStation();
  const items = [
    { label: '​I', fraction: inertiaOf(station) / inertiaOf(start), value: `${fixed(inertiaOf(station) / inertiaOf(start), 2)}×`, color: palette.cyan },
    { label: 'ω', fraction: omegaOf(station) / (MOST_SPEED_UP * START_OMEGA), value: `${fixed(omegaOf(station) / START_OMEGA, 2)}×`, color: palette.yellow },
    { label: 'L', fraction: 1, value: '1×', color: palette.green },
    { label: 'E_k', fraction: kineticOf(station) / (MOST_SPEED_UP * kineticOf(start)), value: `${fixed(kineticOf(station) / kineticOf(start), 2)}×`, color: palette.red },
    { label: "g'", fraction: apparentGravity(station) / (MOST_GRAVITY * G0), value: `${fixed(apparentGravity(station) / G0, 2)} g`, color: palette.orange },
  ];
  items.forEach((item, k) => bar(context, bx + k * (bw + 12), by, bw, bh, item.fraction, item.color, item.label, item.value));

  return layout;
};

export const SpaceStationSim = () => {
  const [station, setStation] = useState(initialStation);
  const angle = useRef(0);
  const layout = useRef<Layout>({ cx: 0, cy: 0, s: 1 });
  const dragging = useRef<number | undefined>(undefined);
  const [, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);
  const isHalved = station.radius < FULL_RADIUS;

  const startDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    const [x, y] = pointerPoint(event);
    const distances = Array.from({ length: ASTRONAUT + 1 }, (_, item) => {
      const [ix, iy] = placeOf(layout.current, station, item, angle.current);

      return Math.hypot(x - ix, y - iy);
    });
    const nearest = distances.indexOf(Math.min(...distances));
    if ((distances[nearest] ?? Infinity) > GRAB_PX) return;

    dragging.current = nearest;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const moveDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    if (dragging.current === undefined) return;

    const [x, y] = pointerPoint(event);
    const { cx, cy, s } = layout.current;
    const radius = Math.max(0, Math.min(station.radius, Math.hypot(x - cx, y - cy) / s));
    setStation(withItemRadius(station, dragging.current, radius));
  };
  const endDrag = () => {
    dragging.current = undefined;
  };
  const crewAverage = station.crew.reduce((sum, r) => sum + r, 0) / CREW_COUNT;

  return (
    <div>
      <SimulationCanvas
        label="A spinning space station: a ring on spokes with four crew and an astronaut who can be dragged along spokes, with bars for rotational inertia, angular velocity, angular momentum, kinetic energy and apparent gravity"
        height={{ wide: 400, narrow: 560 }}
        onAdvance={(seconds) => {
          angle.current = turn(angle.current, station, seconds);
        }}
        onReadout={refresh}
        onDraw={(frame) => {
          layout.current = drawStation(frame, station, angle.current);
        }}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SliderControl label="All four crew, distance from the axis" value={crewAverage} text={`${fixed(crewAverage, 1)} m`} min={0} max={station.radius} step={0.5} onChange={(r) => setStation({ ...station, crew: station.crew.map(() => r) })} />
        <SliderControl label="Astronaut, distance from the axis" value={station.astronaut} text={`${fixed(station.astronaut, 1)} m`} min={0} max={station.radius} step={0.5} onChange={(astronaut) => setStation({ ...station, astronaut })} />
        <ToggleBox label="Astronaut walks against the spin (1.5 m s⁻¹)" checked={station.isWalkingAgainstSpin} onChange={(isWalkingAgainstSpin) => setStation({ ...station, isWalkingAgainstSpin })} />
        <ButtonRow>
          <ActionButton label={isHalved ? 'Restore the full radius' : 'Halve the radius'} onClick={() => setStation(withRadius(station, isHalved ? FULL_RADIUS : station.radius / 2))} />
          <ActionButton label="Reset" onClick={() => setStation(initialStation())} />
        </ButtonRow>
        <MechReadout lines={readoutLines(station)} />
        <WorkingSteps steps={stationWorking(station)} />
      </ControlBar>
    </div>
  );
};
