import { Cell, Wire } from '../../y12-electricity/figures/CircuitSymbols';
import { Arrow, Dimension, Sketch, Sym, Tag } from '../papers/diagrams/drawing';
import { Capacitor, Switch } from '../papers/diagrams/circuitParts';
import { Axes, GRAPH_VIEWBOX, Level, Marker, Plot, plotPath, createGraph, type GraphAxis } from './graph';

/** Work done on the slab as a multiple of C0 V^2 / 2, with the battery connected (V constant). */
export const workConstantV = (kappa: number) => kappa - 1;
/** Work done on the slab as a multiple of C0 V^2 / 2, with the battery disconnected (Q constant). */
export const workConstantQ = (kappa: number) => 1 - 1 / kappa;

const KAPPA_AXIS: GraphAxis = {
  min: 1,
  max: 6,
  label: 'κ',
  ticks: [1, 2, 3, 4, 5, 6].map((value) => ({ value, label: String(value) })),
};
const WORK_AXIS: GraphAxis = {
  min: 0,
  max: 5,
  label: 'W / (½C₀V²)',
  ticks: [0, 1, 2, 3, 4, 5].map((value) => ({ value, label: String(value) })),
};
const WORK_GRAPH = createGraph(KAPPA_AXIS, WORK_AXIS);

const TOP_PLATE_Y = 50;
const BOTTOM_PLATE_Y = 142;
const PLATE_THICKNESS = 8;
const PLATE_RIGHT = 320;

export const DielectricSituation = () => (
  <Sketch
    viewBox="0 0 420 200"
    caption="A dielectric slab of constant $\kappa$ slides between the plates of a parallel plate capacitor, each of area $A$ and a distance $d$ apart. The field pulls the slab in."
  >
    <rect x={100} y={TOP_PLATE_Y} width={PLATE_RIGHT - 100} height={PLATE_THICKNESS} />
    <rect x={100} y={BOTTOM_PLATE_Y} width={PLATE_RIGHT - 100} height={PLATE_THICKNESS} />
    <rect x={40} y={TOP_PLATE_Y + PLATE_THICKNESS + 4} width={180} height={BOTTOM_PLATE_Y - TOP_PLATE_Y - PLATE_THICKNESS - 8} className="c4 thin" />
    <Tag x={165} y={104} tone={4}>
      slab, constant κ
    </Tag>
    <Arrow from={[48, 100]} to={[96, 100]} tone={2} label="F" labelOffset={[-26, -8]} />
    <Tag x={210} y={36}>
      plate area A
    </Tag>
    <Tag x={PLATE_RIGHT + 6} y={TOP_PLATE_Y + 8} anchor="start">
      +Q
    </Tag>
    <Tag x={PLATE_RIGHT + 6} y={BOTTOM_PLATE_Y + 8} anchor="start">
      -Q
    </Tag>
    <Dimension from={[368, TOP_PLATE_Y + PLATE_THICKNESS]} to={[368, BOTTOM_PLATE_Y]} label="d" labelOffset={[12, 4]} />
  </Sketch>
);

const SWITCH_Y = 46;

/** A battery, a switch and the capacitor in a loop, the switch closed or open. */
const SlabLoop = ({ left, isClosed, title }: { readonly left: number; readonly isClosed: boolean; readonly title: string }) => {
  const switchX = left + 65;
  const capacitorX = left + 130;

  return (
    <g>
      <Tag x={left + 65} y={14}>
        {title}
      </Tag>
      <Wire points={`${left},70 ${left},${SWITCH_Y} ${switchX - 30},${SWITCH_Y}`} />
      <Switch x={switchX} y={SWITCH_Y} isClosed={isClosed} />
      <Wire points={`${switchX + 30},${SWITCH_Y} ${capacitorX},${SWITCH_Y} ${capacitorX},70`} />
      <Cell x={left} y={100} vertical />
      <Capacitor x={capacitorX} y={100} vertical />
      <Tag x={capacitorX + 16} y={104} anchor="start">
        <Sym main="κC" sub="0" />
      </Tag>
      <Wire points={`${capacitorX},130 ${capacitorX},170 ${left},170 ${left},130`} />
    </g>
  );
};

export const DielectricCircuits = () => (
  <Sketch
    viewBox="0 0 440 190"
    caption="Left: the battery stays connected, so $V$ stays fixed and the battery supplies extra charge. Right: the switch is open, so the charge $Q$ on the plates is fixed and $V$ falls."
  >
    <SlabLoop left={40} isClosed title="Switch closed: V constant" />
    <SlabLoop left={250} isClosed={false} title="Switch open: Q constant" />
  </Sketch>
);

export const DielectricGraph = () => (
  <Sketch
    viewBox={GRAPH_VIEWBOX}
    caption="Work done on the slab, in units of $C_0V^2/2$, against $\kappa$. At constant $V$ it grows without limit. At constant $Q$ it levels off at the original stored energy. The dots mark $\kappa = 3$ from the worked example."
  >
    <Axes graph={WORK_GRAPH} />
    <Level graph={WORK_GRAPH} value={1} label="constant Q limit: W → U" />
    <Plot d={plotPath(WORK_GRAPH, workConstantV)} />
    <Plot d={plotPath(WORK_GRAPH, workConstantQ)} tone={4} />
    <Marker graph={WORK_GRAPH} at={[3, workConstantV(3)]} label="constant V: 576 nJ" offset={[-10, -8]} anchor="end" />
    <Marker graph={WORK_GRAPH} at={[3, workConstantQ(3)]} label="constant Q: 192 nJ" offset={[10, 18]} guides={false} />
  </Sketch>
);
