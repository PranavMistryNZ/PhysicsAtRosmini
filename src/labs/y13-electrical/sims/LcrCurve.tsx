import { useRef, type PointerEvent } from 'react';
import { arrow, clear, line } from '../../../simulation/drawing';
import { nice } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { SUPPLY_VOLTS, lcrAt, resonanceExponent, resonantHertz, type LcrParts } from './acMaths';
import { CORAL, GREEN, ROSE, dot } from '../../../simulation/circuitDrawing';
import type { LcrLab } from './LcrLab';
import { logFrame } from './logFrame';

type Point = { readonly x: number; readonly y: number };
type GraphArea = { readonly x: number; readonly width: number; readonly top: number; readonly bottom: number };

const MIN_HERTZ = 10;
const MAX_HERTZ = 3162;
const MIN_EXPONENT = 1;
const MAX_EXPONENT = 3.5;
const NARROW_CANVAS_PX = 640;
const GRAB_MARGIN = 6;
const SNAP_EXPONENT = 0.012;
const MAX_OHMS = 1e5;
const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

const frequencySamples = (step: number) => {
  const exponents: number[] = [];
  for (let e = MIN_EXPONENT; e <= MAX_EXPONENT + 1e-4; e += step) exponents.push(e);

  return exponents;
};

const drawPhasors = (c: CanvasRenderingContext2D, W: number, parts: LcrParts, hertz: number, panelWidth: number, panelHeight: number, isNarrow: boolean) => {
  const k = lcrAt(parts, hertz);
  const ox = isNarrow ? W * 0.25 : 40;
  const oy = panelHeight / 2;
  const scale = Math.min(panelWidth - ox - 30, panelHeight / 2 - 30) / Math.max(k.VR, k.VL, k.VC, SUPPLY_VOLTS);
  const net = k.VL - k.VC;
  const isInductive = k.VL >= k.VC;

  line(c, ox - 10, oy, panelWidth - 10, oy, palette.axis, 1);
  line(c, ox, 24, ox, panelHeight - 24, palette.axis, 1);
  arrow(c, ox, oy, ox + k.VR * scale, oy, GREEN, 3.5, 13.5);
  arrow(c, ox, oy, ox, oy - k.VL * scale, palette.cyan, 3, 13);
  arrow(c, ox, oy, ox, oy + k.VC * scale, ROSE, 3, 13);
  line(c, ox + k.VR * scale, oy, ox + k.VR * scale, oy - net * scale, 'rgba(255,255,255,.35)', 1.5, [4, 4]);
  arrow(c, ox, oy, ox + k.VR * scale, oy - net * scale, palette.ink, 3.5, 13.5);

  const resistorLabel = `V_R ${k.VR.toFixed(1)} V`;
  if (k.VR * scale > 90) drawRichText(c, resistorLabel, ox + (k.VR * scale) / 2, oy + (isInductive ? 18 : -10), GREEN, 11, 'center');
  else drawRichText(c, resistorLabel, ox + Math.max(k.VR * scale + 14, 72), oy + (isInductive ? 16 : -8), GREEN, 11);
  drawRichText(c, `V_L ${k.VL.toFixed(1)} V`, ox + 6, oy - k.VL * scale - 6, palette.cyan, 11);
  drawRichText(c, `V_C ${k.VC.toFixed(1)} V`, ox + 6, oy + k.VC * scale + 14, ROSE, 11);

  const tipX = ox + k.VR * scale;
  const tipY = oy - net * scale;
  const longerArmY = isInductive ? oy - k.VL * scale : oy + k.VC * scale;
  const isNear = Math.abs(tipY - longerArmY) < 24;
  drawRichText(c, 'V = 10 V', isNear ? Math.max(tipX + 10, ox + 86) : tipX + 8, tipY + (isNear ? 4 : isInductive ? -12 : 18), palette.ink, 11);
  drawRichText(c, 'I →', panelWidth - 30, oy - 6, palette.yellow, 11, 'right');

  if (Math.abs(k.phi) > 0.02) {
    c.strokeStyle = palette.yellow;
    c.lineWidth = 1.5;
    c.beginPath();
    c.arc(ox, oy, 26, 0, -k.phi, k.phi > 0);
    c.stroke();
    drawRichText(c, 'φ', ox + 38 * Math.cos(-k.phi / 2), oy + 38 * Math.sin(-k.phi / 2) + 4, palette.yellow, 12, 'center');
  }
  const degrees = Math.abs((k.phi * 180) / Math.PI).toFixed(0);
  drawRichText(c, Math.abs(k.phi) <= 0.02 ? 'φ = 0°: I in phase with V' : `φ = ${degrees}°: I ${k.phi > 0 ? 'lags' : 'leads'} V`, panelWidth - 10, panelHeight - 12, palette.yellow, 12, 'right');
};

const drawGraphs = (c: CanvasRenderingContext2D, W: number, H: number, parts: LcrParts, hertz: number, isNarrow: boolean, panelHeight: number): GraphArea => {
  const k = lcrAt(parts, hertz);
  const f0 = resonantHertz(parts);
  const panelWidth = isNarrow ? W : Math.min(W * 0.38, 340);
  const gx = isNarrow ? 60 : panelWidth + 58;
  const gw = W - gx - 16;
  const gy = isNarrow ? panelHeight + 10 : 22;
  const gh = (H - gy - 50) / 2;

  const currentMax = nice((SUPPLY_VOLTS / parts.ohms) * 1.05);
  const currentGraph = logFrame(c, { x: gx, y: gy, width: gw, height: gh }, { xMin: MIN_HERTZ, xMax: MAX_HERTZ, yMin: 0, yMax: currentMax }, { y: 'current I = V/Z (A)', isYLog: false });
  for (let i = 0; i <= 4; i++) drawRichText(c, ((currentMax * i) / 4).toPrecision(2), gx - 4, gy + gh - (gh * i) / 4, palette.muted, 10, 'right', 'middle');
  c.strokeStyle = palette.yellow;
  c.lineWidth = 2.5;
  c.beginPath();
  frequencySamples(0.005).forEach((e, index) => {
    const f = 10 ** e;
    const x = currentGraph.toX(f);
    const y = currentGraph.toY(lcrAt(parts, f).I);
    if (index) c.lineTo(x, y);
    else c.moveTo(x, y);
  });
  c.stroke();
  if (f0 >= MIN_HERTZ && f0 <= MAX_HERTZ) {
    line(c, currentGraph.toX(f0), gy, currentGraph.toX(f0), gy + gh, 'rgba(255,255,255,.35)', 1, [4, 4]);
    drawRichText(c, 'f₀', currentGraph.toX(f0) + 4, gy + 12, palette.ink, 11);
  }
  const dotX = currentGraph.toX(hertz);
  const dotY = currentGraph.toY(k.I);
  dot(c, dotX, dotY, 7, CORAL);
  c.strokeStyle = '#fff';
  c.lineWidth = 1.5;
  c.beginPath();
  c.arc(dotX, dotY, 7, 0, 2 * Math.PI);
  c.stroke();
  line(c, dotX, dotY, dotX, gy + gh, 'rgba(255,138,122,.5)', 1, [3, 3]);
  drawRichText(c, 'drag to change f', gx + gw - 4, gy + 12, palette.muted, 10, 'right');

  const lowerTop = gy + gh + 28;
  const lowerGraph = logFrame(c, { x: gx, y: lowerTop, width: gw, height: gh }, { xMin: MIN_HERTZ, xMax: MAX_HERTZ, yMin: 1, yMax: MAX_OHMS }, { y: 'reactance and impedance (Ω)', x: 'frequency', isYLog: true });
  const ohmsAt = (name: 'XL' | 'XC' | 'Z', f: number) => clamp(lcrAt(parts, f)[name], 1, MAX_OHMS);
  for (const [name, color] of [['XL', palette.cyan], ['XC', ROSE], ['Z', palette.ink]] as const) {
    c.strokeStyle = color;
    c.lineWidth = name === 'Z' ? 2.6 : 2;
    c.beginPath();
    frequencySamples(0.01).forEach((e, index) => {
      const f = 10 ** e;
      if (index) c.lineTo(lowerGraph.toX(f), lowerGraph.toY(ohmsAt(name, f)));
      else c.moveTo(lowerGraph.toX(f), lowerGraph.toY(ohmsAt(name, f)));
    });
    c.stroke();
  }
  drawRichText(c, 'X_L', gx + gw - 4, lowerGraph.toY(ohmsAt('XL', 3000)) - 6, palette.cyan, 11, 'right');
  drawRichText(c, 'X_C', gx + 6, lowerGraph.toY(ohmsAt('XC', 12)) - 6, ROSE, 11);
  const zFrequency = clamp(f0, MIN_HERTZ, MAX_HERTZ);
  drawRichText(
    c,
    W < 600 ? 'Z: smallest at f₀' : 'Z (impedance): smallest at f₀, where the current is largest',
    lowerGraph.toX(zFrequency),
    lowerGraph.toY(ohmsAt('Z', zFrequency)) + 18,
    palette.ink,
    11,
    zFrequency > 600 || W < 600 ? 'right' : 'left',
  );
  line(c, lowerGraph.toX(hertz), lowerTop, lowerGraph.toX(hertz), gy + 2 * gh + 28, 'rgba(255,255,255,.4)', 1, [4, 4]);

  return { x: gx, width: gw, top: gy, bottom: gy + 2 * gh + 28 };
};

export const LcrCurve = ({ lab }: { readonly lab: LcrLab }) => {
  const area = useRef<GraphArea>(undefined);
  const isDragging = useRef(false);

  const draw = ({ context: c, width: W, height: H }: CanvasFrame) => {
    clear(c, W, H);
    const isNarrow = W < NARROW_CANVAS_PX;
    const panelWidth = isNarrow ? W : Math.min(W * 0.38, 340);
    const panelHeight = isNarrow ? 300 : H;
    drawPhasors(c, W, lab.parts, lab.hertz, panelWidth, panelHeight, isNarrow);
    area.current = drawGraphs(c, W, H, lab.parts, lab.hertz, isNarrow, panelHeight);
  };

  const locate = (event: PointerEvent<HTMLCanvasElement>): Point => {
    const box = event.currentTarget.getBoundingClientRect();

    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };
  const isOnGraph = ({ x, y }: Point) => {
    const graph = area.current;

    return graph !== undefined && x >= graph.x - GRAB_MARGIN && x <= graph.x + graph.width + GRAB_MARGIN && y >= graph.top - GRAB_MARGIN && y <= graph.bottom + GRAB_MARGIN;
  };
  const setFrequency = ({ x }: Point) => {
    const graph = area.current;
    if (!graph) return;

    const exponent = clamp(MIN_EXPONENT + ((x - graph.x) / graph.width) * (Math.log10(MAX_HERTZ) - MIN_EXPONENT), MIN_EXPONENT, MAX_EXPONENT);
    const resonance = resonanceExponent(lab.parts);
    lab.set('exponent', Number((Math.abs(exponent - resonance) < SNAP_EXPONENT ? resonance : exponent).toFixed(3)));
  };

  return (
    <SimulationCanvas
      label="Phasor diagram of resistor, inductor and capacitor voltages, beside graphs of current and reactance against frequency"
      height={{ wide: 430, narrow: 720 }}
      onDraw={draw}
      onPointerDown={(event) => {
        const point = locate(event);
        if (!isOnGraph(point)) return;

        isDragging.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        setFrequency(point);
      }}
      onPointerMove={(event) => {
        if (isDragging.current) setFrequency(locate(event));
      }}
      onPointerUp={() => {
        isDragging.current = false;
      }}
      onPointerCancel={() => {
        isDragging.current = false;
      }}
    />
  );
};
