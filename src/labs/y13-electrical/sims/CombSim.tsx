import { useState } from 'react';
import { ControlBar, Readout, SelectControl, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { eng, nice } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { GREEN, ROSE, WIRE } from '../../../simulation/circuitDrawing';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { combineCapacitors, combineWorking, type Arrangement } from './combineMaths';
import { Lines } from '../../../components/content/Lines';

const CYAN = '#78d9f7';
const COLORS = [ROSE, CYAN, GREEN];
const SUBSCRIPTS = ['₁', '₂', '₃'];
const MODES = [
  { value: 'ser', label: 'C₁ and C₂ in series' },
  { value: 'par', label: 'C₁ and C₂ in parallel' },
  { value: 'mix', label: 'C₁ in series with (C₂ ∥ C₃)' },
];

const horizontal = (c: CanvasRenderingContext2D, x: number, y: number, label: string, color: string) => {
  line(c, x - 5, y - 16, x - 5, y + 16, color, 3);
  line(c, x + 5, y - 16, x + 5, y + 16, color, 3);
  drawRichText(c, label, x, y - 22, color, 12, 'center');
};

const vertical = (c: CanvasRenderingContext2D, x: number, y: number, label: string, color: string) => {
  line(c, x, y - 14, x, y - 5, WIRE, 2);
  line(c, x - 16, y - 5, x + 16, y - 5, color, 3);
  line(c, x - 16, y + 5, x + 16, y + 5, color, 3);
  line(c, x, y + 5, x, y + 14, WIRE, 2);
  drawRichText(c, label, x + 22, y, color, 12, 'left', 'middle');
};

export const CombSim = () => {
  const [mode, setMode] = useState<Arrangement>('ser');
  const [volts, setVolts] = useState(12);
  const [c1, setC1] = useState(2);
  const [c2, setC2] = useState(6);
  const [c3, setC3] = useState(4);
  const { total, caps } = combineCapacitors(mode, volts, c1, c2, c3);

  const draw = ({ context: c, width: W, height: H }: CanvasFrame) => {
    clear(c, W, H);
    const isNarrow = W < NARROW_WIDTH_PX + 40;
    const dw = isNarrow ? W : W * 0.45;
    const dh = isNarrow ? 240 : H;
    const L = 30;
    const R = dw - 30;
    const T = 50;
    const B = dh - 50;
    const mid = (T + B) / 2;
    line(c, L, B, R, B, WIRE, 2);
    line(c, L, T, L, mid - 14, WIRE, 2);
    line(c, L, mid + 14, L, B, WIRE, 2);
    line(c, L - 14, mid - 8, L + 14, mid - 8, palette.ink, 2.5);
    line(c, L - 7, mid + 6, L + 7, mid + 6, palette.ink, 4);
    drawRichText(c, `${volts} V`, L + 18, mid + 4, palette.ink, 12);

    const branch = (x: number, index: number) => {
      line(c, x, T, x, mid - 14, WIRE, 2);
      vertical(c, x, mid, `C${SUBSCRIPTS[index]}`, COLORS[index] ?? palette.ink);
      line(c, x, mid + 14, x, B, WIRE, 2);
    };
    if (mode === 'ser') {
      const x1 = L + (R - L) * 0.38;
      const x2 = L + (R - L) * 0.7;
      line(c, L, T, x1 - 5, T, WIRE, 2);
      horizontal(c, x1, T, 'C₁', ROSE);
      line(c, x1 + 5, T, x2 - 5, T, WIRE, 2);
      horizontal(c, x2, T, 'C₂', CYAN);
      line(c, x2 + 5, T, R, T, WIRE, 2);
      line(c, R, T, R, B, WIRE, 2);
    } else if (mode === 'par') {
      line(c, L, T, R, T, WIRE, 2);
      branch(L + (R - L) * 0.5, 0);
      branch(R, 1);
    } else {
      const x1 = L + (R - L) * 0.32;
      line(c, L, T, x1 - 5, T, WIRE, 2);
      horizontal(c, x1, T, 'C₁', ROSE);
      line(c, x1 + 5, T, R, T, WIRE, 2);
      branch(L + (R - L) * 0.55, 1);
      branch(R, 2);
    }

    const bx = isNarrow ? 40 : dw + 40;
    const bw = W - bx - 16;
    const by = isNarrow ? dh + 10 : 24;
    const bh = (isNarrow ? H - dh - 30 : H - 40) / 2 - 18;
    const chargeMax = nice(Math.max(...caps.map((cap) => cap.microCoulombs)) * 1.1);
    const voltsMax = nice(volts * 1.05);
    const bars = (y: number, title: string, value: (index: number) => number, max: number, unit: string, scale: number) => {
      drawRichText(c, title, bx, y + 12, palette.ink, 12);
      const slot = (bh - 20) / caps.length;
      caps.forEach((_, index) => {
        const yy = y + 22 + index * slot;
        const width = (bw * 0.78 * value(index)) / max;
        c.fillStyle = COLORS[index] ?? palette.ink;
        c.fillRect(bx + 28, yy, width, slot * 0.62);
        drawRichText(c, `C${SUBSCRIPTS[index]}`, bx, yy + slot * 0.31, COLORS[index] ?? palette.ink, 12, 'left', 'middle');
        drawRichText(c, eng(value(index) * scale, unit, 3), bx + 34 + width, yy + slot * 0.31, palette.ink, 11, 'left', 'middle');
      });
    };
    bars(by, 'Charge on each', (index) => caps[index]?.microCoulombs ?? 0, chargeMax, 'C', 1e-6);
    bars(by + bh + 18, 'Voltage across each', (index) => caps[index]?.volts ?? 0, voltsMax, 'V', 1);
  };

  const summary =
    mode === 'ser'
      ? `Series: **same charge**; voltages add to ${volts} V; the smaller C takes the larger V.`
      : mode === 'par'
        ? 'Parallel: **same voltage**; charges add; $C_{T} = C_{1} + C_{2}$.'
        : 'C₂ and C₃ share a voltage (parallel); together they carry the same charge as C₁ (series).';

  return (
    <div>
      <SimulationCanvas label="Capacitors joined in series, in parallel or in a mixed arrangement, with bars for the charge and voltage on each" height={{ wide: 340, narrow: 560 }} onDraw={draw} />
      <ControlBar>
        <SelectControl label="Arrangement" value={mode} options={MODES} onChange={(value) => setMode(value === 'par' || value === 'mix' ? value : 'ser')} />
        <SliderControl label="Supply voltage" value={volts} text={`${volts} V`} min={1} max={24} step={1} onChange={setVolts} />
        <SliderControl label="C₁" value={c1} text={`${c1.toFixed(1)} µF`} min={0.5} max={20} step={0.5} onChange={setC1} />
        <SliderControl label="C₂" value={c2} text={`${c2.toFixed(1)} µF`} min={0.5} max={20} step={0.5} onChange={setC2} />
        {mode === 'mix' && <SliderControl label="C₃" value={c3} text={`${c3.toFixed(1)} µF`} min={0.5} max={20} step={0.5} onChange={setC3} />}
        <Readout>
          <Lines
            lines={[
              `Total capacitance **${eng(total * 1e-6, 'F', 3)}** · total charge from supply ${eng(total * volts * 1e-6, 'C', 3)}`,
              ...caps.map((cap, index) => `C${SUBSCRIPTS[index]} (${cap.microFarads} µF): $Q$ = ${eng(cap.microCoulombs * 1e-6, 'C', 3)}, $V$ = ${cap.volts.toFixed(2)} V`),
              summary,
            ]}
          />
        </Readout>
        <WorkingSteps steps={combineWorking(mode, volts, c1, c2, c3)} />
      </ControlBar>
    </div>
  );
};
