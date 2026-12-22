import { Arrow, Dimension, Sketch, Tag, curve } from '../papers/diagrams/drawing';
import { Axes, GRAPH_VIEWBOX, KeyPoint, graphScale, pathOf, sampleCurve } from './mechanicsGraph';

const DEGREES = Math.PI / 180;
const GROUND = 160;

/** Range of a flat-ground launch in units of v^2/g. */
export const rangeFraction = (degrees: number) => Math.sin(2 * degrees * DEGREES);

const LAUNCH_DEGREES = 35;
const LAUNCH_RANGE = 300;
const launchSlope = Math.tan(LAUNCH_DEGREES * DEGREES);

/** Screen height of the ground-level parabola at distance `across` from the launch point. */
const flatHeight = (across: number) => across * launchSlope * (1 - across / LAUNCH_RANGE);

export const RangeSituation = () => (
  <Sketch caption="Figure: a ball leaves the ground at speed v and angle theta above the horizontal, and lands a range R away at the same level. The dashed path is the parabola." viewBox="0 0 400 200">
    <line x1={20} y1={GROUND} x2={380} y2={GROUND} className="ax" />
    <path d={curve(40, 40 + LAUNCH_RANGE, (x) => GROUND - flatHeight(x - 40))} className="c1 thin dash" />
    <Arrow from={[40, GROUND]} to={[97, GROUND - 40]} tone={2} label="v" labelOffset={[6, -2]} />
    <path d={`M76,${GROUND} A36,36 0 0 0 ${40 + 36 * Math.cos(LAUNCH_DEGREES * DEGREES)},${GROUND - 36 * Math.sin(LAUNCH_DEGREES * DEGREES)}`} className="ax thin" />
    <Tag x={86} y={GROUND - 6} anchor="start">
      θ
    </Tag>
    <Dimension from={[40, 178]} to={[40 + LAUNCH_RANGE, 178]} label="R" labelOffset={[0, 16]} />
    <Arrow from={[372, 60]} to={[372, 104]} tone={4} label="g" labelOffset={[-8, 4]} anchor="end" />
  </Sketch>
);

const COMPONENT_ORIGIN = 70;
const COMPONENT_LENGTH = 150;
const componentX = COMPONENT_ORIGIN + COMPONENT_LENGTH * Math.cos(LAUNCH_DEGREES * DEGREES);
const componentY = GROUND - COMPONENT_LENGTH * Math.sin(LAUNCH_DEGREES * DEGREES);

export const RangeComponents = () => (
  <Sketch caption="Figure: step 1. The launch velocity v splits into a horizontal component v cos(theta) and a vertical component v sin(theta). The horizontal one stays constant; the vertical one is the one gravity changes." viewBox="0 0 320 200">
    <line x1={COMPONENT_ORIGIN} y1={componentY} x2={componentX} y2={componentY} className="guide" />
    <Arrow from={[COMPONENT_ORIGIN, GROUND]} to={[componentX, componentY]} tone={2} label="v" labelOffset={[6, -4]} />
    <Arrow from={[COMPONENT_ORIGIN, GROUND]} to={[componentX, GROUND]} tone={1} dashed label={<>v cos θ</>} labelOffset={[-26, 20]} />
    <Arrow from={[componentX, GROUND]} to={[componentX, componentY]} tone={4} dashed label={<>v sin θ</>} labelOffset={[8, 40]} />
    <path d={`M${COMPONENT_ORIGIN + 50},${GROUND} A50,50 0 0 0 ${COMPONENT_ORIGIN + 50 * Math.cos(LAUNCH_DEGREES * DEGREES)},${GROUND - 50 * Math.sin(LAUNCH_DEGREES * DEGREES)}`} className="ax thin" />
    <Tag x={COMPONENT_ORIGIN + 62} y={GROUND - 8} anchor="start">
      θ
    </Tag>
    <Tag x={COMPONENT_ORIGIN - 10} y={GROUND + 4} anchor="end">
      x
    </Tag>
  </Sketch>
);

const graphScaleRange = graphScale(0, 90, 0, 1.15);
const ANGLE_TICKS = [0, 15, 30, 45, 60, 75, 90].map((value) => ({ value, label: `${value}°` }));
const EQUAL_RANGE_DEGREES = 30;

export const RangeGraph = () => {
  const scale = graphScaleRange;
  const equal = rangeFraction(EQUAL_RANGE_DEGREES);

  return (
    <Sketch caption="Figure: range against launch angle, plotted from R = (v squared / g) sin 2 theta. The maximum is at 45 degrees. Angles that add to 90 degrees, such as 30 and 60, give the same range. The range is zero at 0 and 90 degrees." viewBox={GRAPH_VIEWBOX}>
      <Axes
        scale={scale}
        xLabel="launch angle θ"
        yLabel="R / (v²/g)"
        xTicks={ANGLE_TICKS}
        yTicks={[
          { value: 0.5, label: '0.5' },
          { value: 1, label: '1' },
        ]}
      />
      <line x1={scale.x(EQUAL_RANGE_DEGREES)} y1={scale.y(equal)} x2={scale.x(90 - EQUAL_RANGE_DEGREES)} y2={scale.y(equal)} className="guide" />
      <path d={pathOf(sampleCurve(rangeFraction, 0, 90), scale)} className="c1" />
      <KeyPoint scale={scale} x={45} y={1} />
      <circle cx={scale.x(EQUAL_RANGE_DEGREES)} cy={scale.y(equal)} r={3.5} className="f4" />
      <circle cx={scale.x(90 - EQUAL_RANGE_DEGREES)} cy={scale.y(equal)} r={3.5} className="f4" />
      <Tag x={scale.x(45) + 10} y={scale.y(1) - 8} anchor="start" tone={2}>
        maximum at 45°
      </Tag>
      <Tag x={scale.x(45)} y={scale.y(equal) + 18} tone={4}>
        30° and 60°: same R
      </Tag>
    </Sketch>
  );
};

const CLIFF_TOP = 90;
const CLIFF_SLOPE = 0.577;
const CLIFF_CURVE = 0.002818;
const CLIFF_LANDING = 290;

export const RangeFromHeight = () => (
  <Sketch caption="Figure: launch from a height h above the ground. The ball lands a distance R from the launch point, on ground that is h below the launch level, so the flight is longer and the range is larger than on flat ground." viewBox="0 0 400 200">
    <path d={`M30,${GROUND} V${CLIFF_TOP} H50`} className="ax thin" />
    <line x1={20} y1={GROUND} x2={380} y2={GROUND} className="ax" />
    <line x1={50} y1={CLIFF_TOP} x2={50 + CLIFF_LANDING} y2={CLIFF_TOP} className="guide" />
    <path d={curve(50, 50 + CLIFF_LANDING, (x) => CLIFF_TOP - ((x - 50) * CLIFF_SLOPE - (x - 50) ** 2 * CLIFF_CURVE))} className="c1 thin dash" />
    <Arrow from={[50, CLIFF_TOP]} to={[102, CLIFF_TOP - 30]} tone={2} label="v" labelOffset={[6, -2]} />
    <path d={`M84,${CLIFF_TOP} A34,34 0 0 0 79.4,${CLIFF_TOP - 17}`} className="ax thin" />
    <Tag x={92} y={CLIFF_TOP + 14} anchor="start">
      θ
    </Tag>
    <Dimension from={[12, CLIFF_TOP]} to={[12, GROUND]} label="h" labelOffset={[-8, 4]} />
    <Dimension from={[50, 182]} to={[50 + CLIFF_LANDING, 182]} label="R" labelOffset={[0, 14]} />
  </Sketch>
);

const WIND_ORIGIN = 40;
const WIND_PUSH = 330;
const WIND_DRAG = 60;
const WIND_RISE = 200;
const WIND_SAMPLES = 60;

/** Path of a ball with horizontal motion `across(t)` and height `up(t)`, with t running from 0 to 1. */
const flightPath = (across: (t: number) => number, up: (t: number) => number) =>
  sampleCurve((t) => t, 0, 1, WIND_SAMPLES)
    .map(([t], index) => `${index === 0 ? 'M' : 'L'}${(WIND_ORIGIN + across(t)).toFixed(1)},${(GROUND - up(t)).toFixed(1)}`)
    .join(' ');

const BALL_TIME = 0.75;
const BALL_X = WIND_ORIGIN + WIND_PUSH * BALL_TIME - WIND_DRAG * BALL_TIME ** 2;
const BALL_Y = GROUND - WIND_RISE * BALL_TIME * (1 - BALL_TIME);

export const RangeWithWind =() => (
  <Sketch caption="Figure: a steady horizontal force F opposes the motion. The vertical motion is unchanged, so the flight time is the same, but the horizontal speed falls and the ball lands short of the no-wind range (dashed). Weight mg acts the whole time." viewBox="0 0 400 200">
    <line x1={20} y1={GROUND} x2={380} y2={GROUND} className="ax" />
    <path d={flightPath((t) => WIND_PUSH * t, (t) => WIND_RISE * t * (1 - t))} className="c1 thin dash" />
    <path d={flightPath((t) => WIND_PUSH * t - WIND_DRAG * t * t, (t) => WIND_RISE * t * (1 - t))} className="c1" />
    <circle cx={BALL_X} cy={BALL_Y} r={4} className="f1" />
    <Arrow from={[BALL_X, BALL_Y]} to={[BALL_X - 50, BALL_Y]} tone={2} label="F" labelOffset={[-2, 16]} anchor="end" />
    <Arrow from={[BALL_X, BALL_Y]} to={[BALL_X, BALL_Y + 30]} tone={4} label="mg" labelOffset={[8, 4]} />
    <Tag x={WIND_ORIGIN + 270} y={GROUND - 60} tone={1} anchor="start">
      no wind
    </Tag>
    <Dimension from={[WIND_ORIGIN, 182]} to={[WIND_ORIGIN + WIND_PUSH - WIND_DRAG, 182]} label="R" labelOffset={[0, 14]} />
  </Sketch>
);
