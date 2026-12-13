import { useState } from 'react';
import { ControlBar, Readout, SelectControl } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { eng } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText, type TextAlign } from '../../../simulation/richText';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { NARROW_WIDTH_PX,SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { phasorSum, type AddMode } from './acMaths';
import { GREEN, ROSE } from '../../../simulation/circuitDrawing';
import { useLcrLab } from './LcrLab';
import { Lines } from '../../../components/content/Lines';

type Step = 1 | 2 | 3 | 4;
type Order = 'L' | 'C';

const STEPS: readonly Step[] = [1, 2, 3, 4];
const STEP_NAMES: Readonly<Record<Step, string>> = { 1: 'Reference', 2: 'Directions', 3: 'Nose to tail', 4: 'Resultant' };
const STEP_OPTIONS = STEPS.map((step) => [String(step), `${step} · ${STEP_NAMES[step]}`] as const);
const DIAGRAMS = [
  { value: 'V', label: 'Voltage phasor diagram' },
  { value: 'Z', label: 'Impedance diagram (resistance and reactances)' },
];
const ORDERS = [
  { value: 'L', label: 'Inductor → resistor → capacitor' },
  { value: 'C', label: 'Capacitor → resistor → inductor' },
];
const RESULTANT = '#e9edf8';
const FADE_INDUCTOR = 'rgba(120,217,247,.3)';
const FADE_CAPACITOR = 'rgba(255,158,181,.3)';
const FADE_RESISTOR = 'rgba(143,214,148,.35)';

type Names = { readonly r: string; readonly l: string; readonly c: string; readonly total: string };
const namesFor = (mode: AddMode): Names => (mode === 'Z' ? { r: 'R', l: 'X_L', c: 'X_C', total: 'Z' } : { r: 'V_R', l: 'V_L', c: 'V_C', total: 'V' });
const texNamesFor = (mode: AddMode): Names => (mode === 'Z' ? { r: 'R', l: 'X_{L}', c: 'X_{C}', total: 'Z' } : { r: 'V_{R}', l: 'V_{L}', c: 'V_{C}', total: 'V' });

const stepText = (step: Step, mode: AddMode, order: Order, sum: ReturnType<typeof phasorSum>) => {
  const { along, inductor, capacitor, net, resultant, phi } = sum;
  const isImpedance = mode === 'Z';
  const { r, l, c, total } = texNamesFor(mode);
  const show = (value: number) => (isImpedance ? eng(value, 'Ω', 3) : `${value.toFixed(2)} V`);
  const firstName = order === 'L' ? l : c;
  const firstValue = order === 'L' ? inductor : capacitor;
  const lastName = order === 'L' ? c : l;
  const lastValue = order === 'L' ? capacitor : inductor;
  const degrees = (phi * 180) / Math.PI;
  const lag = Math.abs(degrees) < 1 ? 'in phase with $\\mathrm{I}$' : degrees > 0 ? '$\\mathrm{I}$ lags' : '$\\mathrm{I}$ leads';

  if (step === 1)
    return isImpedance
      ? `**Step 1.** Draw the current $\\mathrm{I}$ horizontally as the reference. The resistance $R$ = ${show(along)} goes along $\\mathrm{I}$, because the voltage across a resistor is **always in phase with the current**.`
      : `**Step 1.** Draw the current $\\mathrm{I}$ horizontally as the reference: in a series circuit it is the same in every component. $V_{R} = \\mathrm{I}R$ = ${show(along)} goes along $\\mathrm{I}$, because the voltage across a resistor is **always in phase with the current**.`;
  if (step === 2)
    return `**Step 2.** $${l}$ = ${show(inductor)} points straight **up** (the inductor voltage leads $\\mathrm{I}$ by 90°). $${c}$ = ${show(capacitor)} points straight **down** (the capacitor voltage lags $\\mathrm{I}$ by 90°). They are 180° apart.`;
  if (step === 3)
    return `**Step 3.** Add the vectors **nose to tail**. Start with $${firstName}$ = ${show(firstValue)}, put the tail of $${r}$ on its nose, then end with $${lastName}$ = ${show(lastValue)}. Going up ${show(inductor)} and down ${show(capacitor)} leaves a net vertical part of $${l} - ${c}$ = ${show(net)}. The order does not matter: you always reach the same end point.`;

  const tail = isImpedance
    ? ' The impedance triangle is the voltage triangle divided by $\\mathrm{I}$, so it has the same shape and the same $\\varphi$.'
    : ` Simply adding the sizes gives ${(along + inductor + capacitor).toFixed(2)} V, not 10 V, because the voltages peak at different times.`;

  return `**Step 4.** The resultant goes from the **first tail to the last nose**. It is the hypotenuse of a right-angled triangle: $${total} = \\sqrt{${r}^{2} + (${l} - ${c})^{2}}$ = **${show(resultant)}**, and $\\tan\\varphi = \\dfrac{${l} - ${c}}{${r}}$, so $\\varphi$ = ${Math.abs(degrees).toFixed(0)}° (${lag}).${tail}`;
};

export const LcrAddSim = () => {
  const lab = useLcrLab();
  const [step, setStep] = useState<Step>(1);
  const [mode, setMode] = useState<AddMode>('V');
  const [order, setOrder] = useState<Order>('L');
  const sum = phasorSum(lab.parts, lab.hertz, mode);

  const draw = ({ context: c, width: W, height: H }: CanvasFrame) => {
    clear(c, W, H);
    const { along: a, inductor: bL, capacitor: bC, net, resultant, phi } = sum;
    const names = namesFor(mode);
    const isImpedance = mode === 'Z';
    const isInductorFirst = order !== 'C';
    const show = (value: number) => (isImpedance ? eng(value, 'Ω', 3) : `${value.toFixed(2)} V`);
    const isNarrow = W < NARROW_WIDTH_PX;
    const isEarly = step <= 2;
    const up = isEarly ? bL : isInductorFirst ? bL : Math.max(0, net);
    const down = isEarly ? bC : isInductorFirst ? Math.max(0, -net) : bC;
    const ox = isNarrow ? 112 : 130;
    const scale = Math.min((W - ox - (isNarrow ? 150 : 260)) / Math.max(a, 1e-9), (H - 70) / Math.max(up + down, 1e-9));
    const oy = 34 + up * scale;
    const tx = ox + a * scale;
    const ey = oy - net * scale;
    const label = (text: string, x: number, y: number, color: string, align: TextAlign = 'left') => drawRichText(c, text, x, y, color, 12, align);
    const isWide = a * scale > 110;

    line(c, ox - 20, oy, W - 20, oy, palette.axis, 1);
    line(c, ox, 14, ox, H - 14, palette.axis, 1);
    arrow(c, ox, oy, W - 26, oy, 'rgba(255,215,106,.55)', 1.5, 11.5);
    drawRichText(c, isNarrow ? 'I (reference)' : 'I  (reference: the same everywhere in series)', W - 26, oy + 16, palette.yellow, 11, 'right');

    if (isEarly) {
      arrow(c, ox, oy, tx, oy, GREEN, 4, 14);
      if (isWide) label(`${names.r} = ${show(a)}`, ox + (a * scale) / 2, oy + 18, GREEN, 'center');
      else label(`${names.r} = ${show(a)}`, tx + 6, oy + 18, GREEN);
      if (step === 1) label(isImpedance ? 'R is drawn along I' : 'in phase with I', isWide ? ox + (a * scale) / 2 : tx + 6, oy + 34, GREEN, isWide ? 'center' : 'left');
      if (step === 2) {
        arrow(c, ox, oy, ox, oy - bL * scale, palette.cyan, 3, 13);
        arrow(c, ox, oy, ox, oy + bC * scale, ROSE, 3, 13);
        label(`${names.l} = ${show(bL)}`, ox - 8, oy - bL * scale + 4, palette.cyan, 'right');
        label('leads I by 90°', ox - 8, oy - bL * scale + 20, palette.cyan, 'right');
        label(`${names.c} = ${show(bC)}`, ox - 8, oy + bC * scale - 12, ROSE, 'right');
        label('lags I by 90°', ox - 8, oy + bC * scale + 4, ROSE, 'right');
      }

      return;
    }

    const firstRise = isInductorFirst ? bL : -bC;
    const y1 = oy - firstRise * scale;
    const firstColor = isInductorFirst ? palette.cyan : ROSE;
    const lastColor = isInductorFirst ? ROSE : palette.cyan;
    const firstName = isInductorFirst ? names.l : names.c;
    const lastName = isInductorFirst ? names.c : names.l;
    const firstSize = isInductorFirst ? bL : bC;
    const lastSize = isInductorFirst ? bC : bL;
    const isFinal = step >= 4;
    const firstFade = isInductorFirst ? FADE_INDUCTOR : FADE_CAPACITOR;
    const lastFade = isInductorFirst ? FADE_CAPACITOR : FADE_INDUCTOR;
    arrow(c, ox, oy, ox, y1, isFinal ? firstFade : firstColor, 3.5, 14.5);
    arrow(c, ox, y1, tx, y1, isFinal ? FADE_RESISTOR : GREEN, 3.5, 14.5);
    arrow(c, tx, y1, tx, ey, isFinal ? lastFade : lastColor, 3.5, 14.5);
    c.strokeStyle = palette.ink;
    c.lineWidth = 1.5;
    c.beginPath();
    c.arc(ox, oy, 4, 0, 2 * Math.PI);
    c.stroke();

    if (!isFinal) {
      label(`1 · ${firstName} = ${show(firstSize)}`, ox - 10, (oy + y1) / 2 + 4, firstColor, 'right');
      if (a * scale > 130) label(`2 · ${names.r} = ${show(a)}`, (ox + tx) / 2, isInductorFirst ? y1 - 10 : y1 + 20, GREEN, 'center');
      else label(`2 · ${names.r} = ${show(a)}`, tx + 10, isInductorFirst ? y1 - 6 : y1 + 18, GREEN);
      const thirdY = Math.abs(y1 - ey) < 60 ? (y1 + ey) / 2 + 4 : isInductorFirst ? Math.max((y1 + ey) / 2, y1 + 40) : Math.min((y1 + ey) / 2, y1 - 30);
      label(`3 · ${lastName} = ${show(lastSize)}`, tx + 10, thirdY, lastColor);
      label('start', ox - 10, oy + 18, palette.muted, 'right');
      label('end', tx + 10, ey + (isInductorFirst ? (bC > 0 ? 16 : -8) : -8), palette.muted);

      return;
    }

    line(c, ox, oy, tx, oy, GREEN, 3, [6, 4]);
    label(`${names.r} = ${show(a)}`, isWide ? (ox + tx) / 2 : tx + 6, oy + (net >= 0 ? 18 : -8), GREEN, isWide ? 'center' : 'left');
    if (Math.abs(net * scale) > 14 && a * scale > 14) {
      c.strokeStyle = 'rgba(255,255,255,.6)';
      c.lineWidth = 1;
      c.strokeRect(tx - 10, net > 0 ? oy - 10 : oy, 10, 10);
    }
    if (Math.abs(net * scale) > 20) {
      c.strokeStyle = palette.violet;
      c.lineWidth = 1.5;
      c.setLineDash([4, 3]);
      c.beginPath();
      c.moveTo(tx + 12, oy);
      c.lineTo(tx + 20, oy);
      c.lineTo(tx + 20, ey);
      c.lineTo(tx + 12, ey);
      c.stroke();
      c.setLineDash([]);
      label(`${isImpedance ? 'X_L − X_C' : 'V_L − V_C'} = ${show(net)}`, tx + 28, (oy + ey) / 2 + 4, palette.violet);
    }
    arrow(c, ox, oy, tx, ey, RESULTANT, 4, 14);
    if (Math.abs(phi) > 0.03) {
      c.strokeStyle = palette.yellow;
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(ox, oy, 34, 0, -phi, phi > 0);
      c.stroke();
      drawRichText(c, 'φ', ox + 44 * Math.cos(phi / 2), oy - 44 * Math.sin(phi / 2) + 4, palette.yellow, 13, 'center');
    }
    label(`${names.total} = ${show(resultant)}`, ox + a * scale * 0.45 - 16, oy - net * scale * 0.45 + (net >= 0 ? -12 : 22), RESULTANT, 'right');
  };

  return (
    <div>
      <SimulationCanvas label="Nose-to-tail addition of the resistor, inductor and capacitor voltages or impedances, drawn step by step" height={{ wide: 380, narrow: 400 }} onDraw={draw} />
      <ControlBar>
        <SegmentedControl label="Step" value={String(step)} options={STEP_OPTIONS} onChange={(value) => setStep(STEPS.find((candidate) => String(candidate) === value) ?? 1)} />
        <SelectControl label="Diagram" value={mode} options={DIAGRAMS} onChange={(value) => setMode(value === 'Z' ? 'Z' : 'V')} />
        <SelectControl label="Order (nose to tail)" value={order} options={ORDERS} onChange={(value) => setOrder(value === 'C' ? 'C' : 'L')} />
        <Readout>
          <Lines lines={[stepText(step, mode, order, sum)]} />
        </Readout>
      </ControlBar>
    </div>
  );
};
