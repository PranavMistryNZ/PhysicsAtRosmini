import Box from '@mui/material/Box';
import { useRef } from 'react';
import { arrow, clear } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { SUPPLY_VOLTS, lcrAt, type LcrAt } from './acMaths';
import { GREEN, ROSE } from '../../../simulation/circuitDrawing';
import type { LcrLab } from './LcrLab';
import { Lines } from '../../../components/content/Lines';

type Context = CanvasRenderingContext2D;
type Point = readonly [number, number];
type Reading = LcrAt & { readonly ohms: number; readonly henries: number; readonly farads: number };

const TAU = Math.PI * 2;
const TURNS_PER_SECOND = 0.3;
const PEAK = Math.SQRT2;
const CHARGE_SPEED = 60;
const CHARGE_SPACING = 34;
const CHARGE_PIXELS = 40;
const NARROW_CANVAS_PX = 520;
const CURRENT_COLOR = palette.yellow;
const RESISTOR_COLOR = GREEN;
const INDUCTOR_COLOR = palette.cyan;
const CAPACITOR_COLOR = ROSE;
const mod = (value: number, n: number) => ((value % n) + n) % n;
const signedVolts = (value: number) => `${value >= 0 ? '+' : '−'}${Math.abs(value).toFixed(1)} V`;

const reading = (lab: LcrLab): Reading => ({ ...lab.parts, ...lcrAt(lab.parts, lab.hertz) });

const fade = (c: Context, alpha: number, drawIt: () => void) => {
  c.save();
  c.globalAlpha = alpha;
  drawIt();
  c.restore();
};
const vector = (c: Context, from: Point, to: Point, color: string, width: number, alpha = 1) => fade(c, alpha, () => arrow(c, from[0], from[1], to[0], to[1], color, width, 10 + width));
const rightAngle = (c: Context, cx: number, cy: number, a: Point, b: Point) => {
  const size = 10;
  c.strokeStyle = palette.muted;
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(cx + a[0] * size, cy + a[1] * size);
  c.lineTo(cx + a[0] * size + b[0] * size, cy + a[1] * size + b[1] * size);
  c.lineTo(cx + b[0] * size, cy + b[1] * size);
  c.stroke();
};
const axesCross = (c: Context, cx: number, cy: number, radius: number) => {
  c.strokeStyle = palette.grid;
  c.lineWidth = 1;
  for (let k = -2; k <= 2; k++) {
    c.beginPath();
    c.moveTo(cx + (k * radius) / 2, cy - radius * 1.08);
    c.lineTo(cx + (k * radius) / 2, cy + radius * 1.08);
    c.moveTo(cx - radius * 1.08, cy + (k * radius) / 2);
    c.lineTo(cx + radius * 1.08, cy + (k * radius) / 2);
    c.stroke();
  }
  fade(c, 0.6, () => {
    c.strokeStyle = palette.axis;
    c.beginPath();
    c.moveTo(cx - radius * 1.1, cy);
    c.lineTo(cx + radius * 1.1, cy);
    c.moveTo(cx, cy - radius * 1.1);
    c.lineTo(cx, cy + radius * 1.1);
    c.stroke();
  });
};

const drawCircuit = (c: Context, W: number, H: number, p: Reading, theta: number, charges: number) => {
  const isNarrow = W < NARROW_CANVAS_PX;
  const x0 = isNarrow ? 34 : 70;
  const x1 = W - (isNarrow ? 18 : 40);
  const yTop = isNarrow ? 96 : 92;
  const yBottom = H - (isNarrow ? 54 : 50);
  const yMiddle = (yTop + yBottom) / 2;
  const current = p.I * PEAK * Math.sin(theta);
  const vR = p.VR * PEAK * Math.sin(theta);
  const vL = p.VL * PEAK * Math.sin(theta + Math.PI / 2);
  const vC = p.VC * PEAK * Math.sin(theta - Math.PI / 2);
  const vS = SUPPLY_VOLTS * PEAK * Math.sin(theta + p.phi);

  c.strokeStyle = palette.axis;
  c.lineWidth = 2.2;
  c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(x0, yMiddle - 20);
  c.lineTo(x0, yTop);
  c.lineTo(x1, yTop);
  c.lineTo(x1, yBottom);
  c.lineTo(x0, yBottom);
  c.lineTo(x0, yMiddle + 20);
  c.stroke();

  const perimeter = 2 * (x1 - x0 + (yBottom - yTop));
  const count = Math.round(perimeter / CHARGE_SPACING);
  const onWire = (distance: number): Point => {
    let s = mod(distance, perimeter);
    const across = x1 - x0;
    const down = yBottom - yTop;
    if (s < across) return [x0 + s, yTop];
    s -= across;
    if (s < down) return [x1, yTop + s];
    s -= down;
    if (s < across) return [x1 - s, yBottom];
    s -= across;

    return [x0, yBottom - s];
  };
  c.fillStyle = CURRENT_COLOR;
  c.globalAlpha = 0.7;
  for (let k = 0; k < count; k++) {
    const [x, y] = onWire((k * perimeter) / count + charges * CHARGE_PIXELS);
    if (Math.abs(x - x0) < 2 && Math.abs(y - yMiddle) < 24) continue;

    c.beginPath();
    c.arc(x, y, 2.6, 0, TAU);
    c.fill();
  }
  c.globalAlpha = 1;

  c.strokeStyle = '#e9edf8';
  c.lineWidth = 2;
  c.fillStyle = palette.background;
  c.beginPath();
  c.arc(x0, yMiddle, 20, 0, TAU);
  c.fill();
  c.stroke();
  c.beginPath();
  for (let k = 0; k <= 24; k++) {
    const x = x0 - 12 + k;
    const y = yMiddle - 7 * Math.sin((k / 24) * TAU);
    if (k) c.lineTo(x, y);
    else c.moveTo(x, y);
  }
  c.stroke();
  drawRichText(c, 'V_s', x0 + (isNarrow ? 26 : -28), yMiddle - (isNarrow ? 30 : 0), '#e9edf8', 14, isNarrow ? 'left' : 'right', 'middle');

  const parts = [
    { name: 'R', at: 0.22, color: RESISTOR_COLOR, instant: vR, rms: p.VR, value: `R = ${p.ohms} Ω` },
    { name: 'L', at: 0.5, color: INDUCTOR_COLOR, instant: vL, rms: p.VL, value: `L = ${Math.round(p.henries * 1000)} mH` },
    { name: 'C', at: 0.78, color: CAPACITOR_COLOR, instant: vC, rms: p.VC, value: `C = ${Math.round(p.farads * 1e6)} µF` },
  ];
  for (const { name, at, color, instant, rms, value } of parts) {
    const x = x0 + (x1 - x0) * at;
    const halfWidth = isNarrow ? 20 : 26;
    c.fillStyle = palette.background;
    c.fillRect(x - halfWidth - 2, yTop - 14, 2 * halfWidth + 4, 28);
    c.strokeStyle = color;
    c.lineWidth = 2.4;
    c.beginPath();
    if (name === 'R') {
      c.strokeRect(x - halfWidth, yTop - 8, 2 * halfWidth, 16);
      c.moveTo(x - halfWidth - 2, yTop);
      c.lineTo(x - halfWidth, yTop);
      c.moveTo(x + halfWidth, yTop);
      c.lineTo(x + halfWidth + 2, yTop);
    } else if (name === 'L') {
      c.moveTo(x - halfWidth - 2, yTop);
      for (let b = 0; b < 4; b++) c.arc(x - halfWidth + (b + 0.5) * (halfWidth / 2), yTop, halfWidth / 4, Math.PI, 0);
      c.lineTo(x + halfWidth + 2, yTop);
    } else {
      c.moveTo(x - halfWidth - 2, yTop);
      c.lineTo(x - 4, yTop);
      c.moveTo(x - 4, yTop - 13);
      c.lineTo(x - 4, yTop + 13);
      c.moveTo(x + 4, yTop - 13);
      c.lineTo(x + 4, yTop + 13);
      c.moveTo(x + 4, yTop);
      c.lineTo(x + halfWidth + 2, yTop);
    }
    c.stroke();
    drawRichText(c, `V_${name}`, x, yTop - (isNarrow ? 60 : 58), color, 13, 'center', 'middle');
    drawRichText(c, signedVolts(instant), x, yTop - (isNarrow ? 42 : 40), color, isNarrow ? 13 : 15, 'center', 'middle');
    drawRichText(c, `${rms.toFixed(1)} V rms`, x, yTop - 24, palette.muted, 11, 'center', 'middle');
    drawRichText(c, value, x, yTop + 24, palette.muted, 11, 'center', 'middle');
  }

  const arrowX = x0 + (x1 - x0) * 0.5;
  const direction = current >= 0 ? 1 : -1;
  vector(c, [arrowX - 22 * direction, yBottom], [arrowX + 22 * direction, yBottom], CURRENT_COLOR, 2.2, Math.abs(current) > 0.002 ? 1 : 0.35);
  drawRichText(c, `I = ${(current * 1000).toFixed(0)} mA`, arrowX, yBottom + 18, CURRENT_COLOR, 12, 'center', 'middle');
  const sum = `At this instant:  V_R + V_L + V_C = ${vR >= 0 ? '' : '−'}${Math.abs(vR).toFixed(1)}${vL >= 0 ? ' + ' : ' − '}${Math.abs(vL).toFixed(1)}${vC >= 0 ? ' + ' : ' − '}${Math.abs(vC).toFixed(1)} = ${vS.toFixed(1)} V = V_s`;
  drawRichText(c, sum, W / 2, H - 12, palette.ink, isNarrow ? 10.5 : 12.5, 'center', 'middle');
};

const drawEach = (c: Context, W: number, H: number, p: Reading, theta: number) => {
  const cx = W / 2;
  const cy = H / 2 + 8;
  const radius = Math.min(W, H) * 0.36;
  const k = radius / Math.max(p.VR, p.VL, p.VC, 0.01);
  const tip = (magnitude: number, angle: number): Point => [cx + magnitude * Math.cos(angle), cy - magnitude * Math.sin(angle)];
  axesCross(c, cx, cy, radius);
  drawRichText(c, '1 · Each voltage, from the origin', 12, 16, palette.ink, 13, 'left', 'middle');

  const items = [
    { magnitude: 0.5 * radius, angle: theta, color: CURRENT_COLOR, label: 'I', width: 2.2 },
    { magnitude: p.VR * k, angle: theta, color: RESISTOR_COLOR, label: 'V_R', width: 3.4 },
    { magnitude: p.VL * k, angle: theta + Math.PI / 2, color: INDUCTOR_COLOR, label: 'V_L', width: 3.4 },
    { magnitude: p.VC * k, angle: theta - Math.PI / 2, color: CAPACITOR_COLOR, label: 'V_C', width: 3.4 },
  ];
  for (const { magnitude, angle, color, label, width } of items) {
    const end = tip(magnitude, angle);
    vector(c, [cx, cy], end, color, width);
    let at = tip(magnitude + 16, angle);
    if (label === 'I') {
      const along = tip(magnitude * 0.75, angle);
      at = [along[0] + 15 * Math.sin(angle), along[1] + 15 * Math.cos(angle)];
    }
    drawRichText(c, label, at[0], at[1], color, 14, 'center', 'middle');
  }
  const current: Point = [Math.cos(theta), -Math.sin(theta)];
  rightAngle(c, cx, cy, current, [Math.cos(theta + Math.PI / 2), -Math.sin(theta + Math.PI / 2)]);
  rightAngle(c, cx, cy, current, [Math.cos(theta - Math.PI / 2), -Math.sin(theta - Math.PI / 2)]);
  drawRichText(c, 'V_R in phase with I · V_L 90° ahead · V_C 90° behind', W / 2, H - 10, palette.muted, 11, 'center', 'middle');
};

const drawAdding = (c: Context, W: number, H: number, p: Reading, theta: number) => {
  const net = p.VL - p.VC;
  const biggest = Math.max(p.VR, p.VL, p.VC, Math.hypot(p.VR, net), 0.01);
  const cx = W / 2;
  const cy = H / 2 + 8;
  const radius = Math.min(W, H) * 0.36;
  const k = radius / biggest;
  const at = (x: number, y: number): Point => [cx + (x * Math.cos(theta) - y * Math.sin(theta)) * k, cy - (x * Math.sin(theta) + y * Math.cos(theta)) * k];
  const origin = at(0, 0);
  const resistor = at(p.VR, 0);
  const inductor = at(0, p.VL);
  const capacitor = at(0, -p.VC);
  const netTip = at(0, net);
  const end = at(p.VR, net);
  const netColor = net > 0 ? INDUCTOR_COLOR : CAPACITOR_COLOR;
  axesCross(c, cx, cy, radius);
  drawRichText(c, '2 · Adding them: V_s', 12, 16, palette.ink, 13, 'left', 'middle');

  const unit = (tipPoint: Point): Point => {
    const dx = tipPoint[0] - origin[0];
    const dy = tipPoint[1] - origin[1];
    const length = Math.hypot(dx, dy) || 1;

    return [dx / length, dy / length];
  };
  const beyond = (tipPoint: Point, distance: number, text: string, color: string, size: number) => {
    const [ux, uy] = unit(tipPoint);
    drawRichText(c, text, tipPoint[0] + ux * distance, tipPoint[1] + uy * distance, color, size, 'center', 'middle');
  };
  vector(c, origin, inductor, INDUCTOR_COLOR, 2, 0.4);
  vector(c, origin, capacitor, CAPACITOR_COLOR, 2, 0.4);
  beyond(inductor, 14, 'V_L', INDUCTOR_COLOR, 12);
  beyond(capacitor, 14, 'V_C', CAPACITOR_COLOR, 12);

  vector(c, origin, resistor, RESISTOR_COLOR, 3.4);
  if (Math.abs(net) * k > 8) beyond(resistor, 16, 'V_R', RESISTOR_COLOR, 14);
  else {
    const [ux, uy] = unit(resistor);
    drawRichText(c, 'V_R', (origin[0] + resistor[0]) / 2 + uy * 16, (origin[1] + resistor[1]) / 2 + ux * 16, RESISTOR_COLOR, 14, 'center', 'middle');
  }
  if (Math.abs(net) * k > 2) {
    vector(c, origin, netTip, netColor, 3.6);
    const [ux, uy] = unit(netTip);
    const side = -uy * (resistor[0] - origin[0]) + ux * (resistor[1] - origin[1]) > 0 ? -1 : 1;
    drawRichText(c, 'V_L − V_C', netTip[0] - ux * 12 - uy * side * 38, netTip[1] - uy * 12 + ux * side * 38, netColor, 12, 'center', 'middle');
    c.save();
    c.strokeStyle = palette.muted;
    c.lineWidth = 1.3;
    c.setLineDash([5, 4]);
    c.beginPath();
    c.moveTo(resistor[0], resistor[1]);
    c.lineTo(end[0], end[1]);
    c.lineTo(netTip[0], netTip[1]);
    c.stroke();
    c.restore();
    const sign = Math.sign(net);
    rightAngle(c, cx, cy, [Math.cos(theta), -Math.sin(theta)], [-Math.sin(theta) * sign, -Math.cos(theta) * sign]);
  }

  vector(c, origin, end, '#e9edf8', 4);
  const [ux, uy] = unit(end);
  const px = -uy;
  const py = ux;
  let side = px * (resistor[0] - origin[0]) + py * (resistor[1] - origin[1]) > 0 ? -1 : 1;
  if (Math.abs(net) * k <= 8) side = -py > 0 ? 1 : -1;
  drawRichText(c, `V_s = ${SUPPLY_VOLTS.toFixed(1)} V`, end[0] + ux * 8 + px * side * 20, end[1] + uy * 8 + py * side * 20, '#e9edf8', 13, 'center', 'middle');

  if (Math.abs(p.phi) > 0.02) {
    const arcRadius = Math.min(30, Math.hypot(resistor[0] - origin[0], resistor[1] - origin[1]) * 0.45);
    c.strokeStyle = palette.ink;
    c.lineWidth = 1.4;
    c.beginPath();
    c.arc(cx, cy, arcRadius, -theta, -(theta + p.phi), p.phi > 0);
    c.stroke();
    const middle = theta + p.phi / 2;
    drawRichText(c, 'φ', cx + (arcRadius + 10) * Math.cos(middle), cy - (arcRadius + 10) * Math.sin(middle), palette.ink, 14, 'center', 'middle');
  }
  drawRichText(c, 'Combine V_L and V_C first, then complete the rectangle with V_R', W / 2, H - 10, palette.muted, 11, 'center', 'middle');
};

const drawImpedance = (c: Context, W: number, H: number, p: Reading) => {
  const net = p.XL - p.XC;
  const biggest = Math.max(p.ohms, Math.abs(net), 1);
  const k = Math.min((W - 150) / Math.max(p.ohms, 1), (H - 40) / Math.max(Math.abs(net), 1), (W - 150) / biggest);
  const ox = 40;
  const oy = net >= 0 ? H - 18 : 20;
  const corner: Point = [ox + p.ohms * k, oy];
  const end: Point = [ox + p.ohms * k, oy - net * k];
  const isTall = Math.abs(net) * k > 3;
  drawRichText(c, 'Impedance triangle (each voltage ÷ I)', W - 10, net >= 0 ? 14 : H - 10, palette.muted, 11, 'right', 'middle');

  vector(c, [ox, oy], corner, RESISTOR_COLOR, 2.4);
  if (isTall) drawRichText(c, `R = ${p.ohms} Ω`, (ox + corner[0]) / 2, oy + (net >= 0 ? -10 : 12), RESISTOR_COLOR, 11, 'center', 'middle');
  if (isTall) {
    const color = net > 0 ? INDUCTOR_COLOR : CAPACITOR_COLOR;
    vector(c, corner, end, color, 2.4);
    drawRichText(c, `X_L − X_C = ${net.toFixed(0)} Ω`, corner[0] + 8, (corner[1] + end[1]) / 2, color, 11, 'left', 'middle');
  }
  vector(c, [ox, oy], end, '#e9edf8', 2.8);
  if (isTall) drawRichText(c, `Z = ${p.Z.toFixed(0)} Ω`, (ox + end[0]) / 2 - 8, (oy + end[1]) / 2 - (net >= 0 ? 8 : -8), '#e9edf8', 11, 'right', 'middle');
  else drawRichText(c, `Z = R = ${p.Z.toFixed(0)} Ω (resonance)`, (ox + end[0]) / 2, oy - 24, '#e9edf8', 11, 'center', 'middle');
};

const summaryLines = (p: Reading) => {
  const net = p.VL - p.VC;

  return [
    `$V_{L} - V_{C} = ${p.VL.toFixed(1)} - ${p.VC.toFixed(1)} = ${net.toFixed(1)}$ V`,
    `$V_{s} = \\sqrt{V_{R}^{2} + (V_{L} - V_{C})^{2}} = \\sqrt{${p.VR.toFixed(1)}^{2} + (${net.toFixed(1)})^{2}} = ${Math.hypot(p.VR, net).toFixed(1)}$ V`,
    `$\\tan\\varphi = \\dfrac{V_{L} - V_{C}}{V_{R}} = \\dfrac{${net.toFixed(1)}}{${p.VR.toFixed(1)}}$, so $\\varphi = ${((p.phi * 180) / Math.PI).toFixed(0)}^{\\circ}$`,
  ];
};

/** The circuit, the voltage phasors from the origin, their sum, and the impedance triangle. They turn while `isRotating`. */
export const LcrDiagrams = ({ lab, isRotating }: { readonly lab: LcrLab; readonly isRotating: boolean }) => {
  const time = useRef(0);
  const charges = useRef(0);
  const angle = () => (isRotating ? TAU * TURNS_PER_SECOND * time.current : 0);

  const advance = (dt: number) => {
    if (!isRotating) {
      time.current = 0;

      return;
    }
    time.current += dt;
    charges.current += Math.sin(angle()) * dt * CHARGE_SPEED;
  };
  // Only the circuit steps the clock, but every canvas needs a loop to follow it.
  const noAdvance = () => undefined;
  const drawOn = (paint: (c: Context, W: number, H: number, p: Reading, theta: number) => void) => ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    paint(context, width, height, reading(lab), angle());
  };

  return (
    <Box sx={{ display: 'grid', gap: 1 }}>
      <SimulationCanvas label="Series circuit with an AC supply, a resistor, an inductor and a capacitor, with the voltage across each" height={{ wide: 290, narrow: 300 }} onDraw={drawOn((c, W, H, p, theta) => drawCircuit(c, W, H, p, theta, charges.current))} onAdvance={advance} />
      <Box sx={{ display: 'grid', gap: 1, gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
        <SimulationCanvas label="Phasor diagram with the current and each voltage drawn from the origin" height={{ wide: 360, narrow: 320 }} onDraw={drawOn(drawEach)} onAdvance={noAdvance} />
        <Box sx={{ display: 'grid', gap: 1 }}>
          <SimulationCanvas label="Phasor diagram combining the voltages from the origin to give the supply voltage" height={{ wide: 300, narrow: 300 }} onDraw={drawOn(drawAdding)} onAdvance={noAdvance} />
          <SimulationCanvas label="Impedance triangle" height={{ wide: 130, narrow: 130 }} onDraw={drawOn(drawImpedance)} onAdvance={noAdvance} />
          <Lines lines={summaryLines(reading(lab))} />
        </Box>
      </Box>
    </Box>
  );
};
