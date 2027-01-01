import { LabFigure } from '../../../components/content/LabFigure';
import { Cell, Junction, Meter, Resistor, Wire } from './CircuitSymbols';

const CAPTION = 'R1 is in series with the parallel pair R2 and R3. The ammeter is in the main line, so it reads the supply current. The voltmeter is across the pair, so it reads the pd across R2 and across R3.';
const TOP_Y = 40;
const BOTTOM_Y = 190;
const MIDDLE_Y = 115;
const PAIR_XS = [340, 440];
const VOLTMETER_X = 540;

const Sub = ({ digit }: { readonly digit: string }) => (
  <tspan dy="4" fontSize="9">
    {digit}
  </tspan>
);

export const MixedCircuitFigure = () => (
  <LabFigure caption={CAPTION}>
    <svg viewBox="0 0 640 230" fill="currentColor" role="img" aria-label={CAPTION}>
      <Cell x={50} y={MIDDLE_Y} vertical />
      <Wire points={`50,85 50,${TOP_Y} 100,${TOP_Y}`} />
      <Meter letter="A" x={130} y={TOP_Y} />
      <Wire points={`160,${TOP_Y} 200,${TOP_Y}`} />
      <Resistor x={230} y={TOP_Y} />
      <Wire points={`260,${TOP_Y} ${VOLTMETER_X},${TOP_Y} ${VOLTMETER_X},85`} />
      <Wire points={`50,145 50,${BOTTOM_Y} ${VOLTMETER_X},${BOTTOM_Y} ${VOLTMETER_X},145`} />
      <Meter letter="V" x={VOLTMETER_X} y={MIDDLE_Y} vertical />
      <Junction x={VOLTMETER_X} y={TOP_Y} />
      <Junction x={VOLTMETER_X} y={BOTTOM_Y} />
      {PAIR_XS.map((x) => (
        <g key={x}>
          <Wire points={`${x},${TOP_Y} ${x},85`} />
          <Resistor x={x} y={MIDDLE_Y} vertical />
          <Wire points={`${x},145 ${x},${BOTTOM_Y}`} />
          <Junction x={x} y={TOP_Y} />
          <Junction x={x} y={BOTTOM_Y} />
        </g>
      ))}

      <text x="130" y="20" textAnchor="middle">ammeter</text>
      <text x="230" y="20" textAnchor="middle" fontWeight="700">R<Sub digit="1" /></text>
      <text x="322" y="119" textAnchor="end" fontWeight="700">R<Sub digit="2" /></text>
      <text x="458" y="119" fontWeight="700">R<Sub digit="3" /></text>
      <text x="562" y="119">voltmeter</text>
      <text x="72" y="119">cell</text>
    </svg>
  </LabFigure>
);
