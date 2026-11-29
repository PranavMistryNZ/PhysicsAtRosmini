import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../components/content/MathText';
import { ControlBar, Readout, SelectControl, SliderControl } from '../../simulation/controls';
import { arrow, clear, line, plotFrame, type Point } from '../../simulation/drawing';
import { fmt } from '../../simulation/format';
import { drawGrip } from '../../simulation/grip';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { COMPONENT_OPTIONS, MAX_RESISTOR_OHMS, MIN_RESISTOR_OHMS, MIN_VOLTS, currentAt, graphMaxVolts, isComponent, maxVolts, type Component } from './voltageCurrent';

const DEFAULT_VOLTS = 6;
const DEFAULT_OHMS = 20;
const LAMP_GLOW_WATTS = 7.2;
const CURVE_STEPS = 160;
const GRAB_MARGIN_PX = 10;

type Graph = { readonly x: number; readonly y: number; readonly width: number; readonly height: number };
type Readings = Record<Component, Point[]>;

const NOTES: Record<Component, string> = {
  resistor:
    'Ohmic conductor: the graph is a straight line through the origin, so V is proportional to I and the resistance $R = \\frac{V}{\\mathrm{I}}$ is the same at every point. The gradient of this graph is the resistance.',
  lamp: 'Non-ohmic: the graph curves. As the current increases the filament gets hotter and its resistance increases, so each extra volt gives less extra current. Calculate $R = \\frac{V}{\\mathrm{I}}$ at two points to show it. Do not use the gradient of the curve.',
  diode:
    'Non-ohmic: a diode lets current through in one direction only. Below about 0.6 V, and for any reverse voltage, there is almost no current (very large resistance). Above it, the current rises steeply (small resistance).',
};

const COMPONENT_NAMES: Record<Component, string> = { resistor: 'resistor', lamp: 'filament lamp', diode: 'diode' };

export const VoltageCurrentLab = () => {
  const [component, setComponent] = useState<Component>('resistor');
  const [volts, setVolts] = useState(DEFAULT_VOLTS);
  const [ohms, setOhms] = useState(DEFAULT_OHMS);
  const [showCurve, setShowCurve] = useState(false);
  const [points, setPoints] = useState<Readings>({ resistor: [], lamp: [], diode: [] });
  const graph = useRef<Graph>({ x: 0, y: 0, width: 0, height: 0 });
  const isDragging = useRef(false);
  const hasMoved = useRef(false);

  const topVolts = graphMaxVolts(component);
  const amps = currentAt(component, volts, ohms);
  const resistance = Math.abs(amps) > 1e-9 ? volts / amps : undefined;
  const power = volts * amps;

  const record = () => setPoints((all) => ({ ...all, [component]: [...all[component], [amps, volts]] }));

  const chooseComponent = (next: Component) => {
    setComponent(next);
    setVolts((current) => Math.min(current, maxVolts(next)));
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const isNarrow = width < NARROW_WIDTH_PX;
    const left = 20;
    const circuitWidth = isNarrow ? width - 40 : width * 0.34;
    const right = left + circuitWidth;
    const top = 44;
    const bottom = isNarrow ? height * 0.3 : height - 70;
    const middleX = (left + right) / 2;
    const middleY = (top + bottom) / 2;

    // Circuit loop with supply, ammeter, component and voltmeter.
    context.strokeStyle = palette.muted;
    context.lineWidth = 2;
    context.setLineDash([]);
    context.strokeRect(left + 20, top, circuitWidth - 40, bottom - top);
    const blank = (x: number, y: number, boxWidth: number, boxHeight: number) => {
      context.fillStyle = palette.background;
      context.fillRect(x - boxWidth / 2, y - boxHeight / 2, boxWidth, boxHeight);
    };
    blank(middleX, bottom, 40, 24);
    line(context, middleX - 6, bottom - 14, middleX - 6, bottom + 14, palette.ink, 3);
    line(context, middleX + 6, bottom - 7, middleX + 6, bottom + 7, palette.ink, 5);
    drawRichText(context, `supply ${volts.toFixed(1)} V`, middleX, bottom + 30, palette.muted, 10, 'center');

    const meter = (x: number, y: number, letter: string, reading: string, color: string) => {
      context.fillStyle = palette.background;
      context.strokeStyle = color;
      context.lineWidth = 2;
      context.beginPath();
      context.arc(x, y, 15, 0, Math.PI * 2);
      context.fill();
      context.stroke();
      drawRichText(context, letter, x, y + 5, color, 13, 'center');
      drawRichText(context, reading, x, y - 21, color, 10, 'center');
    };
    meter(left + 20, middleY, 'A', `${fmt(amps, 3)} A`, palette.cyan);

    blank(middleX, top, 64, 30);
    context.lineWidth = 2;
    if (component === 'resistor') {
      context.fillStyle = palette.background;
      context.strokeStyle = palette.ink;
      context.fillRect(middleX - 28, top - 9, 56, 18);
      context.strokeRect(middleX - 28, top - 9, 56, 18);
    } else if (component === 'lamp') {
      const glow = Math.min(1, Math.max(0, Math.abs(power) / LAMP_GLOW_WATTS));
      if (glow > 0.02) {
        context.fillStyle = `rgba(255,200,60,${0.15 + 0.6 * glow})`;
        context.beginPath();
        context.arc(middleX, top, 16 + 14 * glow, 0, Math.PI * 2);
        context.fill();
      }
      context.fillStyle = palette.background;
      context.strokeStyle = palette.ink;
      context.beginPath();
      context.arc(middleX, top, 14, 0, Math.PI * 2);
      context.fill();
      context.stroke();
      context.beginPath();
      context.moveTo(middleX - 10, top - 10);
      context.lineTo(middleX + 10, top + 10);
      context.moveTo(middleX + 10, top - 10);
      context.lineTo(middleX - 10, top + 10);
      context.stroke();
      line(context, middleX - 32, top, middleX - 14, top, palette.muted, 2);
      line(context, middleX + 14, top, middleX + 32, top, palette.muted, 2);
    } else {
      line(context, middleX - 32, top, middleX + 32, top, palette.muted, 2);
      context.fillStyle = palette.ink;
      context.beginPath();
      context.moveTo(middleX + 10, top - 12);
      context.lineTo(middleX - 10, top);
      context.lineTo(middleX + 10, top + 12);
      context.closePath();
      context.fill();
      line(context, middleX - 10, top - 12, middleX - 10, top + 12, palette.ink, 3);
    }
    drawRichText(context, COMPONENT_NAMES[component], middleX, top + 30, palette.muted, 10, 'center');

    context.strokeStyle = palette.orange;
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(middleX - 44, top);
    context.lineTo(middleX - 44, top - 26);
    context.lineTo(middleX + 44, top - 26);
    context.lineTo(middleX + 44, top);
    context.stroke();
    meter(middleX, top - 26, 'V', '', palette.orange);
    drawRichText(context, `${volts.toFixed(1)} V`, middleX + 22, top - 30, palette.orange, 10);

    if (Math.abs(amps) > 0.002) {
      const direction = amps > 0 ? 1 : -1;
      arrow(context, right - 20, middleY + direction * 16, right - 20, middleY - direction * 16, palette.cyan, 2.5, 9);
      drawRichText(context, 'I', right - 12, middleY + 4, palette.cyan, 12);
    } else if (component === 'diode' && volts < 0.6) {
      drawRichText(context, 'no current', right - 26, middleY + 4, palette.muted, 10, 'right');
    }

    // Graph: V up, I across, so the gradient is the resistance.
    const areaX = isNarrow ? 52 : right + 70;
    const areaY = isNarrow ? bottom + 70 : 34;
    const area: Graph = { x: areaX, y: areaY, width: width - 18 - areaX, height: height - 46 - areaY };
    graph.current = area;
    const maxAmps = Math.max(0.05, currentAt(component, topVolts, ohms)) * 1.12;
    const minAmps = Math.min(-0.12 * maxAmps, currentAt(component, MIN_VOLTS, ohms) * 1.12);
    const { toX, toY } = plotFrame(context, area, { xMin: minAmps, xMax: maxAmps, yMin: MIN_VOLTS, yMax: topVolts }, { y: 'V (V)', x: 'I (A) →', formatY: (value) => value.toFixed(0) });
    line(context, toX(0), area.y, toX(0), area.y + area.height, palette.axis, 1.5);

    if (showCurve) {
      context.strokeStyle = palette.orange;
      context.globalAlpha = 0.5;
      context.lineWidth = 2;
      context.beginPath();
      for (let step = 0; step <= CURVE_STEPS; step++) {
        const stepVolts = MIN_VOLTS + ((topVolts - MIN_VOLTS) * step) / CURVE_STEPS;
        const x = toX(currentAt(component, stepVolts, ohms));
        if (step) context.lineTo(x, toY(stepVolts));
        else context.moveTo(x, toY(stepVolts));
      }
      context.stroke();
      context.globalAlpha = 1;
    }
    for (const [pointAmps, pointVolts] of points[component]) {
      const x = toX(pointAmps);
      const y = toY(pointVolts);
      context.strokeStyle = palette.orange;
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(x - 4, y - 4);
      context.lineTo(x + 4, y + 4);
      context.moveTo(x + 4, y - 4);
      context.lineTo(x - 4, y + 4);
      context.stroke();
    }
    if (Math.abs(amps) > 1e-6 && component !== 'diode') line(context, toX(0), toY(0), toX(amps), toY(volts), palette.muted, 1, [4, 4]);
    drawGrip(context, toX(amps), toY(volts));
    drawRichText(context, 'drag up and down on the graph to change the voltage · click to record a reading', area.x, height - 10, palette.muted, 9);
  };

  const voltsAt = (event: PointerEvent<HTMLCanvasElement>) => {
    const { y, height } = graph.current;
    const fraction = (y + height - event.nativeEvent.offsetY) / height;

    return Math.min(maxVolts(component), Math.max(MIN_VOLTS, Math.round((MIN_VOLTS + fraction * (topVolts - MIN_VOLTS)) * 10) / 10));
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const { x, y, width, height } = graph.current;
    const { offsetX, offsetY } = event.nativeEvent;
    const isOnGraph = offsetX > x - GRAB_MARGIN_PX && offsetX < x + width + GRAB_MARGIN_PX && offsetY > y - GRAB_MARGIN_PX && offsetY < y + height + GRAB_MARGIN_PX;
    if (!isOnGraph) return;

    isDragging.current = true;
    hasMoved.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!isDragging.current) return;

    hasMoved.current = true;
    setVolts(voltsAt(event));
  };

  const onPointerUp = () => {
    if (isDragging.current && !hasMoved.current) record();
    isDragging.current = false;
  };

  return (
    <div>
      <SimulationCanvas
        label="A circuit with an ammeter and voltmeter, and a graph of voltage against current for the chosen component"
        height={{ wide: 420, narrow: 560 }}
        onDraw={draw}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (isDragging.current = false)}
      />
      <ControlBar>
        <SelectControl
          label="Component"
          value={component}
          options={COMPONENT_OPTIONS}
          onChange={(next) => {
            if (isComponent(next)) chooseComponent(next);
          }}
        />
        <SliderControl label="Voltage across the component" value={volts} text={`${volts.toFixed(1)} V`} min={MIN_VOLTS} max={maxVolts(component)} step={0.1} onChange={setVolts} />
        {component === 'resistor' && (
          <SliderControl
            label="Resistance of the resistor"
            value={ohms}
            text={`${ohms} Ω`}
            min={MIN_RESISTOR_OHMS}
            max={MAX_RESISTOR_OHMS}
            step={5}
            onChange={(next) => {
              setOhms(next);
              setPoints((all) => ({ ...all, resistor: [] }));
            }}
          />
        )}
        <Button size="small" variant="contained" onClick={record}>
          RECORD READING
        </Button>
        <Button size="small" onClick={() => setPoints((all) => ({ ...all, [component]: [] }))}>
          Clear points
        </Button>
        <Button size="small" aria-pressed={showCurve} onClick={() => setShowCurve((shown) => !shown)}>
          Show the full curve
        </Button>
        <Readout>
          Voltage <strong>{volts.toFixed(1)} V</strong> · Current <strong>{fmt(amps, 3)} A</strong> · Resistance, <MathText>{'$\\frac{V}{\\mathrm{I}}$'}</MathText>{' '}
          <strong>{resistance === undefined ? 'very large' : `${fmt(resistance, 3)} Ω`}</strong> · Power, <MathText>{'$V\\mathrm{I}$'}</MathText> <strong>{fmt(power, 3)} W</strong>
        </Readout>
      </ControlBar>
      <Typography component="p" sx={{ mt: 1 }}>
        <MathText>{NOTES[component]}</MathText>
      </Typography>
    </div>
  );
};
