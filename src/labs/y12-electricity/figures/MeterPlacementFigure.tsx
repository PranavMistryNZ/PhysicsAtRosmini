import { LabFigure } from '../../../components/content/LabFigure';
import { Cell, Junction, Lamp, Meter, Wire } from './CircuitSymbols';

const CAPTION = 'The ammeter is in the line, so the current flows through it. The voltmeter is connected across the lamp, so it compares the two ends of the lamp.';
const TOP_Y = 40;
const BOTTOM_Y = 170;
const MIDDLE_Y = 105;
const LAMP_X = 270;
const LAMP_REACH = 30;
const JOIN_OFFSET = 30;
const VOLTMETER_Y = TOP_Y + 40;
const LEFT_JOIN_X = LAMP_X - LAMP_REACH - JOIN_OFFSET;
const RIGHT_JOIN_X = LAMP_X + LAMP_REACH + JOIN_OFFSET;

export const MeterPlacementFigure = () => (
  <LabFigure caption={CAPTION}>
    <svg viewBox="0 0 420 230" fill="currentColor" role="img" aria-label={CAPTION}>
      <Cell x={50} y={MIDDLE_Y} vertical />
      <Wire points={`50,75 50,${TOP_Y} 120,${TOP_Y}`} />
      <Meter x={150} y={TOP_Y} letter="A" />
      <Wire points={`180,${TOP_Y} ${LAMP_X - LAMP_REACH},${TOP_Y}`} />
      <Lamp x={LAMP_X} y={TOP_Y} />
      <Wire points={`${LAMP_X + LAMP_REACH},${TOP_Y} 370,${TOP_Y} 370,${BOTTOM_Y} 50,${BOTTOM_Y} 50,135`} />

      <Wire points={`${LEFT_JOIN_X},${TOP_Y} ${LEFT_JOIN_X},${VOLTMETER_Y} ${LAMP_X - LAMP_REACH},${VOLTMETER_Y}`} />
      <Meter x={LAMP_X} y={VOLTMETER_Y} letter="V" />
      <Wire points={`${LAMP_X + LAMP_REACH},${VOLTMETER_Y} ${RIGHT_JOIN_X},${VOLTMETER_Y} ${RIGHT_JOIN_X},${TOP_Y}`} />
      <Junction x={LEFT_JOIN_X} y={TOP_Y} />
      <Junction x={RIGHT_JOIN_X} y={TOP_Y} />

      <text x="150" y="12" textAnchor="middle" fontWeight="700">ammeter: in series</text>
      <text x={LAMP_X} y="135" textAnchor="middle" fontWeight="700">voltmeter: across the lamp</text>
      <text x="200" y="205" textAnchor="middle">one path round the circuit</text>
    </svg>
  </LabFigure>
);
