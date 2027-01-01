import { Arrow, Dimension, PageMark, Sketch, Sym, Tag } from './drawing';

const LOOP_CENTRE_X = 150;
const LOOP_CENTRE_Y = 120;
const LOOP_RADIUS_PX = 80;
const POINT_Q_DEGREES = 50;

export const Q2024_3aDiagram = () => {
  const qRadians = (POINT_Q_DEGREES * Math.PI) / 180;
  const qX = LOOP_CENTRE_X + LOOP_RADIUS_PX * Math.sin(qRadians);
  const qY = LOOP_CENTRE_Y - LOOP_RADIUS_PX * Math.cos(qRadians);

  return (
    <Sketch
      caption="A circular wire loop. Point $P$ is at the top. Point $Q$ is at an angle $\theta$ round the loop from $P$, measured at the centre. A resistance meter is connected between $P$ and $Q$, so the loop splits into two paths of different length in parallel."
      viewBox="0 0 420 250"
    >
      <circle cx={LOOP_CENTRE_X} cy={LOOP_CENTRE_Y} r={LOOP_RADIUS_PX} className="c1" strokeWidth={3} fill="none" />
      <circle cx={LOOP_CENTRE_X} cy={LOOP_CENTRE_Y} r={2.5} />
      <line x1={LOOP_CENTRE_X} y1={LOOP_CENTRE_Y} x2={LOOP_CENTRE_X} y2={LOOP_CENTRE_Y - LOOP_RADIUS_PX} className="guide" />
      <line x1={LOOP_CENTRE_X} y1={LOOP_CENTRE_Y} x2={qX} y2={qY} className="guide" />
      <path d={`M${LOOP_CENTRE_X},${LOOP_CENTRE_Y - 28} A28,28 0 0 1 ${LOOP_CENTRE_X + 28 * Math.sin(qRadians)},${LOOP_CENTRE_Y - 28 * Math.cos(qRadians)}`} className="ax" />
      <Tag x={LOOP_CENTRE_X + 22} y={LOOP_CENTRE_Y - 34} anchor="start">
        θ
      </Tag>
      <circle cx={LOOP_CENTRE_X} cy={LOOP_CENTRE_Y - LOOP_RADIUS_PX} r={5} className="f2" />
      <Tag x={LOOP_CENTRE_X} y={LOOP_CENTRE_Y - LOOP_RADIUS_PX - 10} tone={2} bold>
        P
      </Tag>
      <circle cx={qX} cy={qY} r={5} className="f5" />
      <Tag x={qX + 6} y={qY - 14} anchor="start" tone={5} bold>
        Q
      </Tag>
      <Tag x={LOOP_CENTRE_X} y={LOOP_CENTRE_Y + LOOP_RADIUS_PX + 22}>
        wire resistance per length
      </Tag>
      <Arrow from={[LOOP_CENTRE_X, LOOP_CENTRE_Y - LOOP_RADIUS_PX]} to={[300, 36]} dashed />
      <Arrow from={[qX, qY]} to={[300, 36]} dashed />
      <rect x={300} y={18} width={90} height={36} rx={4} className="c3" fill="none" />
      <Tag x={345} y={41} tone={3}>
        Ω meter
      </Tag>
    </Sketch>
  );
};

const COIL_LEFT = 150;
const COIL_RIGHT = 270;
const COIL_BOTTOM = 190;
const FIELD_TOP = 150;

export const Q2024_3cDiagram = () => (
  <Sketch
    caption="A square coil of side $L$, $n$ turns, mass $m$ and resistance $R$ falls with speed $v$ into a region of uniform magnetic field $B$ directed into the page. The changing flux drives a counterclockwise induced current, so the magnetic force $F_B$ on the bottom edge is upward, opposing the weight $mg$."
    viewBox="0 0 420 270"
  >
    <rect x={60} y={FIELD_TOP} width={300} height={100} className="f4" fillOpacity={0.12} />
    {[110, 170, 230, 290, 340].map((x) => (
      <g key={x}>
        <PageMark x={x} y={FIELD_TOP + 30} into />
        <PageMark x={x} y={FIELD_TOP + 76} into />
      </g>
    ))}
    <Tag x={346} y={FIELD_TOP + 52} anchor="end" tone={4}>
      B (into page)
    </Tag>
    <rect x={COIL_LEFT} y={COIL_BOTTOM - 100} width={COIL_RIGHT - COIL_LEFT} height={100} className="c1" strokeWidth={3} fill="none" />
    <Arrow from={[COIL_LEFT, COIL_BOTTOM - 40]} to={[COIL_LEFT, COIL_BOTTOM - 70]} tone={5} />
    <Tag x={COIL_LEFT - 8} y={COIL_BOTTOM - 80} anchor="end" tone={5}>
      induced I
    </Tag>
    <Tag x={COIL_RIGHT + 8} y={COIL_BOTTOM - 52} anchor="start">
      n turns, R
    </Tag>
    <Dimension from={[COIL_LEFT, COIL_BOTTOM - 112]} to={[COIL_RIGHT, COIL_BOTTOM - 112]} label="L" labelOffset={[0, -4]} />
    <Arrow from={[COIL_RIGHT + 24, 60]} to={[COIL_RIGHT + 24, 110]} tone={4} label="v" labelOffset={[8, 4]} />
    <Arrow from={[180, COIL_BOTTOM - 50]} to={[180, COIL_BOTTOM - 4]} tone={2} label="mg" labelOffset={[-6, 16]} anchor="end" />
    <Arrow from={[240, COIL_BOTTOM]} to={[240, COIL_BOTTOM - 46]} tone={3} label={<Sym main="F" sub="B" />} labelOffset={[8, 10]} />
  </Sketch>
);
