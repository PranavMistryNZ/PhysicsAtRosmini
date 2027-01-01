import Button from '@mui/material/Button';
import { useRef, useState } from 'react';
import { ControlBar, Readout, SelectControl, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line, path, plotFrame } from '../../../simulation/drawing';
import { eng, nice } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimLegend } from '../../../simulation/SimLegend';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { SUPPLY_VOLTS, currentPhase, opposition, type Component } from './acMaths';
import { GREEN, ROSE, dot } from '../../../simulation/circuitDrawing';
import { Lines } from '../../../components/content/Lines';
import { logFrame } from './logFrame';

const COMPONENTS = [
  { value: 'R', label: 'Resistor, 100 Ω' },
  { value: 'C', label: 'Capacitor, 10 µF' },
  { value: 'L', label: 'Inductor, 0.20 H' },
];
const TITLES: Record<Component, string> = { R: 'Resistor (100 Ω) connected', C: 'Capacitor (10 µF) connected', L: 'Inductor (0.20 H) connected' };
const TITLE_COLORS: Record<Component, string> = { R: GREEN, C: ROSE, L: palette.blue };
const LEGEND = [
  { color: palette.red, label: 'Voltage' },
  { color: palette.cyan, label: 'Current, I (own axis)' },
];
const TURNS_PER_SECOND = 0.3;
const TWO_PI = 2 * Math.PI;
const WAVE_SAMPLES = 200;
const VISIBLE_CYCLES = 1.5;

type Row = { y: number; color: string; label: string; phase: number; max: number; peak: number; unit: string; other: string; otherPhase: number; name: string };

export const PhSim = () => {
  const [component, setComponent] = useState<Component>('C');
  const [exponent, setExponent] = useState(1.699);
  const [isPlaying, setIsPlaying] = useState(true);
  const angle = useRef(0);
  const hertz = 10 ** exponent;
  const ohms = opposition(component, hertz);
  const amps = SUPPLY_VOLTS / ohms;
  const phi = currentPhase(component);

  const advance = (dt: number) => {
    if (isPlaying) angle.current += dt * TWO_PI * TURNS_PER_SECOND;
  };

  const draw = ({ context: c, width: W, height: H }: CanvasFrame) => {
    clear(c, W, H);
    const isNarrow = W < NARROW_WIDTH_PX + 40;
    const top = H * (isNarrow ? 0.6 : 0.62);
    const th = angle.current;
    const voltPeak = Math.SQRT2 * SUPPLY_VOLTS;
    const ampPeak = Math.SQRT2 * amps;
    const ampMax = nice(ampPeak * 1.12);
    const voltMax = nice(voltPeak * 1.12);
    drawRichText(c, `​${TITLES[component]}`, W / 2, 16, TITLE_COLORS[component], 13, 'center');
    const r0 = 34;
    const gap = 26;
    const rowHeight = (top - r0 - gap - 28) / 2;
    const radius = Math.min(rowHeight * 0.42, isNarrow ? W * 0.13 : W * 0.075);
    const centerX = radius + (isNarrow ? 12 : 26);
    const waveX = centerX + radius + (isNarrow ? 44 : 60);
    const waveWidth = W - waveX - 14;
    const rows: Row[] = [
      { y: r0, color: palette.red, label: 'V', phase: 0, max: voltMax, peak: voltPeak, unit: 'V', other: palette.cyan, otherPhase: phi, name: 'voltage V' },
      { y: r0 + rowHeight + gap, color: palette.cyan, label: 'I', phase: phi, max: ampMax, peak: ampPeak, unit: 'A', other: palette.red, otherPhase: 0, name: 'current I' },
    ];
    const wrapped = ((th % TWO_PI) + TWO_PI) % TWO_PI;
    const peaks = (offset: number) => {
      const found: number[] = [];
      for (let n = -3; n <= 3; n++) {
        const u = (wrapped + offset - Math.PI / 2 - TWO_PI * n) / (VISIBLE_CYCLES * TWO_PI);
        if (u > 0.03 && u < 0.92) found.push(u);
      }

      return found;
    };
    const graphs = rows.map((row) => {
      const cy = row.y + rowHeight / 2;
      c.strokeStyle = palette.grid;
      c.lineWidth = 1;
      c.beginPath();
      c.arc(centerX, cy, radius, 0, TWO_PI);
      c.stroke();
      line(c, centerX - radius - 6, cy, centerX + radius + 6, cy, palette.axis, 1);
      line(c, centerX, cy - radius - 6, centerX, cy + radius + 6, palette.axis, 1);
      c.globalAlpha = 0.3;
      arrow(c, centerX, cy, centerX + radius * 0.8 * Math.cos(th + row.otherPhase), cy - radius * 0.8 * Math.sin(th + row.otherPhase), row.other, 2);
      c.globalAlpha = 1;
      arrow(c, centerX, cy, centerX + radius * Math.cos(th + row.phase), cy - radius * Math.sin(th + row.phase), row.color, 3);
      const at = th + row.phase;
      drawRichText(c, row.label, centerX + (radius + 11) * Math.cos(at), cy - (radius + 11) * Math.sin(at), row.color, 13, 'center', 'middle');
      const g = plotFrame(c, { x: waveX, y: row.y, width: waveWidth, height: rowHeight }, { xMin: 0, xMax: 1, yMin: -row.max, yMax: row.max }, { y: row.name, formatY: (value) => eng(value, row.unit, 2) });
      const points: Array<readonly [number, number]> = [];
      for (let k = 0; k <= WAVE_SAMPLES; k++) points.push([k / WAVE_SAMPLES, row.peak * Math.sin(th + row.phase - (k / WAVE_SAMPLES) * VISIBLE_CYCLES * TWO_PI)]);
      path(c, points, g.toX, g.toY, row.color, 2.4);
      line(c, centerX + radius * Math.cos(at), cy - radius * Math.sin(at), waveX, g.toY(row.peak * Math.sin(at)), row.color === palette.red ? 'rgba(255,138,122,.35)' : 'rgba(120,217,247,.35)', 1, [3, 3]);

      return g;
    });
    drawRichText(c, '​phasors', centerX, top - 12, palette.muted, 10, 'center');
    if (!isNarrow) {
      drawRichText(c, '← now', waveX + 4, r0 - 6, palette.muted, 10);
      drawRichText(c, 'earlier →', waveX + waveWidth, r0 - 6, palette.muted, 10, 'right');
    }
    drawRichText(c, component === 'R' ? 'V and I in phase' : component === 'C' ? 'I leads V by 90°' : 'V leads I by 90°', waveX + waveWidth / 2, top - 12, palette.ink, 12, 'center');

    const [voltGraph, ampGraph] = graphs;
    if (voltGraph && ampGraph) {
      const mark = (g: typeof voltGraph, u: number, amplitude: number, color: string, label: string, isBold: boolean) => {
        const x = g.toX(u);
        const y = g.toY(amplitude);
        dot(c, x, y, 4, color);
        drawRichText(c, `​${label}`, x, y - 9, color, isBold ? 12 : 10, 'center');
      };
      const guide = (u: number) => line(c, voltGraph.toX(u), r0, voltGraph.toX(u), r0 + 2 * rowHeight + gap, 'rgba(255,255,255,.18)', 1, [3, 4]);
      const voltPeaks = peaks(0);
      const ampPeaks = peaks(phi);
      if (component === 'R') {
        for (const u of voltPeaks) {
          guide(u);
          mark(voltGraph, u, voltPeak, palette.red, 'in phase', true);
          mark(ampGraph, u, ampPeak, palette.cyan, 'in phase', true);
        }
      } else if (component === 'C') {
        for (const u of ampPeaks) {
          guide(u);
          mark(ampGraph, u, ampPeak, palette.cyan, 'I leads', true);
        }
        for (const u of voltPeaks) mark(voltGraph, u, voltPeak, palette.red, 'V peak', false);
      } else {
        for (const u of voltPeaks) {
          guide(u);
          mark(voltGraph, u, voltPeak, palette.red, 'V leads', true);
        }
        for (const u of ampPeaks) mark(ampGraph, u, ampPeak, palette.cyan, 'I peak', false);
      }
    }

    const gx = 60;
    const gy = top + 12;
    const gw = W - gx - 16;
    const gh = H - top - 44;
    const g = logFrame(c, { x: gx, y: gy, width: gw, height: gh }, { xMin: 10, xMax: 1e4, yMin: 1, yMax: 1e5 }, { y: 'opposition to current (Ω)', x: 'frequency', isYLog: true });
    const curves: ReadonlyArray<readonly [Component, string]> = [['R', GREEN], ['C', ROSE], ['L', palette.blue]];
    for (const [name, color] of curves) {
      c.strokeStyle = color;
      c.globalAlpha = name === component ? 1 : 0.3;
      c.lineWidth = name === component ? 3 : 1.8;
      c.beginPath();
      for (let e = 1; e <= 4.0001; e += 0.02) {
        const f = 10 ** e;
        if (e === 1) c.moveTo(g.toX(f), g.toY(opposition(name, f)));
        else c.lineTo(g.toX(f), g.toY(opposition(name, f)));
      }
      c.stroke();
      c.globalAlpha = 1;
    }
    drawRichText(c, 'R', g.toX(9000), g.toY(opposition('R', 1)) - 6, GREEN, 11, 'right');
    drawRichText(c, 'X_C', g.toX(15), g.toY(opposition('C', 15)) + 14, ROSE, 11);
    drawRichText(c, 'X_L', g.toX(9000), g.toY(opposition('L', 9000)) + 14, palette.blue, 11, 'right');
    dot(c, g.toX(hertz), g.toY(ohms), 6, palette.yellow);
    line(c, g.toX(hertz), gy, g.toX(hertz), gy + gh, 'rgba(255,215,106,.4)', 1, [4, 4]);
  };

  const symbol = component === 'R' ? '$R$' : component === 'C' ? '$X_{C}$' : '$X_{L}$';
  const phaseText = component === 'R' ? 'in phase' : component === 'C' ? '$\\mathrm{I}$ leads $V$ by 90°' : '$V$ leads $\\mathrm{I}$ by 90°';
  const note =
    component === 'R'
      ? 'Resistance does not depend on frequency, so the current stays the same.'
      : component === 'C'
        ? 'Higher $f$ → the capacitor charges and discharges more often → more current flows → smaller $X_{C}$.'
        : 'Higher $f$ → the current has to change faster → bigger back emf → less current → larger $X_{L}$.';

  return (
    <div>
      <SimulationCanvas label="Rotating voltage and current phasors, matching waveforms, and a graph of reactance against frequency" height={{ wide: 420, narrow: 660 }} onDraw={draw} onAdvance={advance} />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SelectControl label="Component" value={component} options={COMPONENTS} onChange={(value) => setComponent(value as Component)} />
        <SliderControl label="Frequency" value={exponent} text={eng(hertz, 'Hz', 3)} min={1} max={4} step={0.001} onChange={setExponent} />
        <Button variant="outlined" onClick={() => setIsPlaying((playing) => !playing)}>
          {isPlaying ? 'Pause' : 'Play'}
        </Button>
        <Readout>
          <Lines
            lines={[
              `**Frequency** $f$ = ${eng(hertz, 'Hz', 3)} ($\\omega = 2\\pi f$ = ${eng(2 * Math.PI * hertz, 'rad s⁻¹', 3)})`,
              `**${component === 'R' ? 'Resistance' : component === 'C' ? 'Capacitive reactance' : 'Inductive reactance'}** ${symbol} = ${eng(ohms, 'Ω', 3)} (${component === 'R' ? 'the same at every frequency' : component === 'C' ? '$X_{C} = 1/(2\\pi fC)$' : '$X_{L} = 2\\pi fL$'})`,
              `**Current** $\\mathrm{I}_{\\text{rms}}$ = ${eng(amps, 'A', 3)} ($\\mathrm{I}_{\\text{rms}} = V_{\\text{rms}}/X$ = 10 V / ${eng(ohms, 'Ω', 3)})`,
              `**Phase** ${phaseText} (${component === 'R' ? 'peaks together' : 'a quarter of a cycle'})`,
            ]}
          />
        </Readout>
        <Readout>
          <Lines lines={[note]} />
        </Readout>
      </ControlBar>
    </div>
  );
};
