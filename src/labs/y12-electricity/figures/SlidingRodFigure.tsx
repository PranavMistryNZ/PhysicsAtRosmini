import { LabFigure } from '../../../components/content/LabFigure';
import { Arrow, IntoPage } from './Arrow';
import { Resistor, Wire } from './CircuitSymbols';

const CAPTION = 'A rod slides right along rails in a field into the page. The induced current goes up the rod, so the top end is +, then round the loop anticlockwise through the resistor. That current is in the field, so the rod feels a force F = BIL to the left, opposite to v.';
const TOP_RAIL_Y = 50;
const BOTTOM_RAIL_Y = 190;
const MIDDLE_Y = 120;
const ROD_X = 300;
const FORCE_Y = 175;
const FIELD_XS = [130, 200, 370, 440];
const FIELD_YS = [85, 155];

export const SlidingRodFigure = () => (
  <LabFigure caption={CAPTION}>
    <svg viewBox="0 0 640 240" role="img" aria-label={CAPTION}>
      {FIELD_YS.flatMap((y) => FIELD_XS.map((x) => <IntoPage key={`${x}-${y}`} x={x} y={y} className="mark" />))}

      <Wire points={`80,${TOP_RAIL_Y} 450,${TOP_RAIL_Y}`} />
      <Wire points={`80,${BOTTOM_RAIL_Y} 450,${BOTTOM_RAIL_Y}`} />
      <Wire points={`80,${TOP_RAIL_Y} 80,90`} />
      <Wire points={`80,150 80,${BOTTOM_RAIL_Y}`} />
      <Resistor x={80} y={MIDDLE_Y} vertical />
      <text className="mu" x="100" y="124">R</text>
      <line x1={ROD_X} y1="36" x2={ROD_X} y2="204" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
      <text className="t2" x={ROD_X} y="26" textAnchor="middle" fontSize="16" fontWeight="700">+</text>
      <text className="t3" x={ROD_X} y="226" textAnchor="middle" fontSize="18" fontWeight="700">−</text>

      <Arrow from={[ROD_X + 20, MIDDLE_Y]} to={[ROD_X + 80, MIDDLE_Y]} tone="motion" />
      <text className="t3" x={ROD_X + 50} y="112" textAnchor="middle" fontSize="14" fontWeight="700" fontStyle="italic">v</text>

      <Arrow from={[ROD_X - 15, 150]} to={[ROD_X - 15, 95]} tone="current" />
      <Arrow from={[230, 36]} to={[170, 36]} tone="current" />
      <Arrow from={[170, 204]} to={[230, 204]} tone="current" />
      <Arrow from={[55, 98]} to={[55, 142]} tone="current" />
      <text className="t5" x={ROD_X - 25} y="125" textAnchor="end" fontSize="14" fontWeight="700" fontStyle="italic">I</text>

      <Arrow from={[ROD_X - 8, FORCE_Y]} to={[ROD_X - 75, FORCE_Y]} tone="force" />
      <text className="t2" x={ROD_X - 42} y={FORCE_Y - 8} textAnchor="middle" fontSize="13" fontWeight="700">F = BIL</text>

      <Arrow from={[400, MIDDLE_Y]} to={[400, TOP_RAIL_Y]} tone="measure" />
      <Arrow from={[400, MIDDLE_Y]} to={[400, BOTTOM_RAIL_Y]} tone="measure" />
      <text className="mu" x="410" y="125" fontSize="14" fontWeight="700" fontStyle="italic">L</text>

      <text className="mu" x="480" y="125">B into the page</text>
    </svg>
  </LabFigure>
);
