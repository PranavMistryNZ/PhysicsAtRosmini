import { arrow } from '../../../simulation/drawing';
import { drawGrip } from '../../../simulation/grip';
import { palette } from '../../../simulation/palette';
import { DEGREES, groundPoint, LAND_RINGS, orbitPoint, project, ringPxOf, unitVector, visibleOutlines, type GlobeView, type Vec3 } from './globe';
import { circle, TAU } from './mechCommon';
import { DAY_SECONDS, EARTH, EARTH_SPIN, heightOf, INCLINATION, orbitOf, type OrbitSetup } from './orbit';

export type Flight = { angle: number; earthTurn: number; markerLon: number; clock: number; speedUp: number; isLaunched: boolean };
/** Where the globe lane is on the canvas, in CSS pixels. maxR is the radius the orbit ring may reach. */
export type GlobeArea = { cx: number; cy: number; maxR: number; laneWidth: number; laneHeight: number };

type ScreenPoint = { x: number; y: number; isFront: boolean };

export const TRACK_COLOR = palette.violet;

const MIN_EARTH_PX = 12;
const ORBIT_SAMPLES = 240;
const GRATICULE_STEP_DEGREES = 30;
const GRATICULE_SAMPLES = 90;
const TRACK_LAPS = 3;
const TRACK_SAMPLES_PER_LAP = 120;
const VELOCITY_ARROW_PX = 44;
const GRAVITY_ARROW_PX = 36;
const ORBIT_STEP = 0.01;
const STAR_COUNT = 60;
const LAND_COLOR = '#3c8f68';
const SEA_LIGHT = '#2d5ba8';
const SEA_DARK = '#102a63';
const GRATICULE_COLOR = 'rgba(191,215,255,0.16)';

/** The ring size follows the slider and Earth is true size against it, drawn larger only when that would make it tiny. */
export const globeScale = (maxR: number, setup: OrbitSetup) => {
  const ringPx = ringPxOf(maxR, setup.slider);
  const trueEarthPx = ringPx / (orbitOf(heightOf(setup.slider)).r / EARTH.R);
  const earthPx = Math.max(MIN_EARTH_PX, trueEarthPx);

  return { earthPx, ringPx, orbitRadius: ringPx / earthPx, isEnlarged: trueEarthPx < MIN_EARTH_PX };
};

const strokeRuns = (context: CanvasRenderingContext2D, points: readonly ScreenPoint[], isWanted: (point: ScreenPoint) => boolean) => {
  let isDrawing = false;
  context.beginPath();
  for (const point of points) {
    if (!isWanted(point)) {
      isDrawing = false;
      continue;
    }

    if (isDrawing) context.lineTo(point.x, point.y);
    else context.moveTo(point.x, point.y);
    isDrawing = true;
  }
  context.stroke();
};

const isFront = ({ isFront }: ScreenPoint) => isFront;
const isHidden = ({ isFront }: ScreenPoint) => !isFront;

/** Unit direction on screen between two points, or undefined when they coincide (looking along the line). */
const directionOnScreen = (from: ScreenPoint, to: { x: number; y: number }) => {
  const length = Math.hypot(to.x - from.x, to.y - from.y);

  return length > 1 ? { x: (to.x - from.x) / length, y: (to.y - from.y) / length } : undefined;
};

export const drawGlobe = (context: CanvasRenderingContext2D, area: GlobeArea, setup: OrbitSetup, flight: Flight, view: GlobeView, isTrackShown: boolean) => {
  const { cx, cy, maxR, laneWidth, laneHeight } = area;
  const { earthPx, orbitRadius } = globeScale(maxR, setup);
  const { T } = orbitOf(heightOf(setup.slider));
  const direction = setup.isWithSpin ? 1 : -1;
  const inclination = setup.isEquatorial ? 0 : INCLINATION;

  const at = (point: Vec3, earthTurn: number): ScreenPoint => {
    const { x, y, isFront } = project(point, earthTurn, view);

    return { x: cx + x * earthPx, y: cy - y * earthPx, isFront };
  };
  const onEarth = (point: Vec3) => at(point, flight.earthTurn);
  const orbitAt = (u: number) => at(orbitPoint(orbitRadius, u, inclination), 0);

  for (let i = 0; i < STAR_COUNT; i++) {
    context.fillStyle = 'rgba(255,255,255,.25)';
    context.fillRect((Math.sin(i * 2.4) * 0.5 + 0.5) * laneWidth, (((i * 37) % 100) / 100) * laneHeight, 1.4, 1.4);
  }

  const orbitRing = Array.from({ length: ORBIT_SAMPLES + 1 }, (_, i) => orbitAt((i / ORBIT_SAMPLES) * TAU));
  context.strokeStyle = palette.yellow;
  context.globalAlpha = 0.3;
  context.lineWidth = 1.4;
  context.setLineDash([3, 4]);
  strokeRuns(context, orbitRing, isHidden);
  context.setLineDash([]);
  context.globalAlpha = 1;

  const sea = context.createRadialGradient(cx - earthPx * 0.35, cy - earthPx * 0.4, earthPx * 0.1, cx, cy, earthPx);
  sea.addColorStop(0, SEA_LIGHT);
  sea.addColorStop(1, SEA_DARK);
  context.fillStyle = sea;
  context.beginPath();
  context.arc(cx, cy, earthPx, 0, TAU);
  context.fill();

  context.save();
  context.clip();

  context.fillStyle = LAND_COLOR;
  for (const ring of LAND_RINGS) {
    for (const outline of visibleOutlines(ring, flight.earthTurn, view)) {
      context.beginPath();
      outline.forEach(({ x, y }) => context.lineTo(cx + x * earthPx, cy - y * earthPx));
      context.fill();
    }
  }

  context.strokeStyle = GRATICULE_COLOR;
  context.lineWidth = 0.8;
  for (let latDegrees = -60; latDegrees <= 60; latDegrees += GRATICULE_STEP_DEGREES) {
    context.setLineDash(latDegrees === 0 ? [4, 4] : []);
    strokeRuns(context, Array.from({ length: GRATICULE_SAMPLES + 1 }, (_, i) => onEarth(unitVector(latDegrees * DEGREES, (i / GRATICULE_SAMPLES) * TAU))), isFront);
  }
  context.setLineDash([]);
  for (let lonDegrees = 0; lonDegrees < 360; lonDegrees += GRATICULE_STEP_DEGREES) {
    strokeRuns(context, Array.from({ length: GRATICULE_SAMPLES + 1 }, (_, i) => onEarth(unitVector((-90 + (i / GRATICULE_SAMPLES) * 180) * DEGREES, lonDegrees * DEGREES))), isFront);
  }
  context.restore();

  context.strokeStyle = 'rgba(140,190,255,0.55)';
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(cx, cy, earthPx, 0, TAU);
  context.stroke();

  const below = groundPoint(1, flight.angle, inclination, flight.earthTurn);

  if (isTrackShown && flight.isLaunched) {
    const span = Math.min(TRACK_LAPS * T, DAY_SECONDS, flight.clock);
    const count = Math.ceil((span / T) * TRACK_SAMPLES_PER_LAP) + 1;
    const track = Array.from({ length: count + 1 }, (_, i) => {
      const secondsAgo = span * (1 - i / count);

      return onEarth(groundPoint(1, flight.angle - direction * (TAU / T) * secondsAgo, inclination, flight.earthTurn - EARTH_SPIN * secondsAgo));
    });
    context.strokeStyle = TRACK_COLOR;
    context.lineWidth = 2;
    strokeRuns(context, track, isFront);

    const spot = onEarth(below);
    if (spot.isFront) circle(context, spot.x, spot.y, 3, TRACK_COLOR);
  }

  context.strokeStyle = palette.yellow;
  context.lineWidth = 1.8;
  strokeRuns(context, orbitRing, isFront);

  const markerLon = flight.isLaunched ? flight.markerLon : Math.atan2(below[1], below[0]);
  const marker = onEarth([Math.cos(markerLon), Math.sin(markerLon), 0]);
  if (marker.isFront) {
    circle(context, marker.x, marker.y, 4, palette.orange);
    context.strokeStyle = palette.orange;
    context.lineWidth = 1.4;
    context.beginPath();
    context.arc(marker.x, marker.y, 7, 0, TAU);
    context.stroke();
  }

  const satellite = orbitAt(flight.angle);
  if (!satellite.isFront) return;

  const velocity = directionOnScreen(satellite, orbitAt(flight.angle + direction * ORBIT_STEP));
  const gravity = directionOnScreen(satellite, { x: cx, y: cy });
  if (velocity) arrow(context, satellite.x, satellite.y, satellite.x + velocity.x * VELOCITY_ARROW_PX, satellite.y + velocity.y * VELOCITY_ARROW_PX, palette.yellow, 2.4);
  if (gravity) arrow(context, satellite.x, satellite.y, satellite.x + gravity.x * GRAVITY_ARROW_PX, satellite.y + gravity.y * GRAVITY_ARROW_PX, palette.red, 2.4);

  context.fillStyle = palette.ink;
  context.fillRect(satellite.x - 4, satellite.y - 4, 8, 8);
  context.fillStyle = palette.cyan;
  context.fillRect(satellite.x - 12, satellite.y - 2, 7, 4);
  context.fillRect(satellite.x + 5, satellite.y - 2, 7, 4);
  if (!flight.isLaunched) drawGrip(context, satellite.x, satellite.y - 20);
};
