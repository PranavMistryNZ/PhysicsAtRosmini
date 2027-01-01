import { Wire, Resistor } from '../../y12-electricity/figures/CircuitSymbols';
import { Arrow, arcPath, Sketch, Sym, Tag } from '../papers/diagrams/drawing';
import { AcSource, Capacitor, Inductor } from '../papers/diagrams/circuitParts';
import { Axes, GRAPH_VIEWBOX, Level, Marker, Plot, createGraph, plotPath, type GraphAxis } from './graph';

/** The worked example: L = 0.100 H, C = 2.5 uF, R = 20 ohm. */
const COIL_HENRIES = 0.1;
const CAPACITOR_FARADS = 2.5e-6;
const RESISTANCE_OHMS = 20;
export const RESONANT_RAD_PER_S = 1 / Math.sqrt(COIL_HENRIES * CAPACITOR_FARADS);

export const inductiveReactance = (omega: number) => omega * COIL_HENRIES;
export const capacitiveReactance = (omega: number) => 1 / (omega * CAPACITOR_FARADS);
export const impedance = (omega: number) => Math.hypot(RESISTANCE_OHMS, inductiveReactance(omega) - capacitiveReactance(omega));
/** Current as a fraction of its value at resonance, where Z = R. */
export const relativeCurrent = (omega: number) => RESISTANCE_OHMS / impedance(omega);

const OMEGA_AXIS: GraphAxis = {
  min: 0,
  max: 4000,
  label: 'ω (rad/s)',
  ticks: [0, 1000, 2000, 3000, 4000].map((value) => ({ value, label: String(value) })),
};
const REACTANCE_AXIS: GraphAxis = {
  min: 0,
  max: 400,
  label: 'X (Ω)',
  ticks: [0, 100, 200, 300, 400].map((value) => ({ value, label: String(value) })),
};
const CURRENT_AXIS: GraphAxis = {
  min: 0,
  max: 1.1,
  label: 'I / I at resonance',
  ticks: [0, 0.5, 1].map((value) => ({ value, label: String(value) })),
};
const REACTANCE_GRAPH = createGraph(OMEGA_AXIS, REACTANCE_AXIS);
const CURRENT_GRAPH = createGraph(OMEGA_AXIS, CURRENT_AXIS);

const SECOND_FREQUENCY = 2666.7;
const FIRST_FREQUENCY = RESONANT_RAD_PER_S ** 2 / SECOND_FREQUENCY;

export const LcrCircuit = () => (
  <Sketch
    viewBox="0 0 420 200"
    caption="Series LCR circuit. The same alternating current $I$ flows through the resistor, the coil and the capacitor, driven by a supply of angular frequency $\omega$."
  >
    <AcSource x={60} y={100} vertical />
    <Tag x={36} y={104} anchor="end">
      ω
    </Tag>
    <Wire points="60,70 60,30 100,30" />
    <Resistor x={130} y={30} />
    <Tag x={130} y={56}>
      R
    </Tag>
    <Wire points="160,30 190,30" />
    <Inductor x={220} y={30} />
    <Tag x={220} y={56}>
      L
    </Tag>
    <Wire points="250,30 280,30" />
    <Capacitor x={310} y={30} />
    <Tag x={310} y={56}>
      C
    </Tag>
    <Wire points="340,30 370,30 370,170 60,170 60,130" />
    <Arrow from={[390, 80]} to={[390, 120]} tone={2} label="I" labelOffset={[8, 0]} />
  </Sketch>
);

export const LcrReactanceGraph = () => (
  <Sketch
    viewBox={GRAPH_VIEWBOX}
    caption="Reactances against $\omega$ for $L = 0.100\ \mathrm{H}$ and $C = 2.5\ \mu\mathrm{F}$. $X_L$ rises with $\omega$, $X_C$ falls, and they are equal at the resonant frequency $\omega_0 = 2000\ \mathrm{rad/s}$."
  >
    <Axes graph={REACTANCE_GRAPH} />
    <Plot d={plotPath(REACTANCE_GRAPH, inductiveReactance)} tone={5} />
    <Plot d={plotPath(REACTANCE_GRAPH, capacitiveReactance)} tone={4} />
    <Tag x={290} y={50} tone={5} anchor="end">
      <Sym main="X" sub="L" /> = ωL
    </Tag>
    <Tag x={330} y={162} tone={4} anchor="middle">
      <Sym main="X" sub="C" /> = 1/(ωC)
    </Tag>
    <Marker graph={REACTANCE_GRAPH} at={[RESONANT_RAD_PER_S, inductiveReactance(RESONANT_RAD_PER_S)]} label={<Sym main="ω" sub="0" />} offset={[10, 24]} />
  </Sketch>
);

export const LcrCurrentGraph = () => (
  <Sketch
    viewBox={GRAPH_VIEWBOX}
    caption="Current against $\omega$ for $R = 20\ \Omega$. The current peaks at $\omega_0$. Two frequencies, one each side, give the same current, and $\omega_0$ is the geometric mean of them: $\omega_1\omega_2 = \omega_0^2$."
  >
    <Axes graph={CURRENT_GRAPH} />
    <Level graph={CURRENT_GRAPH} value={relativeCurrent(FIRST_FREQUENCY)} />
    <Plot d={plotPath(CURRENT_GRAPH, relativeCurrent)} />
    <Marker graph={CURRENT_GRAPH} at={[RESONANT_RAD_PER_S, 1]} label={<><Sym main="ω" sub="0" /> = 2000</>} offset={[12, 6]} />
    <Marker graph={CURRENT_GRAPH} at={[FIRST_FREQUENCY, relativeCurrent(FIRST_FREQUENCY)]} label={<><Sym main="ω" sub="1" /> = 1500</>} offset={[-8, -8]} anchor="end" />
    <Marker graph={CURRENT_GRAPH} at={[SECOND_FREQUENCY, relativeCurrent(SECOND_FREQUENCY)]} label={<><Sym main="ω" sub="2" /> = 2667</>} offset={[8, -8]} />
  </Sketch>
);

const ORIGIN_X = 150;
const BASE_Y = 215;
const TOP_Y = 15;
const NET_TIP_Y = 127.5;
const RESISTANCE_X = ORIGIN_X + 15;
const PHASE_DEGREES = (Math.atan2(BASE_Y - NET_TIP_Y, 15) * 180) / Math.PI;

/** Impedance triangle at ω₂ = 2667 rad/s: R = 20 Ω, X_L = 267 Ω, X_C = 150 Ω, drawn to one scale. */
export const LcrImpedance = () => (
  <Sketch
    viewBox="0 0 300 240"
    caption="Impedance at $\omega_2 = 2667\ \mathrm{rad/s}$, drawn to scale. $X_C$ is taken from the top of $X_L$, leaving $X = X_L - X_C$, which is at right angles to $R$. $Z$ is the hypotenuse and $\phi$ is the phase angle."
  >
    <line x1={60} y1={BASE_Y} x2={ORIGIN_X} y2={BASE_Y} className="guide" />
    <line x1={60} y1={TOP_Y} x2={100} y2={TOP_Y} className="guide" />
    <line x1={100} y1={NET_TIP_Y} x2={RESISTANCE_X} y2={NET_TIP_Y} className="guide" />
    <Arrow from={[60, BASE_Y]} to={[60, TOP_Y]} tone={5} />
    <Tag x={68} y={120} tone={5} anchor="start">
      <Sym main="X" sub="L" />
    </Tag>
    <Arrow from={[100, TOP_Y]} to={[100, NET_TIP_Y]} tone={4} />
    <Tag x={108} y={75} tone={4} anchor="start">
      <Sym main="X" sub="C" />
    </Tag>
    <Arrow from={[ORIGIN_X, BASE_Y]} to={[RESISTANCE_X, BASE_Y]} tone={1} label="R" labelOffset={[8, 16]} />
    <Arrow from={[RESISTANCE_X, BASE_Y]} to={[RESISTANCE_X, NET_TIP_Y]} dashed />
    <Tag x={RESISTANCE_X + 14} y={175} anchor="start">
      X = <Sym main="X" sub="L" /> - <Sym main="X" sub="C" />
    </Tag>
    <Arrow from={[ORIGIN_X, BASE_Y]} to={[RESISTANCE_X, NET_TIP_Y]} tone={2} label="Z" labelOffset={[8, 0]} />
    <path d={arcPath([ORIGIN_X, BASE_Y], 30, 0, -PHASE_DEGREES)} className="ax thin" />
    <Tag x={ORIGIN_X - 16} y={BASE_Y - 20} anchor="end">
      φ
    </Tag>
  </Sketch>
);
