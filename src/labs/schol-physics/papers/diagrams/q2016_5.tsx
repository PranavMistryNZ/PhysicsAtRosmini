import { Arrow, Dimension, Rotation, Sketch, Tag } from './drawing';

const ORIGIN_X = 210;
const LOWER_Y = 200;
const ROD_PX = 140;
const UPPER_Y = LOWER_Y - ROD_PX;

export const Q2016_5Diagram = () => (
  <Sketch
    caption="Before the collision: a rod of length $k$ and negligible mass joins mass $m$ (at the origin) and mass $2m$ (a distance $k$ up the $y$ axis). Mass $m_3$ moves right at speed $v$ towards the lower mass and mass $m_4$ moves left at speed $2v$ towards the upper mass. Both will stick to the masses they hit."
    viewBox="0 0 420 250"
  >
    <line x1={ORIGIN_X} y1={LOWER_Y} x2={ORIGIN_X} y2={UPPER_Y} className="c1" strokeWidth={3} />
    <circle cx={ORIGIN_X} cy={LOWER_Y} r={11} className="f4" />
    <Tag x={ORIGIN_X + 18} y={LOWER_Y + 20} anchor="start">
      m at (0, 0)
    </Tag>
    <circle cx={ORIGIN_X} cy={UPPER_Y} r={15} className="f5" />
    <Tag x={ORIGIN_X + 22} y={UPPER_Y - 4} anchor="start">
      2m at (0, k)
    </Tag>
    <Dimension from={[ORIGIN_X - 28, LOWER_Y]} to={[ORIGIN_X - 28, UPPER_Y]} label="k" labelOffset={[-10, 4]} />
    <circle cx={50} cy={LOWER_Y} r={8} className="f3b" />
    <Tag x={50} y={LOWER_Y + 24} tone={3}>
      m3
    </Tag>
    <Arrow from={[64, LOWER_Y]} to={[120, LOWER_Y]} tone={3} label="v" labelOffset={[-10, -10]} anchor="middle" />
    <circle cx={370} cy={UPPER_Y} r={8} className="f2" />
    <Tag x={370} y={UPPER_Y - 14} tone={2}>
      m4
    </Tag>
    <Arrow from={[356, UPPER_Y]} to={[320, UPPER_Y]} tone={2} label="2v" labelOffset={[10, -10]} anchor="middle" />
    <Arrow from={[ORIGIN_X + 110, LOWER_Y + 30]} to={[ORIGIN_X + 150, LOWER_Y + 30]} label="x" labelOffset={[8, 4]} />
    <Arrow from={[ORIGIN_X + 110, LOWER_Y + 30]} to={[ORIGIN_X + 110, LOWER_Y - 10]} label="y" labelOffset={[0, -6]} anchor="middle" />
  </Sketch>
);

const CENTRE_FRACTION = 3 / 5;

export const Q2016_5aDiagram = () => {
  const centreY = LOWER_Y - ROD_PX * CENTRE_FRACTION;

  return (
    <Sketch
      caption="After the collision the masses are stuck to the rod. The system's centre of mass is at $3k/5$ above the origin, so it lies $3k/5$ from the lower mass and $2k/5$ from the upper mass. The angular momentum about the centre of mass is not zero, so the whole system rotates with angular speed $\omega$, counterclockwise."
      viewBox="0 0 420 250"
    >
      <line x1={ORIGIN_X} y1={LOWER_Y} x2={ORIGIN_X} y2={UPPER_Y} className="c1" strokeWidth={3} />
      <circle cx={ORIGIN_X} cy={LOWER_Y} r={13} className="f4" />
      <Tag x={ORIGIN_X + 20} y={LOWER_Y + 20} anchor="start">
        m + m3
      </Tag>
      <circle cx={ORIGIN_X} cy={UPPER_Y} r={17} className="f5" />
      <Tag x={ORIGIN_X + 24} y={UPPER_Y - 4} anchor="start">
        2m + m4
      </Tag>
      <circle cx={ORIGIN_X} cy={centreY} r={4} className="f2" />
      <Tag x={ORIGIN_X - 10} y={centreY + 4} anchor="end" tone={2}>
        centre of mass
      </Tag>
      <Dimension from={[ORIGIN_X + 40, LOWER_Y]} to={[ORIGIN_X + 40, centreY]} label="3k/5" labelOffset={[22, 4]} />
      <Dimension from={[ORIGIN_X + 40, centreY]} to={[ORIGIN_X + 40, UPPER_Y]} label="2k/5" labelOffset={[22, 4]} />
      <Rotation centre={[ORIGIN_X, centreY]} radius={30} startDegrees={-30} endDegrees={-150} tone={4} />
      <Tag x={ORIGIN_X - 34} y={centreY - 30} anchor="end" tone={4}>
        ω
      </Tag>
    </Sketch>
  );
};
