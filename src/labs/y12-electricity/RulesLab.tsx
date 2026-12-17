import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../simulation/controls';
import { clear } from '../../simulation/drawing';
import { fmt } from '../../simulation/format';
import { SegmentedControl } from '../../simulation/SegmentedControl';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { MAX_RESISTANCE_OHMS, MAX_SUPPLY_VOLTS, MIN_RESISTANCE_OHMS, MIN_SUPPLY_VOLTS, solveCircuit, withResistance, type Resistances } from './circuits';
import { VOLTMETER_DROP_PX, TEACHING_TOGGLE_LABEL } from './circuitStyle';
import {
  ARROW_DISTANCE_PX,
  drawAmmeterSlot,
  drawResistor,
  drawSupply,
  junction,
  labelResistor,
  resistorLengthPx,
  strokeWire,
  supplySpan,
  terminalsAround,
  voltageArrowAcross,
  voltmeterBelow,
  voltmeterRight,
} from './meterDrawing';
import { formatReading } from './meters';
import { TeachingToggle } from '../../simulation/TeachingToggle';

type RulesLayout = 'series' | 'parallel';

const DEFAULT_VOLTS = 12;
const DEFAULT_OHMS: Resistances = [4, 6, 12];
const TOP_PX = 96;
const BOTTOM_MARGIN_PX = 36;
const BRANCH_SLOT_DROP_PX = 44;
const NARROW_METER_DROP_PX = 24;
const NARROW_SIDE_ARROW_DISTANCE_PX = 24;
const NARROW_SUPPLY_ARROW_DISTANCE_PX = 40;
const WIDE_SUPPLY_ARROW_DISTANCE_PX = 60;
const NARROW_SUPPLY_X_PX = 64;
const LAYOUT_OPTIONS = [
  ['series', 'Series'],
  ['parallel', 'Parallel'],
] as const;

/** The three resistors laid out along a series loop, each with its ammeter on the wire below, at these fractions of the width. */
const SERIES_RESISTOR_FRACTIONS = [0.32, 0.57, 0.82];
const NARROW_BRANCH_FRACTIONS = [0.37, 0.62, 0.87];
const WIDE_BRANCH_FRACTIONS = [0.3, 0.55, 0.8];

export const RulesLab = () => {
  const [layout, setLayout] = useState<RulesLayout>('series');
  const [volts, setVolts] = useState(DEFAULT_VOLTS);
  const [ohms, setOhms] = useState<Resistances>(DEFAULT_OHMS);
  const [isTeaching, setIsTeaching] = useState(true);

  const { currents, voltages, totalResistance, current } = solveCircuit(layout, volts, ohms);
  const names = ohms.map((_, index) => `R${index + 1}`);

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const isNarrow = width < NARROW_WIDTH_PX;
    const bottom = height - BOTTOM_MARGIN_PX;
    const middle = (TOP_PX + bottom) / 2;
    const supplyX = isNarrow ? NARROW_SUPPLY_X_PX : 0.1 * width;
    const resistorLength = resistorLengthPx(width);
    const sideArrowDistance = isNarrow ? NARROW_SIDE_ARROW_DISTANCE_PX : ARROW_DISTANCE_PX;
    // The arrow is the only place a part's voltage is shown, so a narrow canvas keeps the value and drops the name.
    const withValue = (name: string, value: number) => (isNarrow ? `${fmt(value)} V` : `${name} = ${fmt(value)} V`);

    drawSupply(context, supplyX, TOP_PX, bottom, isTeaching, isTeaching ? '' : `${volts} V`);

    if (layout === 'series') {
      const rightX = 0.94 * width;
      const resistorXs = SERIES_RESISTOR_FRACTIONS.map((fraction) => fraction * width);

      strokeWire(context, [[supplyX, TOP_PX], [rightX, TOP_PX], [rightX, bottom], [supplyX, bottom]]);
      resistorXs.forEach((x, index) => {
        const left = x - resistorLength / 2;
        const right = x + resistorLength / 2;
        const [leftJoin, rightJoin] = terminalsAround(left, right);

        drawResistor(context, x, TOP_PX, resistorLength, false);
        labelResistor(context, names[index] ?? '', x, TOP_PX, resistorLength, false, isTeaching);
        drawAmmeterSlot(context, x, bottom, false, '', isTeaching, formatReading(currents[index] ?? 0, 'A'));
        if (isTeaching) {
          // The current leaves the + side of the supply, so the left terminal is the higher potential.
          voltageArrowAcross(context, [rightJoin, TOP_PX], [leftJoin, TOP_PX], [0, -1], withValue(`V${index + 1}`, voltages[index] ?? 0));
        } else {
          voltmeterBelow(context, left, right, TOP_PX, isTeaching, formatReading(voltages[index] ?? 0, 'V'));
        }
      });
    } else {
      const branchXs = (isNarrow ? NARROW_BRANCH_FRACTIONS : WIDE_BRANCH_FRACTIONS).map((fraction) => fraction * width);
      const [firstBranchX = 0] = branchXs;
      const lastBranchX = branchXs.at(-1) ?? 0;
      const resistorY = middle + 24;
      const resistorTop = resistorY - resistorLength / 2;
      const resistorBottom = resistorY + resistorLength / 2;
      const meterDrop = isNarrow ? NARROW_METER_DROP_PX : VOLTMETER_DROP_PX;
      const [topJoin, bottomJoin] = terminalsAround(resistorTop, resistorBottom);

      strokeWire(context, [[supplyX, TOP_PX], [lastBranchX, TOP_PX], [lastBranchX, bottom], [supplyX, bottom]]);
      drawAmmeterSlot(context, (supplyX + firstBranchX) / 2, TOP_PX, false, '', isTeaching, formatReading(current, 'A'));
      branchXs.forEach((x, index) => {
        if (x !== lastBranchX) {
          strokeWire(context, [[x, TOP_PX], [x, bottom]]);
          junction(context, x, TOP_PX);
          junction(context, x, bottom);
        }
        drawResistor(context, x, resistorY, resistorLength, true);
        labelResistor(context, names[index] ?? '', x, resistorY, resistorLength, true, isTeaching);
        drawAmmeterSlot(context, x, TOP_PX + BRANCH_SLOT_DROP_PX, true, '', isTeaching, formatReading(currents[index] ?? 0, 'A'));
        if (isTeaching) {
          // Right of the branch, where the voltmeter goes, so the resistor's name on the left stays clear.
          voltageArrowAcross(context, [x, bottomJoin], [x, topJoin], [1, 0], withValue(`V${index + 1}`, voltages[index] ?? 0), sideArrowDistance);
        } else {
          voltmeterRight(context, x, resistorTop, resistorBottom, isTeaching, isNarrow ? '' : formatReading(voltages[index] ?? 0, 'V'), meterDrop);
        }
      });
    }

    if (!isTeaching) return;

    // The supply's + plate is on top, so its top end is the higher potential.
    const [supplyTop, supplyLow] = supplySpan(TOP_PX, bottom);
    const [supplyTopJoin, supplyLowJoin] = terminalsAround(supplyTop, supplyLow);

    voltageArrowAcross(context, [supplyX, supplyLowJoin], [supplyX, supplyTopJoin], [-1, 0], withValue('V', volts), isNarrow ? NARROW_SUPPLY_ARROW_DISTANCE_PX : WIDE_SUPPLY_ARROW_DISTANCE_PX);
  };

  const sumOf = (values: readonly number[]) => values.map((value) => fmt(value)).join(' + ');
  const rules =
    layout === 'series'
      ? [`Same current in every part: ${fmt(current)} A`, `V = V1 + V2 + V3 = ${sumOf(voltages)} = ${fmt(volts)} V`]
      : [`Same voltage across every branch: ${fmt(volts)} V`, `I = I1 + I2 + I3 = ${sumOf(currents)} = ${fmt(current)} A`];

  return (
    <div>
      <SimulationCanvas label="Series or parallel circuit with an ammeter and a voltmeter on every resistor" height={{ wide: 420, narrow: 400 }} onDraw={draw} />
      <ControlBar>
        <SegmentedControl label="Circuit" value={layout} options={LAYOUT_OPTIONS} onChange={setLayout} />
        <SliderControl label="Supply voltage" value={volts} text={`${volts} V`} min={MIN_SUPPLY_VOLTS} max={MAX_SUPPLY_VOLTS} step={0.5} onChange={setVolts} />
        {ohms.map((value, index) => (
          <SliderControl
            key={index}
            label={names[index] ?? ''}
            value={value}
            text={`${value} Ω`}
            min={MIN_RESISTANCE_OHMS}
            max={MAX_RESISTANCE_OHMS}
            step={1}
            onChange={(next) => setOhms((all) => withResistance(all, index, next))}
          />
        ))}
        <TeachingToggle label={TEACHING_TOGGLE_LABEL} isOn={isTeaching} onChange={setIsTeaching} />
        <Readout>
          Total resistance <strong>{fmt(totalResistance)} Ω</strong> · Supply current <strong>{fmt(current)} A</strong>
          {rules.map((rule) => (
            <div key={rule}>{rule}</div>
          ))}
        </Readout>
      </ControlBar>
      <TableContainer sx={{ mt: 1 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Resistor</TableCell>
              <TableCell align="right">R (Ω)</TableCell>
              <TableCell align="right">Ammeter I (A)</TableCell>
              <TableCell align="right">Voltmeter V (V)</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {ohms.map((value, index) => (
              <TableRow key={index}>
                <TableCell>{names[index]}</TableCell>
                <TableCell align="right">{value}</TableCell>
                <TableCell align="right">{fmt(currents[index] ?? 0)}</TableCell>
                <TableCell align="right">{fmt(voltages[index] ?? 0)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
};
