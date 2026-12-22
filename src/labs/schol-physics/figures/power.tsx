import { Junction, Resistor, Cell, Wire } from '../../y12-electricity/figures/CircuitSymbols';
import { Arrow, Sketch, Tag } from '../papers/diagrams/drawing';
import { Axes, GRAPH_VIEWBOX, Level, Marker, Plot, plotPath, createGraph, type GraphAxis } from './graph';

const EMF_VOLTS = 3;
const INTERNAL_OHMS = 2;

export const loadPower = (loadOhms: number, emfVolts = EMF_VOLTS, internalOhms = INTERNAL_OHMS) => (emfVolts ** 2 * loadOhms) / (loadOhms + internalOhms) ** 2;
export const efficiency = (loadOhms: number, internalOhms = INTERNAL_OHMS) => loadOhms / (loadOhms + internalOhms);

const LOAD_AXIS: GraphAxis = {
  min: 0,
  max: 10,
  label: 'R (Ω)',
  ticks: [0, 2, 4, 6, 8, 10].map((value) => ({ value, label: String(value) })),
};
const POWER_AXIS: GraphAxis = {
  min: 0,
  max: 1.5,
  label: 'P (W)',
  ticks: [0, 0.5, 1, 1.5].map((value) => ({ value, label: value.toFixed(1) })),
};
const EFFICIENCY_AXIS: GraphAxis = {
  min: 0,
  max: 1.2,
  label: 'efficiency',
  ticks: [0, 0.5, 1].map((value) => ({ value, label: `${value * 100}%` })),
};
const POWER_GRAPH = createGraph(LOAD_AXIS, POWER_AXIS);
const EFFICIENCY_GRAPH = createGraph(LOAD_AXIS, EFFICIENCY_AXIS);

/** One real battery (emf and internal resistance r) with the current I round the loop. */
const BatteryLoop = () => (
  <g>
    <rect x={24} y={4} width={186} height={190} rx={8} className="guide" />
    <Tag x={140} y={118}>
      real battery
    </Tag>
    <Wire points="60,70 60,30 120,30" />
    <Cell x={60} y={100} vertical />
    <Tag x={44} y={104} anchor="end">
      ε
    </Tag>
    <Resistor x={150} y={30} />
    <Tag x={150} y={56}>
      r
    </Tag>
    <Wire points="180,30 340,30 340,70" />
    <Resistor x={340} y={100} vertical />
    <Tag x={356} y={104} anchor="start">
      R
    </Tag>
    <Wire points="340,130 340,170 60,170 60,130" />
    <Arrow from={[230, 18]} to={[290, 18]} tone={2} label="I" labelOffset={[8, 5]} />
  </g>
);

export const PowerSituation = () => (
  <Sketch
    viewBox="0 0 420 200"
    caption="A battery of emf $\varepsilon$ and internal resistance $r$ drives a load $R$. The same current $I$ flows through $r$ and $R$, so the load gets $I^2R$."
  >
    <BatteryLoop />
  </Sketch>
);

export const PowerGraph = () => (
  <Sketch
    viewBox={GRAPH_VIEWBOX}
    caption="Power in the load against $R$ for $\varepsilon = 3.0\ \mathrm{V}$ and $r = 2.0\ \Omega$. $P$ rises from zero, peaks at $R = r$, then falls back towards zero."
  >
    <Axes graph={POWER_GRAPH} />
    <Plot d={plotPath(POWER_GRAPH, loadPower)} />
    <Marker graph={POWER_GRAPH} at={[INTERNAL_OHMS, loadPower(INTERNAL_OHMS)]} label="R = r: Pmax = ε²/4r = 1.125 W" offset={[10, -10]} />
  </Sketch>
);

export const EfficiencyGraph = () => (
  <Sketch
    viewBox={GRAPH_VIEWBOX}
    caption="Efficiency $R/(R + r)$ against $R$ for $r = 2.0\ \Omega$. It is 50% at maximum power and keeps rising, so maximum power is not maximum efficiency."
  >
    <Axes graph={EFFICIENCY_GRAPH} />
    <Level graph={EFFICIENCY_GRAPH} value={1} label="100%" />
    <Plot d={plotPath(EFFICIENCY_GRAPH, efficiency)} tone={4} />
    <Marker graph={EFFICIENCY_GRAPH} at={[INTERNAL_OHMS, 0.5]} label="50% at R = r" offset={[10, 18]} />
  </Sketch>
);

const TOP = 30;
const BOTTOM = 190;

const LoadBranch = ({ x }: { readonly x: number }) => (
  <g>
    <Junction x={x} y={TOP} />
    <Junction x={x} y={BOTTOM} />
    <Wire points={`${x},${TOP} ${x},80`} />
    <Resistor x={x} y={110} vertical />
    <Tag x={x + 14} y={114} anchor="start">
      4.0 Ω
    </Tag>
    <Wire points={`${x},140 ${x},${BOTTOM}`} />
  </g>
);

export const PowerParallelLoads = () => (
  <Sketch
    viewBox="0 0 440 210"
    caption="Two 4.0 Ω loads in parallel make 2.0 Ω, which equals $r$, so together they receive the maximum power and each gets half."
  >
    <Wire points={`80,80 80,${TOP} 130,${TOP}`} />
    <Cell x={80} y={110} vertical />
    <Tag x={64} y={114} anchor="end">
      ε = 3.0 V
    </Tag>
    <Resistor x={160} y={TOP} />
    <Tag x={160} y={56}>
      r = 2.0 Ω
    </Tag>
    <Wire points={`190,${TOP} 370,${TOP}`} />
    <LoadBranch x={270} />
    <LoadBranch x={370} />
    <Wire points={`80,140 80,${BOTTOM} 370,${BOTTOM}`} />
  </Sketch>
);
