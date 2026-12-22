import { Arrow, Dimension, Rotation, Sketch, Sym, Tag } from './drawing';

const SLOPE_ANGLE_RAD = (25 * Math.PI) / 180;
const SLOPE_SIN = Math.sin(SLOPE_ANGLE_RAD);
const SLOPE_COS = Math.cos(SLOPE_ANGLE_RAD);
const SLOPE_TOP: readonly [number, number] = [60, 50];
const SLOPE_LENGTH_PX = 300;
const CYLINDER_RADIUS_PX = 20;

export const Q2024_2aDiagram = () => {
  const [topX, topY] = SLOPE_TOP;
  const bottomX = topX + SLOPE_LENGTH_PX * SLOPE_COS;
  const bottomY = topY + SLOPE_LENGTH_PX * SLOPE_SIN;
  const along = 190;
  const contactX = topX + along * SLOPE_COS;
  const contactY = topY + along * SLOPE_SIN;
  const centreX = contactX + CYLINDER_RADIUS_PX * SLOPE_SIN;
  const centreY = contactY - CYLINDER_RADIUS_PX * SLOPE_COS;

  return (
    <Sketch
      caption="A solid cylinder of mass $m$ rolls without slipping down a slope of length $L$ and height $h$. The forces on it are the weight $mg$, the normal force $N$ and static friction $f$ acting up the slope at the contact point. It moves down the slope with speed $v$ and spins with angular speed $\omega$."
      viewBox="0 0 420 270"
    >
      <path d={`M${topX},${topY} L${bottomX},${bottomY} H${topX} Z`} className="c1" fillOpacity={0.1} />
      <line x1={topX} y1={topY} x2={topX} y2={bottomY} className="guide" />
      <Dimension from={[topX - 14, topY]} to={[topX - 14, bottomY]} label="h" labelOffset={[-10, 4]} />
      <Tag x={(topX + bottomX) / 2 + 12} y={(topY + bottomY) / 2 - 12} anchor="start">
        L
      </Tag>
      <Tag x={bottomX - 54} y={bottomY - 6}>
        θ
      </Tag>
      <circle cx={centreX} cy={centreY} r={CYLINDER_RADIUS_PX} className="f4" fillOpacity={0.5} />
      <Rotation centre={[centreX, centreY]} radius={CYLINDER_RADIUS_PX - 8} startDegrees={200} endDegrees={340} tone={4} />
      <Tag x={centreX - 14} y={centreY - 28} tone={4}>
        ω
      </Tag>
      <Arrow from={[centreX, centreY]} to={[centreX, centreY + 44]} tone={2} label="mg" labelOffset={[8, 8]} />
      <Arrow from={[contactX, contactY]} to={[contactX + 58 * SLOPE_SIN, contactY - 58 * SLOPE_COS]} tone={3} label="N" labelOffset={[6, -2]} />
      <Arrow from={[contactX, contactY]} to={[contactX - 52 * SLOPE_COS, contactY - 52 * SLOPE_SIN]} tone={5} label="f" labelOffset={[-10, -10]} anchor="end" />
      <Arrow from={[centreX + 30 * SLOPE_SIN, centreY - 30 * SLOPE_COS]} to={[centreX + 30 * SLOPE_SIN + 60 * SLOPE_COS, centreY - 30 * SLOPE_COS + 60 * SLOPE_SIN]} tone={1} label="v" labelOffset={[4, -8]} />
    </Sketch>
  );
};

export const Q2024_2cDiagram = () => (
  <Sketch
    caption="A uniform rod of length $L$ pivoted at a point a distance $d$ from its centre of mass (CM). The pivot divides the rod into a part of length $L/2 + d$ on one side and $L/2 - d$ on the other."
    viewBox="0 0 420 170"
  >
    <line x1={40} y1={90} x2={380} y2={90} className="c1" strokeWidth={6} />
    <polygon points="170,92 158,116 182,116" className="f3" />
    <circle cx={170} cy={90} r={4} className="f3b" />
    <circle cx={210} cy={90} r={4} className="f2" />
    <Tag x={170} y={134} tone={3}>
      pivot
    </Tag>
    <Tag x={214} y={78} anchor="start" tone={2}>
      CM
    </Tag>
    <Dimension from={[170, 62]} to={[210, 62]} label="d" labelOffset={[0, -6]} />
    <Dimension from={[40, 40]} to={[380, 40]} label="L" labelOffset={[0, -6]} />
    <Dimension from={[40, 150]} to={[170, 150]} label={<>L/2 + d</>} labelOffset={[0, -6]} />
    <Dimension from={[170, 150]} to={[380, 150]} label={<>L/2 - d</>} labelOffset={[0, -6]} />
  </Sketch>
);

const STAFF_LEFT = 50;
const STAFF_RIGHT = 380;
const STAFF_Y = 110;
const STAFF_PIVOT_X = 170;
const STAFF_CM_X = 210;

export const Q2024_2d1Diagram = () => (
  <Sketch
    caption="Top view of the staff, free to turn about the pivot, which is not at its centre of mass (CM). Two forces $F_1$ and $F_2$, each a distance $s$ from the pivot on opposite sides, are applied in opposite directions. $F_2$ acts on the CM side and is larger than $F_1$, so the staff has an angular acceleration $\alpha$."
    viewBox="0 0 430 220"
  >
    <line x1={STAFF_LEFT} y1={STAFF_Y} x2={STAFF_RIGHT} y2={STAFF_Y} className="c1" strokeWidth={6} />
    <circle cx={STAFF_PIVOT_X} cy={STAFF_Y} r={5} className="f3b" />
    <circle cx={STAFF_CM_X} cy={STAFF_Y} r={4} className="f2" />
    <Tag x={STAFF_PIVOT_X} y={STAFF_Y + 24} tone={3}>
      pivot
    </Tag>
    <Tag x={STAFF_CM_X + 4} y={STAFF_Y + 24} anchor="start" tone={2}>
      CM
    </Tag>
    <Arrow from={[STAFF_PIVOT_X - 70, STAFF_Y]} to={[STAFF_PIVOT_X - 70, STAFF_Y + 40]} tone={2} label={<Sym main="F" sub="1" />} labelOffset={[8, 4]} />
    <Arrow from={[STAFF_PIVOT_X + 70, STAFF_Y]} to={[STAFF_PIVOT_X + 70, STAFF_Y - 70]} tone={5} label={<Sym main="F" sub="2" />} labelOffset={[8, 4]} />
    <Dimension from={[STAFF_PIVOT_X - 70, 176]} to={[STAFF_PIVOT_X, 176]} label="s" labelOffset={[0, 14]} />
    <Dimension from={[STAFF_PIVOT_X, 176]} to={[STAFF_PIVOT_X + 70, 176]} label="s" labelOffset={[0, 14]} />
    <Rotation centre={[STAFF_PIVOT_X, STAFF_Y]} radius={34} startDegrees={-20} endDegrees={-160} tone={4} />
    <Tag x={STAFF_PIVOT_X} y={STAFF_Y - 42} tone={4}>
      α
    </Tag>
  </Sketch>
);

export const Q2024_2d2Diagram = () => (
  <Sketch
    caption="Top view of the staff turning about its pivot. The tip of the staff moves upward until it strikes the second, blocking staff, shown end-on as a circle. The blocking staff exerts a force $F_b$ on the tip, opposing the motion, at a distance far from the pivot."
    viewBox="0 0 430 220"
  >
    <line x1={STAFF_LEFT} y1={STAFF_Y} x2={STAFF_RIGHT} y2={STAFF_Y} className="c1" strokeWidth={6} />
    <circle cx={STAFF_PIVOT_X} cy={STAFF_Y} r={5} className="f3b" />
    <Tag x={STAFF_PIVOT_X} y={STAFF_Y + 24} tone={3}>
      pivot
    </Tag>
    <Arrow from={[STAFF_RIGHT - 30, STAFF_Y]} to={[STAFF_RIGHT - 30, STAFF_Y - 50]} tone={4} label="v" labelOffset={[-8, 4]} anchor="end" />
    <circle cx={STAFF_RIGHT - 20} cy={STAFF_Y - 70} r={14} className="f5" fillOpacity={0.6} />
    <Tag x={STAFF_RIGHT - 38} y={STAFF_Y - 90} anchor="end" tone={5}>
      blocking staff
    </Tag>
    <Arrow from={[STAFF_RIGHT - 10, STAFF_Y - 60]} to={[STAFF_RIGHT - 10, STAFF_Y + 10]} tone={2} dashed label={<Sym main="F" sub="b" />} labelOffset={[8, 20]} />
    <Dimension from={[STAFF_PIVOT_X, 176]} to={[STAFF_RIGHT - 20, 176]} label="distance from pivot" labelOffset={[0, 14]} />
  </Sketch>
);
