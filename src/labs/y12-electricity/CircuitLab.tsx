import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { useRef, useState } from 'react';
import { MathText } from '../../components/content/MathText';
import { ControlBar, Readout, SelectControl, SliderControl } from '../../simulation/controls';
import { clear, type Point } from '../../simulation/drawing';
import { fmt } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { texNumber } from '../../simulation/texNumber';
import { resistorThicknessPx, TEACHING_TOGGLE_LABEL } from './circuitStyle';
import { flowDots } from './flowDots';
import { drawAmmeterSlot, drawResistor, drawSupply, junction, labelResistor, resistorLengthPx, strokeWire } from './meterDrawing';
import { TeachingToggle } from '../../simulation/TeachingToggle';
import { CIRCUIT_LAYOUT_OPTIONS, MAX_RESISTANCE_OHMS, MAX_SUPPLY_VOLTS, MIN_RESISTANCE_OHMS, MIN_SUPPLY_VOLTS, isCircuitLayout, solveCircuit, withResistance, type CircuitLayout, type Resistances } from './circuits';

const DEFAULT_VOLTS = 12;
const DEFAULT_RESISTANCES: Resistances = [4, 6, 12];
const DOT_SPEED_PX_PER_S_PER_A = 60;
const WIRE_BOTTOM_FRACTION = 0.85;

type Wire = { readonly points: readonly Point[]; readonly current: number };
type Part = { readonly x: number; readonly y: number; readonly isVertical: boolean };

export const CircuitLab = () => {
  const [layout, setLayout] = useState<CircuitLayout>('series');
  const [volts, setVolts] = useState(DEFAULT_VOLTS);
  const [resistances, setResistances] = useState<Resistances>(DEFAULT_RESISTANCES);
  const [isTeaching, setIsTeaching] = useState(true);
  const [, setTick] = useState(0);
  const seconds = useRef(0);

  const solved = solveCircuit(layout, volts, resistances);
  const { totalResistance, current, currents, voltages, powers } = solved;

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const isNarrow = width < NARROW_WIDTH_PX;
    const toX = (fraction: number) => fraction * width;
    const toY = (fraction: number) => 0.06 * height + fraction * height * 0.92;
    const at = (x: number, y: number): Point => [toX(x), toY(y)];
    const [, current2 = 0, current3 = 0] = currents;
    let wires: Wire[];
    let parts: Part[];
    let tees: Point[] = [];

    if (layout === 'series') {
      wires = [{ points: [at(0.1, 0.38), at(0.1, 0.15), at(0.9, 0.15), at(0.9, 0.85), at(0.1, 0.85), at(0.1, 0.62)], current }];
      parts = [
        { x: 0.37, y: 0.15, isVertical: false },
        { x: 0.63, y: 0.15, isVertical: false },
        { x: 0.9, y: 0.5, isVertical: true },
      ];
    } else if (layout === 'parallel') {
      const branches = [0.4, 0.62, 0.84];
      wires = [
        { points: [at(0.1, 0.38), at(0.1, 0.15), at(0.4, 0.15)], current },
        { points: [at(0.4, 0.15), at(0.62, 0.15)], current: current2 + current3 },
        { points: [at(0.62, 0.15), at(0.84, 0.15)], current: current3 },
        ...branches.map((x, index) => ({ points: [at(x, 0.15), at(x, 0.85)], current: currents[index] ?? 0 })),
        { points: [at(0.84, 0.85), at(0.62, 0.85)], current: current3 },
        { points: [at(0.62, 0.85), at(0.4, 0.85)], current: current2 + current3 },
        { points: [at(0.4, 0.85), at(0.1, 0.85), at(0.1, 0.62)], current },
      ];
      parts = branches.map((x) => ({ x, y: 0.5, isVertical: true }));
      tees = branches.slice(0, 2).map((x): Point => [x, 0.15]);
    } else {
      wires = [
        { points: [at(0.1, 0.38), at(0.1, 0.15), at(0.62, 0.15)], current },
        { points: [at(0.62, 0.15), at(0.86, 0.15)], current: current3 },
        { points: [at(0.62, 0.15), at(0.62, 0.85)], current: current2 },
        { points: [at(0.86, 0.15), at(0.86, 0.85)], current: current3 },
        { points: [at(0.86, 0.85), at(0.62, 0.85)], current: current3 },
        { points: [at(0.62, 0.85), at(0.1, 0.85), at(0.1, 0.62)], current },
      ];
      parts = [
        { x: 0.34, y: 0.15, isVertical: false },
        { x: 0.62, y: 0.5, isVertical: true },
        { x: 0.86, y: 0.5, isVertical: true },
      ];
      tees = [[0.62, 0.15]];
    }

    for (const { points } of wires) strokeWire(context, points);
    for (const wire of wires) flowDots(context, wire.points, seconds.current * DOT_SPEED_PX_PER_S_PER_A * wire.current);
    for (const [x, y] of tees) {
      junction(context, toX(x), toY(y));
      junction(context, toX(x), toY(WIRE_BOTTOM_FRACTION));
    }

    // The supply: the long plate is the + side.
    drawSupply(context, toX(0.1), toY(0.38), toY(0.62), isTeaching, isNarrow ? '' : `${volts} V`);

    // The ammeter in the main line.
    drawAmmeterSlot(context, toX(0.28), toY(WIRE_BOTTOM_FRACTION), false, 'A', isTeaching, `${fmt(current)} A`);

    // Resistors glow with their power.
    const maxPower = Math.max(...powers, 1e-9);
    const length = resistorLengthPx(width);
    const thickness = resistorThicknessPx(length);
    parts.forEach(({ x, y, isVertical }, index) => {
      const centerX = toX(x);
      const centerY = toY(y);
      const boxWidth = isVertical ? thickness : length;
      const boxHeight = isVertical ? length : thickness;
      drawResistor(context, centerX, centerY, length, isVertical);
      context.fillStyle = palette.red;
      context.globalAlpha = 0.12 + 0.6 * ((powers[index] ?? 0) / maxPower);
      context.fillRect(centerX - boxWidth / 2, centerY - boxHeight / 2, boxWidth, boxHeight);
      context.globalAlpha = 1;

      const name = isNarrow ? `R${index + 1}` : `R${index + 1} = ${resistances[index]} Ω`;
      labelResistor(context, name, centerX, centerY, length, isVertical, false);
      if (isNarrow) return;

      const readingX = isVertical ? centerX - thickness / 2 - 6 : centerX;
      const readingY = isVertical ? centerY + 16 : centerY + thickness / 2 + 20;
      drawRichText(context, `${fmt(currents[index] ?? 0)} A · ${fmt(voltages[index] ?? 0)} V`, readingX, readingY, isTeaching ? palette.cyan : palette.ink, 11, isVertical ? 'right' : 'center');
    });
    if (!isNarrow) drawRichText(context, 'dots: conventional current, + to −', width - 10, height - 8, palette.muted, 10, 'right');
  };

  const [r1, r2, r3] = resistances;
  const sum = {
    series: `R_{T} = ${r1} + ${r2} + ${r3} = ${texNumber(totalResistance)}\\,\\Omega`,
    parallel: `\\frac{1}{R_{T}} = \\frac{1}{${r1}} + \\frac{1}{${r2}} + \\frac{1}{${r3}} \\;\\Rightarrow\\; R_{T} = ${texNumber(totalResistance)}\\,\\Omega`,
    combination: `R_{T} = ${r1} + \\left(\\frac{1}{${r2}} + \\frac{1}{${r3}}\\right)^{-1} = ${texNumber(totalResistance)}\\,\\Omega`,
  }[layout];
  const equations = `\\begin{gathered}${sum} \\\\[4pt] I = \\frac{V}{R_{T}} = \\frac{${volts}}{${texNumber(totalResistance)}} = ${texNumber(current)}\\,\\mathrm{A}\\end{gathered}`;

  return (
    <div>
      <SimulationCanvas
        label="Circuit diagram with a supply and three resistors"
        height={{ wide: 400, narrow: 340 }}
        onDraw={draw}
        onAdvance={(dt) => (seconds.current += dt)}
        onReadout={() => setTick((tick) => tick + 1)}
      />
      <ControlBar>
        <SelectControl
          label="Circuit"
          value={layout}
          options={CIRCUIT_LAYOUT_OPTIONS}
          onChange={(next) => {
            if (isCircuitLayout(next)) setLayout(next);
          }}
        />
        <SliderControl label="Supply voltage" value={volts} text={`${volts} V`} min={MIN_SUPPLY_VOLTS} max={MAX_SUPPLY_VOLTS} step={0.5} onChange={setVolts} />
        {resistances.map((ohms, index) => (
          <SliderControl
            key={index}
            label={`R${index + 1}`}
            value={ohms}
            text={`${ohms} Ω`}
            min={MIN_RESISTANCE_OHMS}
            max={MAX_RESISTANCE_OHMS}
            step={1}
            onChange={(next) => setResistances((all) => withResistance(all, index, next))}
          />
        ))}
        <TeachingToggle label={TEACHING_TOGGLE_LABEL} isOn={isTeaching} onChange={setIsTeaching} />
        <Readout>
          Total resistance <strong>{fmt(totalResistance)} Ω</strong> · Supply current <strong>{fmt(current)} A</strong> · Total power <strong>{fmt(volts * current)} W</strong>
        </Readout>
      </ControlBar>
      <TableContainer sx={{ mt: 1 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Resistor</TableCell>
              <TableCell align="right">R (Ω)</TableCell>
              <TableCell align="right">I (A)</TableCell>
              <TableCell align="right">V (V)</TableCell>
              <TableCell align="right">P (W)</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {resistances.map((ohms, index) => (
              <TableRow key={index}>
                <TableCell>R{index + 1}</TableCell>
                <TableCell align="right">{ohms}</TableCell>
                <TableCell align="right">{fmt(currents[index] ?? 0)}</TableCell>
                <TableCell align="right">{fmt(voltages[index] ?? 0)}</TableCell>
                <TableCell align="right">{fmt(powers[index] ?? 0)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Typography component="div" sx={{ mt: 1, overflowX: 'auto' }}>
        <MathText>{`$${equations}$`}</MathText>
      </Typography>
    </div>
  );
};
