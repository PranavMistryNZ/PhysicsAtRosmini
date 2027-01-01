import { Arrow, Dimension, Sketch, Spring, Tag } from './drawing';
import type { Point } from './drawing';

const BEAM_Y = 24;
const LENGTH_PX = 150;
const ANGLE_RAD = (25 * Math.PI) / 180;
const SIN = Math.sin(ANGLE_RAD);
const COS = Math.cos(ANGLE_RAD);

const Beam = ({ left, right }: { readonly left: number; readonly right: number }) => (
  <g>
    <line x1={left} y1={BEAM_Y} x2={right} y2={BEAM_Y} className="c1" strokeWidth={4} />
    <line x1={left} y1={BEAM_Y - 6} x2={right} y2={BEAM_Y - 6} className="guide" />
  </g>
);

export const Q2025_4aDiagram = () => {
  const pivotX = 120;
  const bob: Point = [pivotX + LENGTH_PX * SIN, BEAM_Y + LENGTH_PX * COS];
  const [bobX, bobY] = bob;

  return (
    <Sketch
      caption="A simple pendulum of length $L$ and mass $m$, displaced by a small angle $\theta$ so that the bob is a horizontal distance $x$ from the equilibrium line. The forces on the bob are the weight $mg$ and the string tension $T$. The weight splits into $mg\cos\theta$ along the string, balancing $T$, and $mg\sin\theta$ along the arc, which is the net restoring force."
      viewBox="0 0 400 262"
    >
      <Beam left={70} right={260} />
      <line x1={pivotX} y1={BEAM_Y} x2={pivotX} y2={bobY + 84} className="guide" />
      <line x1={pivotX} y1={BEAM_Y} x2={bobX} y2={bobY} className="c1" />
      <path d={`M${pivotX},${BEAM_Y + 44} A44,44 0 0 0 ${pivotX + 44 * SIN},${BEAM_Y + 44 * COS}`} className="ax" />
      <Tag x={pivotX + 6} y={BEAM_Y + 66} anchor="start">
        θ
      </Tag>
      <Tag x={pivotX + (LENGTH_PX * SIN) / 2 + 10} y={BEAM_Y + (LENGTH_PX * COS) / 2 - 12} anchor="start">
        L
      </Tag>
      <circle cx={bobX} cy={bobY} r={9} className="f4" />
      <Tag x={bobX + 14} y={bobY - 8} anchor="start">
        m
      </Tag>
      <Arrow from={bob} to={[bobX, bobY + 62]} tone={2} label="mg" labelOffset={[6, 6]} />
      <Arrow from={bob} to={[bobX - SIN * 66, bobY - COS * 66]} tone={3} label="T" labelOffset={[-12, 10]} anchor="end" />
      <Arrow from={bob} to={[bobX - COS * 26, bobY + SIN * 26]} tone={5} label={<>mg sin θ</>} labelOffset={[-4, 22]} anchor="end" />
      <Arrow from={bob} to={[bobX + SIN * 50, bobY + COS * 50]} tone={5} dashed label={<>mg cos θ</>} labelOffset={[6, 16]} />
      <Dimension from={[pivotX, bobY + 80]} to={[bobX, bobY + 80]} label="x" labelOffset={[0, 14]} />
      <Tag x={pivotX - 8} y={BEAM_Y + 110} anchor="end">
        equilibrium
      </Tag>
    </Sketch>
  );
};

const LEFT_PIVOT = 110;
const RIGHT_PIVOT = 290;
const SMALL_SHIFT_PX = 30;
const DROP_PX = 146;

type Pendulums = { readonly leftShift: number; readonly rightShift: number; readonly leftLabelShift?: number };

/** Two pendulums joined by a spring, drawn with each bob shifted sideways from its pivot. `leftLabelShift` moves the "mass 1" label clear of forces drawn below the bob. */
const SpringPair = ({ leftShift, rightShift, leftLabelShift = 0 }: Pendulums) => {
  const bobY = BEAM_Y + DROP_PX;
  const leftBobX = LEFT_PIVOT + leftShift;
  const rightBobX = RIGHT_PIVOT + rightShift;

  return (
    <g>
      <Beam left={60} right={340} />
      {[LEFT_PIVOT, RIGHT_PIVOT].map((pivotX) => (
        <line key={pivotX} x1={pivotX} y1={BEAM_Y} x2={pivotX} y2={bobY + 20} className="guide" />
      ))}
      <line x1={LEFT_PIVOT} y1={BEAM_Y} x2={leftBobX} y2={bobY} className="c1" />
      <line x1={RIGHT_PIVOT} y1={BEAM_Y} x2={rightBobX} y2={bobY} className="c1" />
      <Spring from={[leftBobX + 9, bobY]} to={[rightBobX - 9, bobY]} tone={3} />
      <circle cx={leftBobX} cy={bobY} r={9} className="f4" />
      <circle cx={rightBobX} cy={bobY} r={9} className="f5" />
      <Tag x={leftBobX + leftLabelShift} y={bobY + 28}>
        mass 1
      </Tag>
      <Tag x={rightBobX} y={bobY + 28}>
        mass 2
      </Tag>
    </g>
  );
};

export const Q2025_4bDiagram = () => (
  <Sketch
    caption="Both pendulums (length $L$, mass $m$) are moved the same distance $x$ to the right and released together, so they swing in phase. The spring has constant $k$ and its natural length equals the distance between the pivots, so it stays unstretched and exerts no force."
    viewBox="0 0 400 235"
  >
    <SpringPair leftShift={SMALL_SHIFT_PX} rightShift={SMALL_SHIFT_PX} />
    <Dimension from={[LEFT_PIVOT, 208]} to={[LEFT_PIVOT + SMALL_SHIFT_PX, 208]} label="x" labelOffset={[0, 14]} />
    <Dimension from={[RIGHT_PIVOT, 208]} to={[RIGHT_PIVOT + SMALL_SHIFT_PX, 208]} label="x" labelOffset={[0, 14]} />
    <Tag x={200} y={BEAM_Y + DROP_PX - 20} tone={3}>
      spring k, unstretched
    </Tag>
    <Dimension from={[LEFT_PIVOT - 30, BEAM_Y]} to={[LEFT_PIVOT - 30, BEAM_Y + DROP_PX]} label="L" labelOffset={[-12, 0]} />
  </Sketch>
);

/** Weight, tension and spring force on the left-hand mass, shared by the parts that analyse its forces. */
const LeftMassForces = ({ shift }: { readonly shift: number }) => {
  const bobX = LEFT_PIVOT + shift;
  const bobY = BEAM_Y + DROP_PX;
  const length = Math.hypot(shift, DROP_PX);
  const unitX = shift / length;
  const unitY = DROP_PX / length;

  return (
    <g>
      <Arrow from={[bobX, bobY]} to={[bobX, bobY + 52]} tone={2} label="mg" labelOffset={[6, 8]} />
      <Arrow from={[bobX, bobY]} to={[bobX - unitX * 58, bobY - unitY * 58]} tone={5} label="T" labelOffset={[-8, 6]} anchor="end" />
      <Arrow from={[bobX, bobY]} to={[bobX - 56, bobY]} tone={3} label="2kx" labelOffset={[0, -10]} anchor="middle" />
    </g>
  );
};

export const Q2025_4cDiagram = () => (
  <Sketch
    caption="The pendulums are moved the same distance $x$ in opposite directions, so they swing in opposite phase. The spring is squeezed by $2x$. The forces on mass 1 are its weight $mg$, the tension $T$ and the spring force $2kx$ pushing it back towards its equilibrium."
    viewBox="0 0 400 235"
  >
    <SpringPair leftShift={SMALL_SHIFT_PX} rightShift={-SMALL_SHIFT_PX} leftLabelShift={28} />
    <LeftMassForces shift={SMALL_SHIFT_PX} />
    <Dimension from={[LEFT_PIVOT, 208]} to={[LEFT_PIVOT + SMALL_SHIFT_PX, 208]} label="x" labelOffset={[0, 14]} />
    <Dimension from={[RIGHT_PIVOT, 208]} to={[RIGHT_PIVOT - SMALL_SHIFT_PX, 208]} label="x" labelOffset={[0, 14]} />
  </Sketch>
);

export const Q2025_4dDiagram = () => (
  <Sketch
    caption="Mass 1 is held at its equilibrium position while mass 2 is pulled a distance $x$ to the right, so the spring is stretched by $x$. The spring pulls mass 2 back with force $kx$ and pulls mass 1 towards mass 2 with the same size of force. Both masses are then released together."
    viewBox="0 0 400 235"
  >
    <SpringPair leftShift={0} rightShift={SMALL_SHIFT_PX * 1.4} />
    <Arrow from={[LEFT_PIVOT, BEAM_Y + DROP_PX]} to={[LEFT_PIVOT + 56, BEAM_Y + DROP_PX]} tone={3} label="kx" labelOffset={[0, -16]} anchor="middle" />
    <Arrow from={[RIGHT_PIVOT + SMALL_SHIFT_PX * 1.4, BEAM_Y + DROP_PX]} to={[RIGHT_PIVOT + SMALL_SHIFT_PX * 1.4 - 56, BEAM_Y + DROP_PX]} tone={3} label="kx" labelOffset={[0, -16]} anchor="middle" />
    <Tag x={LEFT_PIVOT} y={BEAM_Y + DROP_PX + 46} tone={4}>
      held at equilibrium
    </Tag>
    <Dimension from={[RIGHT_PIVOT, 208]} to={[RIGHT_PIVOT + SMALL_SHIFT_PX * 1.4, 208]} label="x" labelOffset={[0, 14]} />
  </Sketch>
);
