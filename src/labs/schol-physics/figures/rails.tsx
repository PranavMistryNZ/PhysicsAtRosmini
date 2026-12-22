import { Arrow, arcPath, Sketch, Sym, Tag, type Point } from '../papers/diagrams/drawing';
import { Axes, GRAPH_BOX, GRAPH_VIEWBOX, Level, Plot, plotPath, createGraph, type GraphAxis } from './graph';

const SLOPE_DEGREES = 25;
const SLOPE_RADIANS = (SLOPE_DEGREES * Math.PI) / 180;
const GRAVITY = 9.81;

/** Screen unit vectors (y points down): up the slope, and out of the slope. */
const UP_SLOPE: Point = [Math.cos(SLOPE_RADIANS), -Math.sin(SLOPE_RADIANS)];
const OUT_OF_SLOPE: Point = [-Math.sin(SLOPE_RADIANS), -Math.cos(SLOPE_RADIANS)];

const along = ([x, y]: Point, [unitX, unitY]: Point, length: number): Point => [x + unitX * length, y + unitY * length];
const negate = ([x, y]: Point): Point => [-x, -y];

/** The rod of the worked example: m = 0.050 kg, L = 0.40 m, R = 0.20 ohm, B = 0.30 T. */
const ROD = { massKg: 0.05, lengthM: 0.4, ohms: 0.2, teslas: 0.3 };

/** Speed of the rod `seconds` after release. `fieldFactor` scales B: 1 for a field normal to the slope, cos(theta) for a vertical one. */
export const railSpeed = (seconds: number, fieldFactor: number) => {
  const stiffness = (ROD.teslas * ROD.lengthM * fieldFactor) ** 2 / ROD.ohms;
  const terminal = (ROD.massKg * GRAVITY * Math.sin(SLOPE_RADIANS)) / stiffness;

  return terminal * (1 - Math.exp((-stiffness * seconds) / ROD.massKg));
};
const NORMAL_FIELD_FACTOR = 1;
const VERTICAL_FIELD_FACTOR = Math.cos(SLOPE_RADIANS);

const Slope = ({ centre, reach }: { readonly centre: Point; readonly reach: number }) => {
  const [startX, startY] = along(centre, negate(UP_SLOPE), reach);
  const [endX, endY] = along(centre, UP_SLOPE, reach);

  return <line x1={startX} y1={startY} x2={endX} y2={endY} className="ax thin" />;
};

const SIDE_BOTTOM: Point = [40, 190];
const SIDE_LENGTH = 350;

export const RailsSituation = () => {
  const middle = along(SIDE_BOTTOM, UP_SLOPE, SIDE_LENGTH * 0.55);
  const top = along(SIDE_BOTTOM, UP_SLOPE, SIDE_LENGTH);
  const rod = along(middle, OUT_OF_SLOPE, 8);
  const velocityStart = along(rod, OUT_OF_SLOPE, 24);
  const velocityEnd = along(velocityStart, negate(UP_SLOPE), 50);
  const fieldFoot: Point = along(SIDE_BOTTOM, UP_SLOPE, SIDE_LENGTH * 0.2);
  const fieldFootUpper: Point = along(SIDE_BOTTOM, UP_SLOPE, SIDE_LENGTH * 0.88);

  return (
    <Sketch
      viewBox="0 0 420 220"
      caption="Side view of the rails. The rod (seen end-on, length $L$ into the page) slides down a slope at angle $\theta$ with speed $v$. The rails are joined at the bottom by the resistor $R$. Here $B$ is at right angles to the slope."
    >
      <line x1={SIDE_BOTTOM[0]} y1={SIDE_BOTTOM[1]} x2={top[0]} y2={top[1]} className="ax thin" />
      <line x1={SIDE_BOTTOM[0]} y1={SIDE_BOTTOM[1]} x2={top[0]} y2={SIDE_BOTTOM[1]} className="guide" />
      <path d={arcPath(SIDE_BOTTOM, 64, 0, -SLOPE_DEGREES)} className="ax thin" />
      <Tag x={SIDE_BOTTOM[0] + 76} y={SIDE_BOTTOM[1] - 8} anchor="start">
        θ
      </Tag>
      <Tag x={SIDE_BOTTOM[0]} y={SIDE_BOTTOM[1] + 20} anchor="start">
        resistor R joins the rails here
      </Tag>
      <circle cx={rod[0]} cy={rod[1]} r={8} className="c4 thin" />
      <Arrow from={velocityStart} to={velocityEnd} tone={1} label="v" labelOffset={[-4, -8]} />
      <Arrow from={fieldFoot} to={along(fieldFoot, OUT_OF_SLOPE, 40)} tone={2} label="B" labelOffset={[-12, -2]} />
      <Arrow from={fieldFootUpper} to={along(fieldFootUpper, OUT_OF_SLOPE, 40)} tone={2} label="B" labelOffset={[-12, -2]} />
      <line x1={236} y1={73} x2={rod[0] + 5} y2={rod[1] - 6} className="guide" />
      <Tag x={236} y={66} anchor="start">
        rod, length L
      </Tag>
    </Sketch>
  );
};

const BODY: Point = [200, 110];
const WEIGHT_LENGTH = 110;

export const RailsForces = () => {
  const alongSlope = WEIGHT_LENGTH * Math.sin(SLOPE_RADIANS);
  const intoSlope = WEIGHT_LENGTH * Math.cos(SLOPE_RADIANS);
  const [downSlopeX, downSlopeY] = along(BODY, negate(UP_SLOPE), alongSlope);
  const [intoX, intoY] = along(BODY, negate(OUT_OF_SLOPE), intoSlope);

  return (
    <Sketch
      viewBox="0 0 420 240"
      caption="Forces on the rod at terminal speed, field normal to the slope. The weight $mg$ is split into $mg\sin\theta$ along the slope and $mg\cos\theta$ into it. The magnetic force $F_B$ up the slope balances $mg\sin\theta$."
    >
      <Slope centre={BODY} reach={150} />
      <circle cx={BODY[0]} cy={BODY[1]} r={4} />
      <Arrow from={BODY} to={[BODY[0], BODY[1] + WEIGHT_LENGTH]} tone={2} label="mg" labelOffset={[8, 8]} />
      <Arrow from={BODY} to={[downSlopeX, downSlopeY]} tone={2} dashed label="mg sin θ" labelOffset={[-10, 16]} anchor="end" />
      <Arrow from={BODY} to={[intoX, intoY]} tone={2} dashed label="mg cos θ" labelOffset={[8, 6]} />
      <Arrow from={BODY} to={along(BODY, OUT_OF_SLOPE, intoSlope)} tone={4} label="N" labelOffset={[-8, 6]} anchor="end" />
      <Arrow from={BODY} to={along(BODY, UP_SLOPE, alongSlope)} tone={5} label={<Sym main="F" sub="B" />} labelOffset={[-6, -18]} />
      <path d={arcPath(BODY, 40, 90, 90 - SLOPE_DEGREES)} className="ax thin" />
      <Tag x={BODY[0] + 5} y={BODY[1] + 54} anchor="start">
        θ
      </Tag>
    </Sketch>
  );
};

export const RailsVerticalField = () => {
  const force = 70;
  const [alongX, alongY] = along(BODY, UP_SLOPE, force * Math.cos(SLOPE_RADIANS));
  const [intoX, intoY] = along(BODY, negate(OUT_OF_SLOPE), force * Math.sin(SLOPE_RADIANS));
  const leftFoot: Point = along(BODY, negate(UP_SLOPE), 110);
  const rightFoot: Point = along(BODY, UP_SLOPE, 110);

  return (
    <Sketch
      viewBox="0 0 420 220"
      caption="Vertical field. The force on the rod is horizontal, so only its component $BIL\cos\theta$ acts along the slope. The part $BIL\sin\theta$ presses into the slope. The effective field along the slope is $B\cos\theta$."
    >
      <Slope centre={BODY} reach={150} />
      <circle cx={BODY[0]} cy={BODY[1]} r={5} className="c4 thin" />
      <Tag x={BODY[0] - 14} y={BODY[1] - 10} anchor="end">
        rod
      </Tag>
      <Arrow from={leftFoot} to={[leftFoot[0], leftFoot[1] - 60]} tone={2} label="B" labelOffset={[8, 6]} />
      <Arrow from={rightFoot} to={[rightFoot[0], rightFoot[1] - 50]} tone={2} label="B" labelOffset={[8, 6]} />
      <Arrow from={BODY} to={[BODY[0] + force, BODY[1]]} tone={5} label="F = BIL" labelOffset={[8, 16]} />
      <Arrow from={BODY} to={[alongX, alongY]} tone={5} dashed label="BIL cos θ" labelOffset={[0, -16]} />
      <Arrow from={BODY} to={[intoX, intoY]} tone={5} dashed label="BIL sin θ" labelOffset={[8, 14]} />
      <path d={arcPath(BODY, 40, 0, -SLOPE_DEGREES)} className="ax thin" />
      <Tag x={BODY[0] + 48} y={BODY[1] - 6} anchor="start">
        θ
      </Tag>
    </Sketch>
  );
};

const TIME_AXIS: GraphAxis = {
  min: 0,
  max: 4,
  label: 't (s)',
  ticks: [0, 1, 2, 3, 4].map((value) => ({ value, label: String(value) })),
};
const NORMAL_LIMIT = railSpeed(1e6, NORMAL_FIELD_FACTOR);
const VERTICAL_LIMIT = railSpeed(1e6, VERTICAL_FIELD_FACTOR);
const SPEED_AXIS: GraphAxis = {
  min: 0,
  max: 4,
  label: 'v (m/s)',
  ticks: [
    { value: 0, label: '0' },
    { value: 1, label: '1' },
    { value: 2, label: '2' },
    { value: NORMAL_LIMIT, label: NORMAL_LIMIT.toFixed(2) },
    { value: VERTICAL_LIMIT, label: VERTICAL_LIMIT.toFixed(2) },
    { value: 4, label: '4' },
  ],
};
const SPEED_GRAPH = createGraph(TIME_AXIS, SPEED_AXIS);

export const RailsGraph = () => (
  <Sketch
    viewBox={GRAPH_VIEWBOX}
    caption="Speed of the rod after release, for the worked example. It starts at zero, accelerates, and levels off at the terminal speed where the magnetic force balances $mg\sin\theta$. The vertical field brakes less, so its terminal speed is higher."
  >
    <Axes graph={SPEED_GRAPH} />
    <Level graph={SPEED_GRAPH} value={NORMAL_LIMIT} />
    <Level graph={SPEED_GRAPH} value={VERTICAL_LIMIT} />
    <Plot d={plotPath(SPEED_GRAPH, (seconds) => railSpeed(seconds, NORMAL_FIELD_FACTOR))} tone={1} />
    <Plot d={plotPath(SPEED_GRAPH, (seconds) => railSpeed(seconds, VERTICAL_FIELD_FACTOR))} tone={2} />
    <Tag x={(SPEED_GRAPH.x(2.6) + GRAPH_BOX.right) / 2} y={SPEED_GRAPH.y(VERTICAL_LIMIT) - 6} tone={2}>
      vertical field
    </Tag>
    <Tag x={(SPEED_GRAPH.x(2.6) + GRAPH_BOX.right) / 2} y={SPEED_GRAPH.y(NORMAL_LIMIT) + 20} tone={1}>
      field normal to slope
    </Tag>
  </Sketch>
);
