import { Cell, Junction, Meter, Resistor, Wire } from '../../../y12-electricity/figures/CircuitSymbols';
import { Arrow, Sketch, Sym, Tag } from './drawing';
import { AcSource, Capacitor, Inductor } from './circuitParts';

const TOP = 40;
const BOTTOM = 180;
const MIDDLE = 110;
const PARALLEL_X = [330, 370, 410];
const SERIES_Y = [70, 110, 150];

export const Q2025_1Diagram = () => (
  <Sketch
    caption="The three circuits in part (a). Each cell is ideal with emf $\varepsilon$ and no internal resistance, and each circuit drives the same resistor $R$: one cell, three cells in series, three cells in parallel."
    viewBox="0 0 490 205"
  >
    <Tag x={75} y={18} bold>
      Circuit 1: one cell
    </Tag>
    <Cell x={30} y={MIDDLE} vertical />
    <Resistor x={120} y={MIDDLE} vertical />
    <Wire points={`30,${MIDDLE - 30} 30,${TOP} 120,${TOP} 120,${MIDDLE - 30}`} />
    <Wire points={`30,${MIDDLE + 30} 30,${BOTTOM} 120,${BOTTOM} 120,${MIDDLE + 30}`} />
    <Tag x={56} y={MIDDLE + 4} anchor="start">
      ε
    </Tag>
    <Tag x={135} y={MIDDLE + 4} anchor="start">
      R
    </Tag>

    <Tag x={225} y={18} bold>
      Circuit 2: three in series
    </Tag>
    {SERIES_Y.map((y) => (
      <Cell key={y} x={190} y={y} vertical />
    ))}
    <Resistor x={280} y={MIDDLE} vertical />
    <Wire points={`190,${SERIES_Y[0]! - 30} 190,${TOP} 280,${TOP} 280,${MIDDLE - 30}`} />
    <Wire points={`190,${SERIES_Y[2]! + 30} 190,${BOTTOM} 280,${BOTTOM} 280,${MIDDLE + 30}`} />
    <Tag x={214} y={SERIES_Y[1]! + 4} anchor="start">
      ε each
    </Tag>
    <Tag x={295} y={MIDDLE + 4} anchor="start">
      R
    </Tag>

    <Tag x={400} y={18} bold>
      Circuit 3: three in parallel
    </Tag>
    {PARALLEL_X.map((x) => (
      <g key={x}>
        <Cell x={x} y={MIDDLE} vertical />
        <Wire points={`${x},${TOP} ${x},${MIDDLE - 30}`} />
        <Wire points={`${x},${MIDDLE + 30} ${x},${BOTTOM}`} />
        <Junction x={x} y={TOP} />
        <Junction x={x} y={BOTTOM} />
      </g>
    ))}
    <Resistor x={455} y={MIDDLE} vertical />
    <Wire points={`${PARALLEL_X[0]},${TOP} 455,${TOP} 455,${MIDDLE - 30}`} />
    <Wire points={`${PARALLEL_X[0]},${BOTTOM} 455,${BOTTOM} 455,${MIDDLE + 30}`} />
    <Tag x={470} y={MIDDLE + 4} anchor="start">
      R
    </Tag>
    <Tag x={370} y={BOTTOM + 20}>
      ε each
    </Tag>
  </Sketch>
);

const RESISTOR_X = 280;
const CELL_X = 70;

export const Q2025_1bDiagram = () => (
  <Sketch
    caption="A real cell: an ideal emf $\varepsilon$ in series with its internal resistance $r$, driving the load resistor $R$. The same current $I$ flows through the emf, $r$ and $R$."
    viewBox="0 0 420 210"
  >
    <rect x={30} y={30} width={170} height={150} rx={8} className="guide" />
    <Tag x={115} y={22}>
      real cell
    </Tag>
    <Cell x={CELL_X} y={110} vertical />
    <Resistor x={150} y={TOP} />
    <Resistor x={RESISTOR_X} y={110} vertical />
    <Wire points={`${CELL_X},80 ${CELL_X},${TOP} 120,${TOP}`} />
    <Wire points={`180,${TOP} ${RESISTOR_X},${TOP} ${RESISTOR_X},80`} />
    <Wire points={`${CELL_X},140 ${CELL_X},${BOTTOM} ${RESISTOR_X},${BOTTOM} ${RESISTOR_X},140`} />
    <Tag x={CELL_X + 20} y={114} anchor="start">
      ε
    </Tag>
    <Tag x={150} y={TOP + 30}>
      r
    </Tag>
    <Tag x={RESISTOR_X + 16} y={114} anchor="start">
      R (load)
    </Tag>
    <Arrow from={[200, TOP + 24]} to={[260, TOP + 24]} tone={3} label="I" labelOffset={[-30, -6]} />
    <Tag x={210} y={BOTTOM + 22}>
      V across R = I R, V across r = I r
    </Tag>
  </Sketch>
);

export const Q2025_1cDiagram = () => (
  <Sketch
    caption="The series AC circuit in part (c). A real inductor (inductance $L$ in series with its internal resistance $r = 72.0\ \Omega$) and an ideal capacitor $C$ run from an ideal supply $V_S$ at frequency $f$. The current is $I = 2.20 \times 10^{-2}\ \mathrm{A}$ and the voltmeter across the real inductor reads $V = 4.20\ \mathrm{V}$, which leads $V_S$ by 120 degrees."
    viewBox="0 0 470 235"
  >
    <AcSource x={50} y={110} vertical />
    <Wire points="50,80 50,40 130,40" />
    <Meter x={160} y={40} letter="A" />
    <Wire points="190,40 215,40" />
    <Inductor x={245} y={40} />
    <Resistor x={305} y={40} />
    <Wire points="335,40 420,40 420,110" />
    <Capacitor x={420} y={140} vertical />
    <Wire points="420,170 420,200 50,200 50,140" />
    <rect x={215} y={22} width={150} height={36} rx={6} className="guide" />
    <Tag x={290} y={16}>
      real inductor
    </Tag>
    <Tag x={245} y={74}>
      L
    </Tag>
    <Tag x={305} y={74}>
      r = 72.0 Ω
    </Tag>
    <Wire points="215,40 215,100 260,100" />
    <Wire points="320,100 365,100 365,40" />
    <Meter x={290} y={100} letter="V" />
    <Tag x={290} y={134}>
      V = 4.20 V
    </Tag>
    <Tag x={74} y={114} anchor="start">
      <Sym main="V" sub="S" />, f
    </Tag>
    <Tag x={440} y={144} anchor="start">
      C
    </Tag>
    <Tag x={160} y={76}>
      I = 2.20 × 10⁻² A
    </Tag>
    <Arrow from={[225, 218]} to={[155, 218]} tone={3} label="I" labelOffset={[-12, 4]} anchor="end" />
    <Junction x={215} y={40} />
    <Junction x={365} y={40} />
  </Sketch>
);

export const Q2025_1dDiagram = () => (
  <Sketch
    caption="An ideal inductor, resistor and capacitor in series with an AC supply. The same current $I$ flows through all three, giving voltages $V_L$, $V_R$ and $V_C$ that are compared with the supply voltage $V_S$."
    viewBox="0 0 470 215"
  >
    <AcSource x={50} y={105} vertical />
    <Wire points="50,75 50,40 90,40" />
    <Inductor x={120} y={40} />
    <Resistor x={225} y={40} />
    <Wire points="150,40 195,40" />
    <Wire points="255,40 330,40" />
    <Capacitor x={360} y={40} />
    <Wire points="390,40 430,40 430,170 50,170 50,135" />
    <Tag x={74} y={109} anchor="start">
      <Sym main="V" sub="S" />
    </Tag>
    <Tag x={120} y={14}>
      L
    </Tag>
    <Tag x={225} y={14}>
      R
    </Tag>
    <Tag x={360} y={14}>
      C
    </Tag>
    <Tag x={120} y={76} tone={4}>
      <Sym main="V" sub="L" /> = I X<tspan baselineShift="sub" fontSize="9">L</tspan>
    </Tag>
    <Tag x={225} y={76} tone={3}>
      <Sym main="V" sub="R" /> = I R
    </Tag>
    <Tag x={360} y={76} tone={5}>
      <Sym main="V" sub="C" /> = I X<tspan baselineShift="sub" fontSize="9">C</tspan>
    </Tag>
    <Arrow from={[300, 150]} to={[190, 150]} tone={2} label="I" labelOffset={[-8, 4]} anchor="end" />
    <Tag x={240} y={195}>
      same current in every element
    </Tag>
  </Sketch>
);
