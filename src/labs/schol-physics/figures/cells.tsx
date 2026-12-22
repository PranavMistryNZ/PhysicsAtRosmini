import { Cell, Junction, Resistor, Wire } from '../../y12-electricity/figures/CircuitSymbols';
import { Arrow, Dimension, Rotation, Sketch, Sym, Tag } from '../papers/diagrams/drawing';
import { Axes, GRAPH_VIEWBOX, Level, Plot, plotPath, createGraph, type GraphAxis } from './graph';

type CellSpec = { readonly emf: number; readonly internalOhms: number };

/** The two cells of the worked example: 1.5 V with 1.0 ohm and 1.2 V with 0.50 ohm. */
const FIRST: CellSpec = { emf: 1.5, internalOhms: 1 };
const SECOND: CellSpec = { emf: 1.2, internalOhms: 0.5 };

/** Terminal voltage of the two cells in parallel across a load. */
export const parallelVoltage = (loadOhms: number, first: CellSpec = FIRST, second: CellSpec = SECOND) =>
  (first.emf / first.internalOhms + second.emf / second.internalOhms) / (1 / loadOhms + 1 / first.internalOhms + 1 / second.internalOhms);

const LOAD_AXIS: GraphAxis = {
  min: 0,
  max: 10,
  label: 'R (Ω)',
  ticks: [0, 2, 4, 6, 8, 10].map((value) => ({ value, label: String(value) })),
};
const VOLTAGE_AXIS: GraphAxis = {
  min: 0,
  max: 1.6,
  label: 'V (V)',
  ticks: [0, 0.5, 1, 1.5].map((value) => ({ value, label: value.toFixed(1) })),
};
const VOLTAGE_GRAPH = createGraph(LOAD_AXIS, VOLTAGE_AXIS);

const TOP = 30;
const BOTTOM = 215;
const FIRST_X = 90;
const SECOND_X = 210;
const LOAD_X = 330;

/** One cell with its internal resistance below it, and the current leaving the positive (top) end. */
const CellBranch = ({ x, index }: { readonly x: number; readonly index: '1' | '2' }) => (
  <g>
    <Wire points={`${x},${TOP} ${x},65`} />
    <Cell x={x} y={95} vertical />
    <Tag x={x - 16} y={99} anchor="end">
      <Sym main="ε" sub={index} />
    </Tag>
    <Resistor x={x} y={155} vertical />
    <Tag x={x + 16} y={159} anchor="start">
      <Sym main="r" sub={index} />
    </Tag>
    <Wire points={`${x},185 ${x},${BOTTOM}`} />
    <Arrow from={[x + 12, 60]} to={[x + 12, 38]} tone={2} label={<Sym main="I" sub={index} />} labelOffset={[8, 8]} />
  </g>
);

export const CellsSituation = () => (
  <Sketch
    viewBox="0 0 440 240"
    caption="Two cells in parallel across a load $R$. Both cells and the load share one terminal voltage $V$, and the two cell currents add to give the load current $I$."
  >
    <Wire points={`${FIRST_X},${TOP} ${LOAD_X},${TOP}`} />
    <Wire points={`${FIRST_X},${BOTTOM} ${LOAD_X},${BOTTOM}`} />
    <CellBranch x={FIRST_X} index="1" />
    <CellBranch x={SECOND_X} index="2" />
    <Junction x={SECOND_X} y={TOP} />
    <Junction x={SECOND_X} y={BOTTOM} />
    <Wire points={`${LOAD_X},${TOP} ${LOAD_X},95`} />
    <Resistor x={LOAD_X} y={125} vertical />
    <Tag x={LOAD_X + 16} y={129} anchor="start">
      R
    </Tag>
    <Wire points={`${LOAD_X},155 ${LOAD_X},${BOTTOM}`} />
    <Arrow from={[LOAD_X + 12, 48]} to={[LOAD_X + 12, 82]} tone={2} label="I" labelOffset={[8, 0]} />
    <Dimension from={[270, TOP + 6]} to={[270, BOTTOM - 6]} label="V" labelOffset={[12, 4]} />
  </Sketch>
);

const CIRCULATION_LEFT = 80;
const CIRCULATION_RIGHT = 300;

export const CellsNoLoad = () => (
  <Sketch
    viewBox="0 0 400 240"
    caption="With no load the cells form one loop. The stronger cell (left) drives a current round the loop and charges the weaker cell, whose emf opposes it."
  >
    <Wire points={`${CIRCULATION_LEFT},${TOP} ${CIRCULATION_RIGHT},${TOP}`} />
    <Wire points={`${CIRCULATION_LEFT},${BOTTOM} ${CIRCULATION_RIGHT},${BOTTOM}`} />
    <Wire points={`${CIRCULATION_LEFT},${TOP} ${CIRCULATION_LEFT},65`} />
    <Cell x={CIRCULATION_LEFT} y={95} vertical />
    <Tag x={CIRCULATION_LEFT - 16} y={99} anchor="end">
      <Sym main="ε" sub="1" /> = 1.5 V
    </Tag>
    <Resistor x={CIRCULATION_LEFT} y={155} vertical />
    <Tag x={CIRCULATION_LEFT + 16} y={159} anchor="start">
      <Sym main="r" sub="1" /> = 1.0 Ω
    </Tag>
    <Wire points={`${CIRCULATION_LEFT},185 ${CIRCULATION_LEFT},${BOTTOM}`} />
    <Wire points={`${CIRCULATION_RIGHT},${TOP} ${CIRCULATION_RIGHT},65`} />
    <Cell x={CIRCULATION_RIGHT} y={95} vertical />
    <Tag x={CIRCULATION_RIGHT - 16} y={99} anchor="end">
      <Sym main="ε" sub="2" /> = 1.2 V
    </Tag>
    <Resistor x={CIRCULATION_RIGHT} y={155} vertical />
    <Tag x={CIRCULATION_RIGHT + 16} y={159} anchor="start">
      <Sym main="r" sub="2" /> = 0.50 Ω
    </Tag>
    <Wire points={`${CIRCULATION_RIGHT},185 ${CIRCULATION_RIGHT},${BOTTOM}`} />
    <Rotation centre={[190, 122]} radius={30} startDegrees={-60} endDegrees={230} tone={2} label="I" />
    <Tag x={190} y={175}>
      I = 0.20 A
    </Tag>
  </Sketch>
);

export const CellsGraph = () => (
  <Sketch
    viewBox={GRAPH_VIEWBOX}
    caption="Terminal voltage against load for the two cells of the worked example (1.5 V with 1.0 Ω, 1.2 V with 0.50 Ω). $V$ falls to zero as $R$ goes to zero and levels off at the no-load value, between the two emfs."
  >
    <Axes graph={VOLTAGE_GRAPH} />
    <Level graph={VOLTAGE_GRAPH} value={1.3} label="R → ∞: V = 1.30 V" />
    <Plot d={plotPath(VOLTAGE_GRAPH, (loadOhms) => parallelVoltage(loadOhms))} />
  </Sketch>
);
