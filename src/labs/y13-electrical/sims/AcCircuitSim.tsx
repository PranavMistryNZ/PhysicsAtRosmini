import Button from '@mui/material/Button';
import { useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { eng } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { acCircuitWorking, seriesCircuit, type SeriesCircuit } from './acCircuitMaths';
import { GREEN, ROSE, WIRE, dot, resistorH } from '../../../simulation/circuitDrawing';
import { Lines } from '../../../components/content/Lines';

type CircuitType = 'RL' | 'RC' | 'LCR';

const TYPES = [
  ['RL', 'RL circuit'],
  ['RC', 'RC circuit'],
  ['LCR', 'LCR circuit'],
] as const;
const SUPPLY_COLOR = '#e9edf8';
const MIN_FREQUENCY = 10;
const MAX_FREQUENCY = 10000;
const CIRCUIT_HEIGHT_NARROW = 200;
const COMPONENT_WIDTH = 46;
const LOG_STEP = 0.02;

/** A slider that moves by powers of ten, keeping two significant figures so values read cleanly. */
const logSlider = (label: string, value: number, unit: string, min: number, max: number, onChange: (value: number) => void) => (
  <SliderControl
    label={label}
    value={Math.log10(value)}
    text={eng(value, unit, 2)}
    min={Math.log10(min)}
    max={Math.log10(max)}
    step={LOG_STEP}
    onChange={(exponent) => onChange(Number((10 ** exponent).toPrecision(2)))}
  />
);

const inductorH = (context: CanvasRenderingContext2D, x: number, y: number, label: string) => {
  const arches = 4;
  const radius = COMPONENT_WIDTH / (2 * arches);
  context.strokeStyle = palette.cyan;
  context.lineWidth = 2;
  context.beginPath();
  for (let n = 0; n < arches; n++) context.arc(x + radius * (2 * n + 1), y, radius, Math.PI, 2 * Math.PI);
  context.stroke();
  drawRichText(context, label, x + COMPONENT_WIDTH / 2, y - 18, palette.cyan, 12, 'center');
};

const capacitorH = (context: CanvasRenderingContext2D, x: number, y: number, label: string) => {
  const middle = x + COMPONENT_WIDTH / 2;
  line(context, middle - 5, y - 14, middle - 5, y + 14, ROSE, 2.5);
  line(context, middle + 5, y - 14, middle + 5, y + 14, ROSE, 2.5);
  drawRichText(context, label, middle, y - 20, ROSE, 12, 'center');
};

type Part = { readonly label: string; readonly draw: (context: CanvasRenderingContext2D, x: number, y: number) => void };

const drawCircuit = (c: CanvasRenderingContext2D, area: { width: number; height: number }, circuit: SeriesCircuit) => {
  const { voltageRms, frequency, resistance, inductance, capacitance } = circuit;
  const left = 36;
  const right = area.width - 24;
  const top = 52;
  const bottom = area.height - 58;
  const middle = (top + bottom) / 2;
  const parts: Part[] = [
    { label: 'R', draw: (context, x, y) => resistorH(context, x, y, COMPONENT_WIDTH, `R = ${eng(resistance, 'Ω', 2)}`, GREEN) },
    ...(inductance === undefined ? [] : [{ label: 'L', draw: (context: CanvasRenderingContext2D, x: number, y: number) => inductorH(context, x, y, `L = ${eng(inductance, 'H', 2)}`) }]),
    ...(capacitance === undefined ? [] : [{ label: 'C', draw: (context: CanvasRenderingContext2D, x: number, y: number) => capacitorH(context, x, y, `C = ${eng(capacitance, 'F', 2)}`) }]),
  ];

  c.lineCap = 'round';
  for (const [x1, y1, x2, y2] of [[left, top, right, top], [right, top, right, bottom], [right, bottom, left, bottom], [left, top, left, middle - 16], [left, middle + 16, left, bottom]] as const) line(c, x1, y1, x2, y2, WIRE, 2);

  parts.forEach(({ draw }, index) => {
    const x = left + ((right - left) * (index + 1)) / (parts.length + 1) - COMPONENT_WIDTH / 2;
    c.fillStyle = palette.background;
    c.fillRect(x - 2, top - 16, COMPONENT_WIDTH + 4, 32);
    line(c, x - 6, top, x, top, WIRE, 2);
    line(c, x + COMPONENT_WIDTH, top, x + COMPONENT_WIDTH + 6, top, WIRE, 2);
    draw(c, x, top);
  });

  c.strokeStyle = SUPPLY_COLOR;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(left, middle, 16, 0, Math.PI * 2);
  c.stroke();
  drawRichText(c, '~', left, middle + 2, SUPPLY_COLOR, 18, 'center', 'middle');
  drawRichText(c, `${eng(voltageRms, 'V', 2)} rms`, left + 22, middle - 6, SUPPLY_COLOR, 11);
  drawRichText(c, `${eng(frequency, 'Hz', 2)}`, left + 22, middle + 9, SUPPLY_COLOR, 11);
  arrow(c, left + 30, top + 14, left + 62, top + 14, palette.yellow, 2, 8);
  drawRichText(c, 'I', left + 46, top + 28, palette.yellow, 12, 'center');
};

const drawPhasors = (c: CanvasRenderingContext2D, area: { x: number; y: number; width: number; height: number }, circuit: SeriesCircuit) => {
  const { voltageR, voltageL, voltageC, phase } = seriesCircuit(circuit);
  const tipY = voltageL - voltageC;
  const highest = Math.max(0, voltageL);
  const lowest = Math.min(0, -voltageC);
  const isSupplyBelow = tipY < 0;
  const margin = 44;
  const scale = Math.min((area.width - 2 * margin) / Math.max(voltageR, 1e-9), (area.height - 2 * margin) / Math.max(highest - lowest, 1e-9));
  const ox = area.x + margin;
  const oy = area.y + margin + highest * scale + (area.height - 2 * margin - (highest - lowest) * scale) / 2;
  const rx = ox + voltageR * scale;
  const at = (volts: number) => oy - volts * scale;

  drawRichText(c, 'Voltage phasors, to scale', area.x + area.width / 2, area.y + 18, palette.muted, 11, 'center');
  line(c, ox, oy, ox + Math.max(voltageR * scale, 40), oy, palette.grid, 1, [4, 4]);
  arrow(c, ox, oy, rx, oy, GREEN, 3, 10);
  drawRichText(c, 'V_R', (ox + rx) / 2, isSupplyBelow ? oy - 8 : oy + 16, GREEN, 11, 'center');
  if (circuit.inductance !== undefined) {
    arrow(c, rx, oy, rx, at(voltageL), palette.cyan, 3, 10);
    drawRichText(c, 'V_L', rx + 8, (oy + at(voltageL)) / 2, palette.cyan, 11);
  }
  if (circuit.capacitance !== undefined) {
    arrow(c, rx, oy, rx, at(-voltageC), ROSE, 3, 10);
    drawRichText(c, 'V_C', rx + 8, (oy + at(-voltageC)) / 2, ROSE, 11);
  }
  arrow(c, ox, oy, rx, at(tipY), SUPPLY_COLOR, 3.5, 12);
  drawRichText(c, 'V_S', (ox + rx) / 2 - 14, (oy + at(tipY)) / 2 + (isSupplyBelow ? 14 : -8), SUPPLY_COLOR, 12, 'center');

  const arcRadius = Math.min(34, Math.max(voltageR * scale, 12) * 0.5);
  c.strokeStyle = palette.yellow;
  c.lineWidth = 1.5;
  c.beginPath();
  c.arc(ox, oy, arcRadius, Math.min(0, -phase), Math.max(0, -phase));
  c.stroke();
  drawRichText(c, 'θ', ox + arcRadius + 8, oy + (phase > 0 ? -6 : 14), palette.yellow, 12, 'center');
  dot(c, ox, oy, 3, palette.ink);
};

const readoutLines = (circuit: SeriesCircuit) => {
  const result = seriesCircuit(circuit);
  const degrees = (Math.abs(result.phase) * 180) / Math.PI;
  const lead = degrees < 0.05 ? 'in phase with the current' : result.phase > 0 ? 'ahead of the current (inductive)' : 'behind the current (capacitive)';

  return [
    `**Reactances** $X_{L}$ = ${eng(result.inductiveReactance, 'Ω', 3)}, $X_{C}$ = ${eng(result.capacitiveReactance, 'Ω', 3)}`,
    `**Impedance** $Z$ = ${eng(result.impedance, 'Ω', 3)}, **current** $\\mathrm{I}$ = ${eng(result.current, 'A', 3)}`,
    `**Voltages** $V_{R}$ = ${eng(result.voltageR, 'V', 3)}, $V_{L}$ = ${eng(result.voltageL, 'V', 3)}, $V_{C}$ = ${eng(result.voltageC, 'V', 3)}`,
    `**Phase** $\\theta$ = ${degrees.toFixed(1)}°: the supply voltage is ${lead}`,
    result.resonantFrequency === undefined ? '' : `**Resonance** $f_{0}$ = ${eng(result.resonantFrequency, 'Hz', 3)}`,
  ].filter((text) => text !== '');
};

export const AcCircuitSim = () => {
  const [type, setType] = useState<CircuitType>('LCR');
  const [voltageRms, setVoltageRms] = useState(12);
  const [frequency, setFrequency] = useState(200);
  const [resistance, setResistance] = useState(20);
  const [inductance, setInductance] = useState(0.05);
  const [capacitance, setCapacitance] = useState(10e-6);
  const circuit: SeriesCircuit = {
    voltageRms,
    frequency,
    resistance,
    inductance: type === 'RC' ? undefined : inductance,
    capacitance: type === 'RL' ? undefined : capacitance,
  };
  const { resonantFrequency } = seriesCircuit(circuit);

  const draw = ({ context: c, width: W, height: H }: CanvasFrame) => {
    clear(c, W, H);
    const isNarrow = W < NARROW_WIDTH_PX;
    const circuitWidth = isNarrow ? W : W * 0.46;
    const circuitHeight = isNarrow ? CIRCUIT_HEIGHT_NARROW : H;
    drawCircuit(c, { width: circuitWidth, height: circuitHeight }, circuit);
    const phasorArea = isNarrow ? { x: 0, y: circuitHeight, width: W, height: H - circuitHeight } : { x: circuitWidth, y: 0, width: W - circuitWidth, height: H };
    drawPhasors(c, phasorArea, circuit);
  };

  return (
    <div>
      <SimulationCanvas label="Series circuit drawn as on an exam paper beside its voltage phasor diagram" height={{ wide: 340, narrow: 560 }} onDraw={draw} />
      <ControlBar>
        <SegmentedControl label="Circuit type" value={type} options={TYPES} onChange={setType} />
        <SliderControl label="Supply, V_rms" value={voltageRms} text={`${voltageRms} V`} min={1} max={30} step={1} onChange={setVoltageRms} />
        {logSlider('Frequency, f', frequency, 'Hz', MIN_FREQUENCY, MAX_FREQUENCY, setFrequency)}
        {logSlider('Resistance, R', resistance, 'Ω', 1, 1000, setResistance)}
        {type !== 'RC' && logSlider('Inductance, L', inductance, 'H', 0.001, 1, setInductance)}
        {type !== 'RL' && logSlider('Capacitance, C', capacitance, 'F', 1e-7, 1e-3, setCapacitance)}
        {resonantFrequency !== undefined && (
          <Button variant="contained" onClick={() => setFrequency(Number(Math.min(MAX_FREQUENCY, Math.max(MIN_FREQUENCY, resonantFrequency)).toPrecision(3)))}>
            Go to resonance
          </Button>
        )}
        <Readout>
          <Lines lines={readoutLines(circuit)} />
        </Readout>
        <WorkingSteps steps={acCircuitWorking(circuit)} />
      </ControlBar>
    </div>
  );
};
