import type { ReactNode } from 'react';
import { Arrow, Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';

const LEFT = 130;
const RIGHT = 400;
const TOP = 50;
const BOTTOM = 210;
const FIELD_LINE_XS = [170, 260, 350] as const;
const FIELD_LINE_INSET = 14;
const GAP_X = 450;

type PlatesDiagramProps = {
  readonly label: string;
  readonly gapText: string;
  readonly voltageText: string;
  /** The particle drawn between the plates. */
  readonly children: ReactNode;
};

/** Two horizontal plates, the top one positive, with field lines pointing down and the gap marked. */
export const PlatesDiagram = ({ label, gapText, voltageText, children }: PlatesDiagramProps) => (
  <Diagram width={520} height={270} label={label}>
    <line x1={LEFT} y1={TOP} x2={RIGHT} y2={TOP} stroke="currentColor" strokeWidth={4} />
    <line x1={LEFT} y1={BOTTOM} x2={RIGHT} y2={BOTTOM} stroke="currentColor" strokeWidth={4} />
    <Label x={LEFT - 14} y={TOP + 5} anchor="end">
      +
    </Label>
    <Label x={LEFT - 14} y={BOTTOM + 5} anchor="end">
      −
    </Label>
    {FIELD_LINE_XS.map((x) => (
      <Arrow key={x} from={[x, TOP + FIELD_LINE_INSET]} to={[x, BOTTOM - FIELD_LINE_INSET]} />
    ))}
    <Measure from={[GAP_X, TOP]} to={[GAP_X, BOTTOM]} label={gapText} side="right" />
    <Label x={(LEFT + RIGHT) / 2} y={BOTTOM + 40}>
      {voltageText}
    </Label>
    {children}
  </Diagram>
);

export const PLATE_TOP = TOP;
export const PLATE_BOTTOM = BOTTOM;
