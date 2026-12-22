import { Arrow, curve, Dimension, Sketch, Tag, type Point } from '../papers/diagrams/drawing';
import { arcPath } from './electricityGraph';

const SWING_DEGREES = 25;
const PIVOT: Point = [160, 20];
const STRING_PIXELS = 150;

export const PendulumUnits = () => {
  const radians = (SWING_DEGREES * Math.PI) / 180;
  const bob: Point = [PIVOT[0] + STRING_PIXELS * Math.sin(radians), PIVOT[1] + STRING_PIXELS * Math.cos(radians)];
  const middle: Point = [(PIVOT[0] + bob[0]) / 2, (PIVOT[1] + bob[1]) / 2];
  const swingStart = 90 + SWING_DEGREES;
  const swingEnd = 90 - SWING_DEGREES;

  return (
    <Sketch
      viewBox="0 0 320 200"
      caption="The pendulum for the unit check. The only quantities that can matter are the length L, the gravitational field strength g and the mass m. The period T is the time for one full swing out and back."
    >
      <line x1={PIVOT[0] - 40} y1={PIVOT[1]} x2={PIVOT[0] + 40} y2={PIVOT[1]} className="ax thin" />
      <line x1={PIVOT[0]} y1={PIVOT[1]} x2={PIVOT[0]} y2={PIVOT[1] + STRING_PIXELS + 10} className="guide" />
      <line x1={PIVOT[0]} y1={PIVOT[1]} x2={bob[0]} y2={bob[1]} className="ax thin" />
      <path d={arcPath(PIVOT, STRING_PIXELS, swingStart, swingEnd)} className="guide" />
      <path d={arcPath(PIVOT, 60, 90, 90 - SWING_DEGREES)} className="ax thin" />
      <Tag x={PIVOT[0] + 16} y={PIVOT[1] + 72} anchor="start">
        θ
      </Tag>
      <circle cx={bob[0]} cy={bob[1]} r={10} className="f1" />
      <Tag x={bob[0] + 16} y={bob[1] + 4} anchor="start">
        m
      </Tag>
      <Tag x={middle[0] + 12} y={middle[1] - 6} anchor="start">
        L
      </Tag>
      <Arrow from={[60, 60]} to={[60, 120]} tone={2} label="g" labelOffset={[8, 0]} />
      <Tag x={PIVOT[0]} y={190}>
        T = time for one swing out and back
      </Tag>
    </Sketch>
  );
};

const STRING_Y = 80;
const LEFT_END = 30;
const RIGHT_END = 390;
const PULSE_CENTRE = 200;
const PULSE_HEIGHT = 28;
const PULSE_WIDTH = 18;

export const StringUnits = () => (
  <Sketch
    viewBox="0 0 420 160"
    caption="A stretched string for the unit check on wave speed. The speed v of a pulse can only depend on the tension T and the mass per unit length μ = m/l."
  >
    <rect x={LEFT_END - 10} y={STRING_Y - 20} width={10} height={40} />
    <rect x={RIGHT_END} y={STRING_Y - 20} width={10} height={40} />
    <path d={curve(LEFT_END, RIGHT_END, (x) => STRING_Y - PULSE_HEIGHT * Math.exp(-(((x - PULSE_CENTRE) / PULSE_WIDTH) ** 2)))} className="c1 thin" />
    <Arrow from={[70, STRING_Y]} to={[LEFT_END + 6, STRING_Y]} tone={5} label="T" labelOffset={[2, -10]} />
    <Arrow from={[350, STRING_Y]} to={[RIGHT_END - 6, STRING_Y]} tone={5} label="T" labelOffset={[-8, -10]} anchor="end" />
    <Arrow from={[240, 40]} to={[300, 40]} tone={2} label="v" labelOffset={[8, 4]} />
    <Dimension from={[LEFT_END, 125]} to={[RIGHT_END, 125]} label="length l, mass m" labelOffset={[0, -8]} />
    <Tag x={210} y={152}>
      μ = m/l
    </Tag>
  </Sketch>
);
