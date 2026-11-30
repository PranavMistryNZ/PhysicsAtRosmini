/** A source drives along a road past an observer; the frequency heard depends on the angle to the line of sight. */
export const ROAD_HALF_LENGTH = 300;
export const SOUND_SPEED = 340;
export const MAX_KEPT_TRACES = 4;
export const MIN_TRACE_POINTS = 5;
export const REPEAT_DELAY = 1.6;
const ACCELERATION_START = 0.4;
const ACCELERATION_RANGE = 1.2;
const ACCELERATION_PACE = 0.8;
const RUN_SECONDS = 6;
const COMPARE_STEP = 2;

export const NEAR_DISTANCE = 5;
export const FAR_DISTANCE = 100;

export type GraphSettings = { readonly frequency: number; readonly speed: number; readonly distance: number; readonly isAccelerating: boolean };
export type TracePoint = readonly [number, number];
export type Trace = { readonly points: readonly TracePoint[]; readonly label: string };

/** Source speed at position x: steady, or rising from 0.4 to 1.6 times the slider value along the road. */
export const speedAt = (settings: GraphSettings, x: number) =>
  settings.isAccelerating ? settings.speed * (ACCELERATION_START + (ACCELERATION_RANGE * (x + ROAD_HALF_LENGTH)) / (2 * ROAD_HALF_LENGTH)) : settings.speed;

/** Share of the source velocity directed towards the observer. */
export const cosineAt = (x: number, distance: number) => -x / Math.hypot(x, distance);

export const heardAt = (settings: GraphSettings, x: number, distance = settings.distance) => (settings.frequency * SOUND_SPEED) / (SOUND_SPEED - speedAt(settings, x) * cosineAt(x, distance));

/** How far the source moves in one second of animation, so a run always takes about six seconds. */
export const runRate = (settings: GraphSettings) => ((2 * ROAD_HALF_LENGTH) / (settings.speed * RUN_SECONDS)) * (settings.isAccelerating ? ACCELERATION_PACE : 1);

export const topSpeed = (settings: GraphSettings) => (settings.isAccelerating ? 1.6 : 1) * settings.speed;

export const comparisonTraces = (settings: GraphSettings): readonly Trace[] =>
  [
    { distance: NEAR_DISTANCE, label: `near: D = ${NEAR_DISTANCE} m` },
    { distance: FAR_DISTANCE, label: `far: D = ${FAR_DISTANCE} m` },
  ].map(({ distance, label }) => ({
    label,
    points: Array.from({ length: (2 * ROAD_HALF_LENGTH) / COMPARE_STEP + 1 }, (_, i) => {
      const x = -ROAD_HALF_LENGTH + i * COMPARE_STEP;

      return [x, heardAt(settings, x, distance)] as const;
    }),
  }));

export const traceLabel = (settings: GraphSettings) => `D=${settings.distance} m, v=${settings.speed}${settings.isAccelerating ? ' acc' : ''}`;
