import { Diagram, Label } from '../../../components/content/worksheet/Diagram';
import { CellVertical, HALF_GAP, Junction, Lamp, METER_RADIUS, Meter, RESISTOR_EDGE, ResistorHorizontal, Wire } from '../../../components/content/worksheet/circuitParts';

type Position = { readonly x: number; readonly y: number };

const TOP = 40;
const BOTTOM = 160;
const LEFT = 40;
const MIDDLE = 100;

const CELL_TOP = MIDDLE - HALF_GAP;
const CELL_BOTTOM = MIDDLE + HALF_GAP;
const LABEL_GAP = 24;

type InternalFigureProps = { readonly emf: number; readonly ohms: number };

/** A cell with an ammeter in series and a voltmeter across the load. */
export const MeterFigure = ({ emf, ohms }: InternalFigureProps) => {
  const ammeterX = 140;
  const loadX = 300;
  const branchX = 262;
  const returnX = 340;
  const voltmeterY = MIDDLE;

  return (
    <Diagram width={440} height={200} label={`A series circuit: a ${emf} volt cell, an ammeter and a ${ohms} ohm resistor, with a voltmeter connected across the resistor.`}>
      <Wire points={[[LEFT, CELL_TOP], [LEFT, TOP], [ammeterX - METER_RADIUS, TOP]]} />
      <Wire points={[[ammeterX + METER_RADIUS, TOP], [loadX - RESISTOR_EDGE, TOP]]} />
      <Wire points={[[loadX + RESISTOR_EDGE, TOP], [400, TOP], [400, BOTTOM], [LEFT, BOTTOM], [LEFT, CELL_BOTTOM]]} />
      <Wire points={[[branchX, TOP], [branchX, voltmeterY], [loadX - METER_RADIUS, voltmeterY]]} />
      <Wire points={[[loadX + METER_RADIUS, voltmeterY], [returnX, voltmeterY], [returnX, TOP]]} />
      <CellVertical x={LEFT} y={MIDDLE} />
      <Meter x={ammeterX} y={TOP} kind="A" />
      <ResistorHorizontal x={loadX} y={TOP} />
      <Meter x={loadX} y={voltmeterY} kind="V" />
      <Junction x={branchX} y={TOP} />
      <Junction x={returnX} y={TOP} />
      <Label x={loadX} y={TOP - 18}>
        {`R = ${ohms} Ω`}
      </Label>
      <Label x={LEFT + LABEL_GAP} y={MIDDLE + 4} anchor="start">
        {`emf ${emf} V`}
      </Label>
    </Diagram>
  );
};

type NetworkFigureProps = { readonly emf: number; readonly seriesOhms: number; readonly firstOhms: number; readonly secondOhms: number };

/** A cell with one resistor in series with two resistors in parallel. */
export const NetworkFigure = ({ emf, seriesOhms, firstOhms, secondOhms }: NetworkFigureProps) => {
  const seriesX = 110;
  const splitX = 180;
  const branchX = 260;
  const joinX = 340;
  const lowerY = MIDDLE;

  return (
    <Diagram width={440} height={200} label={`A ${emf} volt cell connected to a ${seriesOhms} ohm resistor in series with a parallel pair of a ${firstOhms} ohm resistor and a ${secondOhms} ohm resistor.`}>
      <Wire points={[[LEFT, CELL_TOP], [LEFT, TOP], [seriesX - RESISTOR_EDGE, TOP]]} />
      <Wire points={[[seriesX + RESISTOR_EDGE, TOP], [branchX - RESISTOR_EDGE, TOP]]} />
      <Wire points={[[splitX, TOP], [splitX, lowerY], [branchX - RESISTOR_EDGE, lowerY]]} />
      <Wire points={[[branchX + RESISTOR_EDGE, TOP], [joinX, TOP], [joinX, BOTTOM], [LEFT, BOTTOM], [LEFT, CELL_BOTTOM]]} />
      <Wire points={[[branchX + RESISTOR_EDGE, lowerY], [joinX, lowerY]]} />
      <CellVertical x={LEFT} y={MIDDLE} />
      <ResistorHorizontal x={seriesX} y={TOP} />
      <ResistorHorizontal x={branchX} y={TOP} />
      <ResistorHorizontal x={branchX} y={lowerY} />
      <Junction x={splitX} y={TOP} />
      <Junction x={joinX} y={lowerY} />
      <Label x={LEFT + LABEL_GAP} y={MIDDLE + 4} anchor="start">
        {`${emf} V`}
      </Label>
      <Label x={seriesX} y={TOP - 18}>
        {`R₁ = ${seriesOhms} Ω`}
      </Label>
      <Label x={branchX} y={TOP - 18}>
        {`R₂ = ${firstOhms} Ω`}
      </Label>
      <Label x={branchX} y={lowerY + 28}>
        {`R₃ = ${secondOhms} Ω`}
      </Label>
    </Diagram>
  );
};

const ResistorVertical = ({ x, y }: Position) => (
  <g transform={`rotate(90 ${x} ${y})`}>
    <ResistorHorizontal x={x} y={y} />
  </g>
);

type TwoCellFigureProps = { readonly firstEmf: number; readonly secondEmf: number; readonly firstOhms: number; readonly secondOhms: number; readonly middleOhms: number };

const BRANCH_TOP = 30;
const BRANCH_BOTTOM = 170;
const BRANCH_RESISTOR_Y = 75;
const BRANCH_CELL_Y = 130;
const MIDDLE_RESISTOR_Y = 100;
const FIRST_X = 60;
const CENTRE_X = 200;
const SECOND_X = 340;

/** Two cells in outer branches, each with a resistor, sharing a middle resistor. */
export const TwoCellFigure = ({ firstEmf, secondEmf, firstOhms, secondOhms, middleOhms }: TwoCellFigureProps) => (
  <Diagram width={440} height={200} label={`A circuit with three branches between the same two junctions: a ${firstEmf} volt cell with a ${firstOhms} ohm resistor on the left, a ${middleOhms} ohm resistor in the middle, and a ${secondEmf} volt cell with a ${secondOhms} ohm resistor on the right.`}>
    <Wire points={[[FIRST_X, BRANCH_TOP], [SECOND_X, BRANCH_TOP]]} />
    <Wire points={[[FIRST_X, BRANCH_BOTTOM], [SECOND_X, BRANCH_BOTTOM]]} />
    {[FIRST_X, SECOND_X].map((x) => (
      <g key={x}>
        <Wire points={[[x, BRANCH_TOP], [x, BRANCH_RESISTOR_Y - RESISTOR_EDGE]]} />
        <Wire points={[[x, BRANCH_RESISTOR_Y + RESISTOR_EDGE], [x, BRANCH_CELL_Y - HALF_GAP]]} />
        <Wire points={[[x, BRANCH_CELL_Y + HALF_GAP], [x, BRANCH_BOTTOM]]} />
        <ResistorVertical x={x} y={BRANCH_RESISTOR_Y} />
        <CellVertical x={x} y={BRANCH_CELL_Y} />
      </g>
    ))}
    <Wire points={[[CENTRE_X, BRANCH_TOP], [CENTRE_X, MIDDLE_RESISTOR_Y - RESISTOR_EDGE]]} />
    <Wire points={[[CENTRE_X, MIDDLE_RESISTOR_Y + RESISTOR_EDGE], [CENTRE_X, BRANCH_BOTTOM]]} />
    <ResistorVertical x={CENTRE_X} y={MIDDLE_RESISTOR_Y} />
    <Junction x={CENTRE_X} y={BRANCH_TOP} />
    <Junction x={CENTRE_X} y={BRANCH_BOTTOM} />
    <Label x={FIRST_X + LABEL_GAP} y={BRANCH_RESISTOR_Y + 4} anchor="start">
      {`R₁ = ${firstOhms} Ω`}
    </Label>
    <Label x={FIRST_X + LABEL_GAP} y={BRANCH_CELL_Y + 4} anchor="start">
      {`E₁ = ${firstEmf} V`}
    </Label>
    <Label x={CENTRE_X + LABEL_GAP} y={MIDDLE_RESISTOR_Y + 4} anchor="start">
      {`R₃ = ${middleOhms} Ω`}
    </Label>
    <Label x={SECOND_X + LABEL_GAP} y={BRANCH_RESISTOR_Y + 4} anchor="start">
      {`R₂ = ${secondOhms} Ω`}
    </Label>
    <Label x={SECOND_X + LABEL_GAP} y={BRANCH_CELL_Y + 4} anchor="start">
      {`E₂ = ${secondEmf} V`}
    </Label>
  </Diagram>
);

type LampsFigureProps = { readonly emf: number; readonly internalOhms: number; readonly lampOhms: number };

/** A cell with an internal resistance, one lamp, and a second lamp added by a switch. */
export const LampsFigure = ({ emf, internalOhms, lampOhms }: LampsFigureProps) => {
  const splitX = 160;
  const returnX = 340;
  const firstLampX = 250;
  const switchLeft = 200;
  const switchRight = 240;
  const secondLampX = 290;
  const lowerY = MIDDLE;

  return (
    <Diagram width={440} height={200} label={`A cell of emf ${emf} volts and internal resistance ${internalOhms} ohms connected to a ${lampOhms} ohm lamp, with a second ${lampOhms} ohm lamp in parallel with it that is joined by an open switch.`}>
      <Wire points={[[LEFT, CELL_TOP], [LEFT, TOP], [firstLampX - METER_RADIUS, TOP]]} />
      <Wire points={[[firstLampX + METER_RADIUS, TOP], [returnX, TOP], [returnX, BOTTOM], [LEFT, BOTTOM], [LEFT, CELL_BOTTOM]]} />
      <Wire points={[[splitX, TOP], [splitX, lowerY], [switchLeft, lowerY]]} />
      <Wire points={[[switchLeft, lowerY], [switchRight - 6, lowerY - 14]]} />
      <Wire points={[[switchRight, lowerY], [secondLampX - METER_RADIUS, lowerY]]} />
      <Wire points={[[secondLampX + METER_RADIUS, lowerY], [returnX, lowerY]]} />
      <CellVertical x={LEFT} y={MIDDLE} />
      <Lamp x={firstLampX} y={TOP} />
      <Lamp x={secondLampX} y={lowerY} />
      <Junction x={splitX} y={TOP} />
      <Junction x={returnX} y={lowerY} />
      <Label x={LEFT + LABEL_GAP} y={MIDDLE - 4} anchor="start">
        {`emf ${emf} V`}
      </Label>
      <Label x={LEFT + LABEL_GAP} y={MIDDLE + 12} anchor="start">
        {`r = ${internalOhms} Ω`}
      </Label>
      <Label x={firstLampX} y={TOP - 22}>
        lamp 1
      </Label>
      <Label x={secondLampX} y={lowerY - 22}>
        lamp 2
      </Label>
      <Label x={(switchLeft + switchRight) / 2} y={lowerY + 28}>
        switch S
      </Label>
    </Diagram>
  );
};
