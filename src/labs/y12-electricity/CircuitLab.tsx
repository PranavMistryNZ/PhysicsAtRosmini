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
import { clear } from '../../simulation/drawing';
import { fmt } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { texNumber } from '../../simulation/texNumber';
import { CIRCUIT_LAYOUT_OPTIONS, MAX_RESISTANCE_OHMS, MAX_SUPPLY_VOLTS, MIN_RESISTANCE_OHMS, MIN_SUPPLY_VOLTS, isCircuitLayout, solveCircuit, withResistance, type CircuitLayout, type Resistances } from './circuits';

const DEFAULT_VOLTS = 12;
const DEFAULT_RESISTANCES: Resistances = [4, 6, 12];
const DOT_SPEED_PX_PER_S_PER_A = 60;
const DOT_GAP_PX = 24;

type Point = readonly [number, number];
type Wire = { readonly points: readonly Point[]; readonly current: number };
type Part = { readonly x: number; readonly y: number; readonly isVertical: boolean };

/** Dots that move along a polyline to show conventional current. */
const flowDots = (context: CanvasRenderingContext2D, points: readonly Point[], phase: number) => {
  let total = 0;
  const segments = points.slice(1).map((end, index) => {
    const start = points[index] ?? end;
    const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
    const segment = { start, end, length, offset: total };
    total += length;

    return segment;
  });
  if (total < 1) return;

  context.fillStyle = palette.orange;
  for (let distance = ((phase % DOT_GAP_PX) + DOT_GAP_PX) % DOT_GAP_PX; distance < total; distance += DOT_GAP_PX) {
    const segment = segments.find((candidate) => distance <= candidate.offset + candidate.length);
    if (!segment) continue;

    const fraction = (distance - segment.offset) / (segment.length || 1);
    context.beginPath();
    context.arc(segment.start[0] + (segment.end[0] - segment.start[0]) * fraction, segment.start[1] + (segment.end[1] - segment.start[1]) * fraction, 3, 0, Math.PI * 2);
    context.fill();
  }
};

export const CircuitLab = () => {
  const [layout, setLayout] = useState<CircuitLayout>('series');
  const [volts, setVolts] = useState(DEFAULT_VOLTS);
  const [resistances, setResistances] = useState<Resistances>(DEFAULT_RESISTANCES);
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
    }

    context.strokeStyle = palette.muted;
    context.lineWidth = 2.5;
    context.lineJoin = 'round';
    for (const { points } of wires) {
      context.beginPath();
      points.forEach(([x, y], index) => (index ? context.lineTo(x, y) : context.moveTo(x, y)));
      context.stroke();
    }
    for (const wire of wires) flowDots(context, wire.points, seconds.current * DOT_SPEED_PX_PER_S_PER_A * wire.current);

    // The supply: the long plate is the + side.
    const batteryX = toX(0.1);
    const batteryY = toY(0.5);
    context.fillStyle = palette.background;
    context.fillRect(batteryX - 22, toY(0.38), 44, toY(0.62) - toY(0.38));
    context.strokeStyle = palette.ink;
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(batteryX - 20, batteryY - 8);
    context.lineTo(batteryX + 20, batteryY - 8);
    context.stroke();
    context.lineWidth = 6;
    context.beginPath();
    context.moveTo(batteryX - 10, batteryY + 8);
    context.lineTo(batteryX + 10, batteryY + 8);
    context.stroke();
    context.lineWidth = 2.5;
    context.beginPath();
    context.moveTo(batteryX, toY(0.38));
    context.lineTo(batteryX, batteryY - 8);
    context.moveTo(batteryX, batteryY + 8);
    context.lineTo(batteryX, toY(0.62));
    context.stroke();
    drawRichText(context, '+', batteryX + 24, batteryY - 10, palette.red, 14);
    drawRichText(context, '−', batteryX + 24, batteryY + 16, palette.blue, 14);
    drawRichText(context, `${volts} V`, isNarrow ? batteryX + 24 : batteryX - 26, isNarrow ? batteryY + 36 : batteryY + 4, palette.ink, 13, isNarrow ? 'left' : 'right');

    // The ammeter in the main line.
    const ammeterX = toX(0.28);
    const ammeterY = toY(0.85);
    context.fillStyle = palette.background;
    context.strokeStyle = palette.ink;
    context.lineWidth = 2;
    context.beginPath();
    context.arc(ammeterX, ammeterY, 13, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    drawRichText(context, 'A', ammeterX, ammeterY + 5, palette.ink, 13, 'center');
    drawRichText(context, `${fmt(current)} A`, ammeterX, ammeterY + 30, palette.ink, 12, 'center');

    // Resistors glow with their power.
    const maxPower = Math.max(...powers, 1e-9);
    const length = Math.min(toX(0.12), 90);
    const thickness = 18;
    parts.forEach(({ x, y, isVertical }, index) => {
      const centerX = toX(x);
      const centerY = toY(y);
      const boxWidth = isVertical ? thickness : length;
      const boxHeight = isVertical ? length : thickness;
      context.fillStyle = palette.background;
      context.fillRect(centerX - boxWidth / 2, centerY - boxHeight / 2, boxWidth, boxHeight);
      context.fillStyle = palette.red;
      context.globalAlpha = 0.12 + 0.6 * ((powers[index] ?? 0) / maxPower);
      context.fillRect(centerX - boxWidth / 2, centerY - boxHeight / 2, boxWidth, boxHeight);
      context.globalAlpha = 1;
      context.strokeStyle = palette.ink;
      context.lineWidth = 2;
      context.strokeRect(centerX - boxWidth / 2, centerY - boxHeight / 2, boxWidth, boxHeight);

      const name = `R${index + 1}`;
      if (isNarrow) {
        drawRichText(context, name, isVertical ? centerX + 14 : centerX, isVertical ? centerY + 4 : centerY - 16, palette.ink, 12, isVertical ? 'left' : 'center');
        return;
      }

      const labelX = isVertical ? centerX + 16 : centerX;
      const labelY = isVertical ? centerY - 10 : centerY - 22;
      const align = isVertical ? 'left' : 'center';
      drawRichText(context, `${name} = ${resistances[index]} Ω`, labelX, labelY, palette.ink, 12, align);
      drawRichText(context, `${fmt(currents[index] ?? 0)} A · ${fmt(voltages[index] ?? 0)} V`, labelX, labelY + (isVertical ? 16 : 42 + thickness / 2), palette.cyan, 11, align);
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
