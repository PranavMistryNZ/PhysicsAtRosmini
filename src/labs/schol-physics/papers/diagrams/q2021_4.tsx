import { Junction, Resistor, Wire } from '../../../y12-electricity/figures/CircuitSymbols';
import { Sketch, Sym, Tag } from './drawing';
import { AcSource, Capacitor, Inductor, Switch } from './circuitParts';

const TOP = 30;
const BOTTOM = 225;
const SUPPLY_X = 40;
const FIRST_BRANCH_X = 170;
const SECOND_BRANCH_X = 280;
const SUPPLY_Y = 125;

type BranchProps = { readonly isCapacitor: boolean };

/** Supply, switch, a branch of R1 in series with the reactive part, and R2 in parallel with that branch. */
const ParallelCircuit = ({ isCapacitor }: BranchProps) => (
  <g>
    <AcSource x={SUPPLY_X} y={SUPPLY_Y} vertical />
    <Tag x={SUPPLY_X + 24} y={SUPPLY_Y + 4} anchor="start">
      110 V
    </Tag>
    <Wire points={`${SUPPLY_X},${SUPPLY_Y - 30} ${SUPPLY_X},${TOP} 70,${TOP}`} />
    <Switch x={100} y={TOP} isClosed />
    <Wire points={`130,${TOP} ${SECOND_BRANCH_X},${TOP}`} />
    <Tag x={100} y={TOP - 20}>
      switch
    </Tag>
    <Wire points={`${SUPPLY_X},${SUPPLY_Y + 30} ${SUPPLY_X},${BOTTOM} ${SECOND_BRANCH_X},${BOTTOM}`} />
    <Junction x={FIRST_BRANCH_X} y={TOP} />
    <Junction x={FIRST_BRANCH_X} y={BOTTOM} />

    <Wire points={`${FIRST_BRANCH_X},${TOP} ${FIRST_BRANCH_X},${TOP + 15}`} />
    <Resistor x={FIRST_BRANCH_X} y={TOP + 45} vertical />
    <Tag x={FIRST_BRANCH_X + 16} y={TOP + 49} anchor="start">
      <Sym main="R" sub="1" /> = 22.4 Ω
    </Tag>
    {isCapacitor ? (
      <>
        <Capacitor x={FIRST_BRANCH_X} y={TOP + 105} vertical />
        <Tag x={FIRST_BRANCH_X + 16} y={TOP + 109} anchor="start">
          C
        </Tag>
        <Wire points={`${FIRST_BRANCH_X},${TOP + 135} ${FIRST_BRANCH_X},${BOTTOM}`} />
      </>
    ) : (
      <>
        <Inductor x={FIRST_BRANCH_X} y={TOP + 105} vertical />
        <Tag x={FIRST_BRANCH_X + 16} y={TOP + 109} anchor="start">
          L
        </Tag>
        <Resistor x={FIRST_BRANCH_X} y={TOP + 165} vertical />
        <Tag x={FIRST_BRANCH_X - 16} y={TOP + 169} anchor="end">
          r (coil resistance)
        </Tag>
      </>
    )}

    <Wire points={`${SECOND_BRANCH_X},${TOP} ${SECOND_BRANCH_X},${TOP + 65}`} />
    <Resistor x={SECOND_BRANCH_X} y={SUPPLY_Y} vertical />
    <Tag x={SECOND_BRANCH_X + 16} y={SUPPLY_Y + 4} anchor="start">
      <Sym main="R" sub="2" /> = 27.5 Ω
    </Tag>
    <Wire points={`${SECOND_BRANCH_X},${SUPPLY_Y + 30} ${SECOND_BRANCH_X},${BOTTOM}`} />
    <Junction x={SECOND_BRANCH_X} y={TOP} />
    <Junction x={SECOND_BRANCH_X} y={BOTTOM} />
  </g>
);

export const Q2021_4aDiagram = () => (
  <Sketch
    caption="Circuit for part (a). A 110 V AC supply and switch feed two parallel branches: resistor $R_1$ (22.4 ohm) in series with a capacitor $C$, and resistor $R_2$ (27.5 ohm) on its own."
    viewBox="0 0 420 255"
  >
    <ParallelCircuit isCapacitor />
  </Sketch>
);

export const Q2021_4bDiagram = () => (
  <Sketch
    caption="Circuit for the later parts. The capacitor is replaced by a real inductor: an ideal inductance $L$ in series with its own coil resistance $r$. This branch is in series with $R_1$ (22.4 ohm), and in parallel with $R_2$ (27.5 ohm), all on the 110 V AC supply."
    viewBox="0 0 420 255"
  >
    <ParallelCircuit isCapacitor={false} />
  </Sketch>
);
