import { Arrow, Sketch, Sym, Tag } from './drawing';

const CENTRE_X = 210;
const BASE_Y = 180;
const INNER_RADIUS_PX = 110;
const MIDDLE_RADIUS_PX = 120;
const OUTER_RADIUS_PX = 130;
const ENTRANCE_X = CENTRE_X - MIDDLE_RADIUS_PX;
const EXIT_X = CENTRE_X + MIDDLE_RADIUS_PX;
const TOP_Y = BASE_Y - MIDDLE_RADIUS_PX;

/** An upper half circle of the given radius, from its left end to its right end. */
const halfCircle = (radius: number) => `M${CENTRE_X - radius},${BASE_Y} A${radius},${radius} 0 0 1 ${CENTRE_X + radius},${BASE_Y}`;

export const Q2025_3Diagram = () => (
  <Sketch
    caption="Top view of the hemispherical electron energy analyser. X-rays of wavelength $8.30 \times 10^{-10}\ \mathrm{m}$ free electrons from the magnesium. Each enters at the entrance slit, travels the semicircle of radius $R_{\mathrm{mid}}$ midway between the hemispheres ($R_1 = 0.275\ \mathrm{m}$, $R_2 = 0.325\ \mathrm{m}$) and reaches the detector at the exit slit. At the top of the path the electron feels a force $F$ towards the centre, which is opposite to the electric field $E$ between the plates."
    viewBox="0 0 420 262"
  >
    <path d={halfCircle(INNER_RADIUS_PX)} className="c1" />
    <path d={halfCircle(OUTER_RADIUS_PX)} className="c1" />
    <path d={halfCircle(MIDDLE_RADIUS_PX)} className="c3 thin dash" />
    <circle cx={CENTRE_X} cy={BASE_Y} r={2.5} />
    <Tag x={CENTRE_X} y={BASE_Y - 18}>
      <Sym main="V" sub="1" /> (inner)
    </Tag>
    <Tag x={96} y={80} anchor="end">
      <Sym main="V" sub="2" /> (outer)
    </Tag>

    <rect x={55} y={216} width={70} height={16} rx={3} className="f3" />
    <Tag x={90} y={248}>
      magnesium
    </Tag>
    <Arrow from={[6, 224]} to={[53, 224]} tone={2} label="X-ray" labelOffset={[-6, -8]} anchor="end" />
    <Arrow from={[ENTRANCE_X, 214]} to={[ENTRANCE_X, BASE_Y + 4]} tone={4} label="emitted electron" labelOffset={[10, 16]} />
    <Tag x={ENTRANCE_X - 8} y={BASE_Y + 14} anchor="end">
      entrance slit
    </Tag>

    <rect x={EXIT_X - 12} y={BASE_Y + 6} width={24} height={14} rx={2} className="f5" />
    <Tag x={EXIT_X + 18} y={BASE_Y + 11} anchor="start">
      detector
    </Tag>
    <Tag x={EXIT_X + 18} y={BASE_Y + 25} anchor="start">
      (exit slit)
    </Tag>

    <circle cx={CENTRE_X} cy={TOP_Y} r={4.5} className="f4" />
    <Arrow from={[CENTRE_X, TOP_Y]} to={[CENTRE_X + 56, TOP_Y]} tone={4} label="v" labelOffset={[-2, -8]} anchor="start" />
    <Arrow from={[CENTRE_X, TOP_Y + 4]} to={[CENTRE_X, TOP_Y + 38]} tone={2} label="F" labelOffset={[8, 4]} />
    <Arrow from={[CENTRE_X, TOP_Y - 6]} to={[CENTRE_X, TOP_Y - 36]} tone={5} label="E" labelOffset={[8, 6]} />

    <line x1={CENTRE_X + INNER_RADIUS_PX} y1={BASE_Y} x2={CENTRE_X + INNER_RADIUS_PX} y2={BASE_Y + 52} className="guide" />
    <line x1={CENTRE_X + OUTER_RADIUS_PX} y1={BASE_Y} x2={CENTRE_X + OUTER_RADIUS_PX} y2={BASE_Y + 64} className="guide" />
    <Arrow from={[CENTRE_X, BASE_Y + 48]} to={[CENTRE_X + INNER_RADIUS_PX, BASE_Y + 48]} label={<Sym main="R" sub="1" />} labelOffset={[-36, -12]} />
    <Arrow from={[CENTRE_X, BASE_Y + 62]} to={[CENTRE_X + OUTER_RADIUS_PX, BASE_Y + 62]} label={<Sym main="R" sub="2" />} labelOffset={[6, 4]} />
    <Tag x={CENTRE_X - 14} y={BASE_Y + 62} anchor="end">
      <Sym main="R" sub="mid" /> = r
    </Tag>
  </Sketch>
);
