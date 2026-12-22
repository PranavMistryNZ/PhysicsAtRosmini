import { Cell, Wire } from '../../../y12-electricity/figures/CircuitSymbols';
import { Arrow, Dimension, Sketch, Tag } from './drawing';
import { Switch } from './circuitParts';

const FRONT_LEFT = 50;
const FRONT_RIGHT = 210;
const FRONT_TOP = 78;
const FRONT_BOTTOM = 172;
const DEPTH_X = 28;
const DEPTH_Y = -22;
const PLATE_FILL_OPACITY = 0.15;

export const Q2024_1Diagram = () => (
  <Sketch
    caption="The tank is a parallel plate capacitor: a metal front plate and back plate, 88.0 cm wide and 52.0 cm high, separated by 0.80 cm of air (plastic sides and bottom). The switch connects the plates to the 50.0 V supply; the drawing shows it open."
    viewBox="0 0 420 250"
  >
    <rect x={FRONT_LEFT + DEPTH_X} y={FRONT_TOP + DEPTH_Y} width={FRONT_RIGHT - FRONT_LEFT} height={FRONT_BOTTOM - FRONT_TOP} className="c4 thin" fillOpacity={PLATE_FILL_OPACITY} />
    <path
      d={`M${FRONT_LEFT},${FRONT_TOP} l${DEPTH_X},${DEPTH_Y} M${FRONT_RIGHT},${FRONT_TOP} l${DEPTH_X},${DEPTH_Y} M${FRONT_RIGHT},${FRONT_BOTTOM} l${DEPTH_X},${DEPTH_Y} M${FRONT_LEFT},${FRONT_BOTTOM} l${DEPTH_X},${DEPTH_Y}`}
      className="guide"
    />
    <rect x={FRONT_LEFT} y={FRONT_TOP} width={FRONT_RIGHT - FRONT_LEFT} height={FRONT_BOTTOM - FRONT_TOP} className="c1" fillOpacity={PLATE_FILL_OPACITY} />
    <Tag x={FRONT_LEFT + 80} y={FRONT_TOP + 52} tone={1}>
      front plate
    </Tag>
    <Tag x={FRONT_RIGHT + DEPTH_X - 8} y={FRONT_TOP + DEPTH_Y - 6} tone={4} anchor="end">
      back plate
    </Tag>
    <Dimension from={[FRONT_LEFT, 188]} to={[FRONT_RIGHT, 188]} label="88.0 cm" labelOffset={[-34, 16]} />
    <Dimension from={[34, FRONT_TOP]} to={[34, FRONT_BOTTOM]} label="52.0 cm" labelOffset={[0, -55]} />
    <Dimension from={[FRONT_RIGHT + 14, FRONT_TOP + 4]} to={[FRONT_RIGHT + DEPTH_X + 14, FRONT_TOP + DEPTH_Y + 4]} label="0.80 cm" labelOffset={[30, 16]} />

    <Wire points={`${FRONT_LEFT + DEPTH_X + 80},${FRONT_TOP + DEPTH_Y} ${FRONT_LEFT + DEPTH_X + 80},20 330,20 330,65`} />
    <Cell x={330} y={95} vertical />
    <Switch x={330} y={155} vertical isClosed={false} />
    <Wire points="330,185 330,230 130,230 130,172" />
    <Tag x={356} y={99} anchor="start">
      50.0 V
    </Tag>
    <Tag x={348} y={159} anchor="start">
      switch
    </Tag>
  </Sketch>
);

const PANEL_WIDTH = 120;
const PANEL_STEPS = [
  { title: '1. Close switch', hasOil: false, isConnected: true, state: 'supply connected' },
  { title: '2. Fill with oil', hasOil: true, isConnected: true, state: 'supply connected' },
  { title: '3. Open switch', hasOil: true, isConnected: false, state: 'plates isolated' },
  { title: '4. Drain the oil', hasOil: false, isConnected: false, state: 'plates isolated' },
] as const;

export const Q2024_1bDiagram = () => (
  <Sketch
    caption="The four steps of the second experiment, shown as the plates seen from the side with the 50.0 V supply and switch above them. In steps 1 and 2 the supply is connected. In steps 3 and 4 the switch is open and the plates are isolated. Oil with relative permittivity 2.1 is present only in steps 2 and 3."
    viewBox="0 0 480 215"
  >
    {PANEL_STEPS.map(({ title, hasOil, isConnected, state }, index) => {
      const left = index * PANEL_WIDTH + 40;
      const right = left + 40;

      return (
        <g key={title}>
          <Tag x={left + 20} y={14} bold>
            {title}
          </Tag>
          <rect x={left - 40} y={24} width={80} height={16} rx={3} className="guide" />
          <Tag x={left} y={36}>
            50.0 V
          </Tag>
          <Wire points={`${left},40 ${left},150`} />
          <Switch x={right} y={85} vertical isClosed={isConnected} />
          <Wire points={`${right},40 ${right},55`} />
          <Wire points={`${right},115 ${right},150`} />
          <rect x={left} y={110} width={40} height={60} className="f4" fillOpacity={hasOil ? 0.4 : 0} />
          <line x1={left} y1={110} x2={left} y2={170} className="c1" strokeWidth={4} />
          <line x1={right} y1={110} x2={right} y2={170} className="c1" strokeWidth={4} />
          <Tag x={left + 20} y={190}>
            {state}
          </Tag>
        </g>
      );
    })}
  </Sketch>
);

const DRAIN_PLATE_LEFT = 190;
const DRAIN_PLATE_RIGHT = 270;
const DRAIN_TOP = 60;
const DRAIN_BOTTOM = 170;
const OIL_LEVEL = 85;

export const Q2024_1cDiagram = () => (
  <Sketch
    caption="The third experiment. The oil-filled tank stays connected to the 50.0 V supply with the switch closed. At $t = 0.0\ \mathrm{s}$ the valve at the bottom opens and the oil level falls at a constant rate until the tank is empty at $t = 12.0\ \mathrm{s}$."
    viewBox="0 0 420 250"
  >
    <rect x={DRAIN_PLATE_LEFT} y={OIL_LEVEL} width={DRAIN_PLATE_RIGHT - DRAIN_PLATE_LEFT} height={DRAIN_BOTTOM - OIL_LEVEL} className="f4" fillOpacity={0.4} />
    <line x1={DRAIN_PLATE_LEFT - 8} y1={OIL_LEVEL} x2={DRAIN_PLATE_RIGHT + 8} y2={OIL_LEVEL} className="c4 thin dash" />
    <line x1={DRAIN_PLATE_LEFT} y1={DRAIN_TOP} x2={DRAIN_PLATE_LEFT} y2={DRAIN_BOTTOM} className="c1" strokeWidth={4} />
    <line x1={DRAIN_PLATE_RIGHT} y1={DRAIN_TOP} x2={DRAIN_PLATE_RIGHT} y2={DRAIN_BOTTOM} className="c1" strokeWidth={4} />
    <path d={`M${DRAIN_PLATE_LEFT},${DRAIN_BOTTOM} H${DRAIN_PLATE_RIGHT}`} className="guide" />
    <Tag x={DRAIN_PLATE_RIGHT + 14} y={OIL_LEVEL + 4} anchor="start" tone={4}>
      oil level falls
    </Tag>
    <Tag x={DRAIN_PLATE_RIGHT + 14} y={DRAIN_TOP + 4} anchor="start">
      plates (air above the oil)
    </Tag>
    <Arrow from={[(DRAIN_PLATE_LEFT + DRAIN_PLATE_RIGHT) / 2, DRAIN_BOTTOM + 2]} to={[(DRAIN_PLATE_LEFT + DRAIN_PLATE_RIGHT) / 2, DRAIN_BOTTOM + 36]} tone={4} />
    <Tag x={(DRAIN_PLATE_LEFT + DRAIN_PLATE_RIGHT) / 2 - 12} y={DRAIN_BOTTOM + 40} anchor="end">
      valve opens at t = 0.0 s
    </Tag>

    <Cell x={70} y={95} vertical />
    <Switch x={70} y={155} vertical isClosed />
    <Wire points={`70,65 70,30 ${DRAIN_PLATE_LEFT},30 ${DRAIN_PLATE_LEFT},${DRAIN_TOP}`} />
    <Wire points={`70,185 70,235 ${DRAIN_PLATE_RIGHT},235 ${DRAIN_PLATE_RIGHT},${DRAIN_BOTTOM}`} />
    <Tag x={98} y={99} anchor="start">
      50.0 V
    </Tag>
    <Tag x={88} y={159} anchor="start">
      switch closed
    </Tag>
  </Sketch>
);

const THIRD_HALF_WIDTH = 60;
const PLATE_LEFT = 70;
const PLATE_RIGHT = 310;
const BACK_Y = 85;
const MIDDLE_Y = 120;
const FRONT_Y = 155;

export const Q2024_1dDiagram = () => (
  <Sketch
    caption="Top view of the tank with a third thin metal plate added between the front and back plates. The new plate is the same height as the others but only half the width (44.0 cm instead of 88.0 cm), so it covers half of the plate area. The 50.0 V supply and switch are connected to the original two plates as before."
    viewBox="-14 0 434 235"
  >
    <line x1={PLATE_LEFT} y1={BACK_Y} x2={PLATE_RIGHT} y2={BACK_Y} className="c4" strokeWidth={4} />
    <line x1={PLATE_LEFT} y1={FRONT_Y} x2={PLATE_RIGHT} y2={FRONT_Y} className="c1" strokeWidth={4} />
    <line x1={(PLATE_LEFT + PLATE_RIGHT) / 2 - THIRD_HALF_WIDTH} y1={MIDDLE_Y} x2={(PLATE_LEFT + PLATE_RIGHT) / 2 + THIRD_HALF_WIDTH} y2={MIDDLE_Y} className="c3" strokeWidth={4} />
    <Tag x={PLATE_RIGHT + 10} y={BACK_Y + 4} anchor="start" tone={4}>
      back plate
    </Tag>
    <Tag x={PLATE_RIGHT + 10} y={FRONT_Y + 4} anchor="start" tone={1}>
      front plate
    </Tag>
    <Tag x={PLATE_RIGHT + 10} y={MIDDLE_Y + 4} anchor="start" tone={3}>
      third plate
    </Tag>
    <Dimension from={[PLATE_LEFT, 185]} to={[PLATE_RIGHT, 185]} label="88.0 cm" labelOffset={[0, 16]} />
    <Dimension from={[(PLATE_LEFT + PLATE_RIGHT) / 2 - THIRD_HALF_WIDTH, 60]} to={[(PLATE_LEFT + PLATE_RIGHT) / 2 + THIRD_HALF_WIDTH, 60]} label="44.0 cm" labelOffset={[0, -6]} />
    <Dimension from={[PLATE_LEFT - 14, BACK_Y]} to={[PLATE_LEFT - 14, FRONT_Y]} label="0.80 cm" labelOffset={[30, 4]} />
    <Cell x={4} y={120} vertical />
    <Wire points={`4,90 4,${BACK_Y - 20} ${PLATE_LEFT},${BACK_Y - 20} ${PLATE_LEFT},${BACK_Y}`} />
    <Wire points={`4,150 4,${FRONT_Y + 20} ${PLATE_LEFT},${FRONT_Y + 20} ${PLATE_LEFT},${FRONT_Y}`} />
    <Tag x={40} y={218}>
      50.0 V supply
    </Tag>
  </Sketch>
);
