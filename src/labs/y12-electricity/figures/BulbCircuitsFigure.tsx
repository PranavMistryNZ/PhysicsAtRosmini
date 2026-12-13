import { LabFigure } from '../../../components/content/LabFigure';
import { Cell, Junction, Lamp, Wire } from './CircuitSymbols';

const CAPTION = 'Left: in series the 6 V supply is shared, so each lamp gets 3 V. Right: in parallel each lamp is connected straight across the supply and gets the full 6 V.';
const TOP_Y = 40;
const BOTTOM_Y = 170;
const MIDDLE_Y = 105;
const PARALLEL_LAMP_XS = [470, 560];

export const BulbCircuitsFigure = () => (
  <LabFigure caption={CAPTION}>
    <svg viewBox="0 0 640 230" role="img" aria-label={CAPTION}>
      <Cell x={40} y={MIDDLE_Y} vertical />
      <Wire points={`40,75 40,${TOP_Y} 90,${TOP_Y}`} />
      <Lamp x={120} y={TOP_Y} />
      <Wire points={`150,${TOP_Y} 190,${TOP_Y}`} />
      <Lamp x={220} y={TOP_Y} />
      <Wire points={`250,${TOP_Y} 300,${TOP_Y} 300,${BOTTOM_Y} 40,${BOTTOM_Y} 40,135`} />
      <text className="mu" x="56" y="109">6 V</text>
      <text className="t1" x="120" y="20" textAnchor="middle" fontWeight="700">3 V</text>
      <text className="t1" x="220" y="20" textAnchor="middle" fontWeight="700">3 V</text>
      <text className="mu" x="170" y="205" textAnchor="middle">series: one path, voltage shared</text>

      <Cell x={370} y={MIDDLE_Y} vertical />
      <Wire points={`370,75 370,${TOP_Y} 610,${TOP_Y} 610,${BOTTOM_Y} 370,${BOTTOM_Y} 370,135`} />
      {PARALLEL_LAMP_XS.map((x) => (
        <g key={x}>
          <Wire points={`${x},${TOP_Y} ${x},75`} />
          <Lamp x={x} y={MIDDLE_Y} vertical />
          <Wire points={`${x},135 ${x},${BOTTOM_Y}`} />
          <Junction x={x} y={TOP_Y} />
          <Junction x={x} y={BOTTOM_Y} />
          <text className="t1" x={x + 20} y="109" fontWeight="700">6 V</text>
        </g>
      ))}
      <text className="mu" x="386" y="109">6 V</text>
      <text className="mu" x="490" y="205" textAnchor="middle">parallel: each branch gets the full voltage</text>
    </svg>
  </LabFigure>
);
