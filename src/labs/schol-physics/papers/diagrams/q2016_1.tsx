import { Wire } from '../../../y12-electricity/figures/CircuitSymbols';
import { AcSource, Switch } from './circuitParts';
import { Arrow, Dimension, PageMark, Sketch, Sym, Tag } from './drawing';

const SLOPE_RAD = (20 * Math.PI) / 180;
const SLOPE_COS = Math.cos(SLOPE_RAD);
const SLOPE_SIN = Math.sin(SLOPE_RAD);
const TOP: readonly [number, number] = [50, 70];
const SLOPE_LENGTH_PX = 320;
const ROLLER_RADIUS_PX = 14;

type SideViewProps = { readonly isMoving: boolean };

/** End-on view of the roller on the rails, which slope down to the right, in a vertical field. */
const SideView = ({ isMoving }: SideViewProps) => {
  const [topX, topY] = TOP;
  const bottomX = topX + SLOPE_LENGTH_PX * SLOPE_COS;
  const bottomY = topY + SLOPE_LENGTH_PX * SLOPE_SIN;
  const along = 170;
  const contactX = topX + along * SLOPE_COS;
  const contactY = topY + along * SLOPE_SIN;
  const centreX = contactX + ROLLER_RADIUS_PX * SLOPE_SIN;
  const centreY = contactY - ROLLER_RADIUS_PX * SLOPE_COS;

  return (
    <g>
      <line x1={topX} y1={topY} x2={bottomX} y2={bottomY} className="c1" strokeWidth={4} />
      <line x1={topX} y1={topY} x2={topX} y2={bottomY} className="guide" />
      <line x1={topX} y1={bottomY} x2={bottomX} y2={bottomY} className="guide" />
      <path d={`M${bottomX - 56},${bottomY} A56,56 0 0 1 ${bottomX - 56 * SLOPE_COS},${bottomY - 56 * SLOPE_SIN}`} className="ax" />
      <Tag x={bottomX - 70} y={bottomY - 8}>
        φ
      </Tag>
      <Tag x={topX + 10} y={topY - 34} anchor="start" tone={5}>
        N pole
      </Tag>
      <Arrow from={[topX + 60, topY - 24]} to={[topX + 60, topY + 14]} tone={5} label="B" labelOffset={[8, -14]} />
      <Tag x={topX + 10} y={bottomY + 24} anchor="start" tone={5}>
        S pole
      </Tag>
      <circle cx={centreX} cy={centreY} r={ROLLER_RADIUS_PX} className="f4" fillOpacity={0.5} />
      <PageMark x={centreX} y={centreY} into />
      <Tag x={centreX - 20} y={centreY + 44} anchor="end">
        I (into page)
      </Tag>
      <Arrow from={[centreX, centreY]} to={[centreX, centreY + 56]} tone={2} label="mg" labelOffset={[8, -2]} />
      <Arrow from={[centreX, centreY]} to={[centreX + 56 * SLOPE_SIN, centreY - 56 * SLOPE_COS]} tone={3} label="N" labelOffset={[4, -4]} />
      {isMoving ? (
        <Arrow from={[centreX + 20 * SLOPE_COS, centreY + 20 * SLOPE_SIN]} to={[centreX + 70 * SLOPE_COS, centreY + 70 * SLOPE_SIN]} tone={4} label="v" labelOffset={[6, -12]} />
      ) : null}
      <Arrow from={[centreX, centreY]} to={[centreX - 56, centreY]} tone={5} label={<Sym main="F" sub="B" />} labelOffset={[-4, 20]} anchor="end" />
    </g>
  );
};

export const Q2016_1aDiagram = () => (
  <Sketch
    caption="End-on view of the rails, which slope down to the right at angle $\phi$, with a metal roller carrying current $I$ into the page. The uniform magnetic field $B$ is vertical (downward, from the north pole above to the south pole below). The force $F_B = BIL$ on the roller is horizontal, pushing it up the slope; it balances the weight $mg$ and the normal force $N$ so the roller stays at rest."
    viewBox="0 0 420 260"
  >
    <SideView isMoving={false} />
  </Sketch>
);

export const Q2016_1bDiagram = () => (
  <Sketch
    caption="The roller now rolls freely down the slope with speed $v$ in the same vertical field $B$. The motion induces a current in the roller through the circuit, and the magnetic force $F_B$ on that current opposes the motion. The weight $mg$ and the normal force $N$ also act."
    viewBox="0 0 420 260"
  >
    <SideView isMoving />
  </Sketch>
);

const RAIL_TOP = 50;
const RAIL_BOTTOM = 130;

export const Q2016_1dDiagram = () => (
  <Sketch
    caption="Top view with horizontal rails. The roller of length $L$ lies across the rails, connected to an AC supply through a switch. The magnetic field $B$ points out of the page, so the alternating current gives an alternating force $F$ along the rails."
    viewBox="0 0 420 220"
  >
    <line x1={150} y1={RAIL_TOP} x2={390} y2={RAIL_TOP} className="c1" strokeWidth={4} />
    <line x1={150} y1={RAIL_BOTTOM} x2={390} y2={RAIL_BOTTOM} className="c1" strokeWidth={4} />
    <line x1={270} y1={RAIL_TOP} x2={270} y2={RAIL_BOTTOM} className="c4" strokeWidth={6} />
    <Tag x={282} y={(RAIL_TOP + RAIL_BOTTOM) / 2 + 4} anchor="start" tone={4}>
      roller
    </Tag>
    <Dimension from={[176, RAIL_TOP]} to={[176, RAIL_BOTTOM]} label="L" labelOffset={[-10, 4]} />
    <Arrow from={[258, 90]} to={[222, 90]} tone={3} label="F (alternates)" labelOffset={[10, -10]} anchor="middle" />
    <PageMark x={350} y={90} into={false} />
    <Tag x={350} y={116} tone={5}>
      B (out of page)
    </Tag>
    <Wire points={`150,${RAIL_TOP} 140,${RAIL_TOP}`} />
    <Switch x={110} y={RAIL_TOP} isClosed />
    <Wire points={`80,${RAIL_TOP} 50,${RAIL_TOP} 50,65`} />
    <AcSource x={50} y={95} vertical />
    <Wire points={`50,125 50,${RAIL_BOTTOM} 150,${RAIL_BOTTOM}`} />
    <Tag x={50} y={160} anchor="start">
      AC supply
    </Tag>
  </Sketch>
);
