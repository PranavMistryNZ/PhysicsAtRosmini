import Button from '@mui/material/Button';
import { useRef, useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line, path, plotFrame } from '../../../simulation/drawing';
import { eng, nice } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimLegend } from '../../../simulation/SimLegend';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { rmsValues, rmsWorking } from './acMaths';
import { GREEN, dot } from '../../../simulation/circuitDrawing';
import { Lines } from '../../../components/content/Lines';

const LEGEND = [
  { color: palette.red, label: 'AC voltage' },
  { color: palette.yellow, label: 'Power, P = V²/R' },
  { color: GREEN, label: 'Average power / DC equivalent' },
];
const CYCLES_PER_SECOND = 0.35;
const SAMPLE_STEP = 0.005;

type Point = readonly [number, number];

export const RmsSim = () => {
  const [volts, setVolts] = useState(230);
  const [ohms, setOhms] = useState(50);
  const [isPlaying, setIsPlaying] = useState(true);
  const phase = useRef(0);
  const { peakVolts, averagePower, peakPower, rmsAmps, peakAmps } = rmsValues(volts, ohms);

  const advance = (dt: number) => {
    if (isPlaying) phase.current = (phase.current + dt * CYCLES_PER_SECOND) % 2;
  };

  const draw = ({ context: c, width: W, height: H }: CanvasFrame) => {
    clear(c, W, H);
    const isNarrow = W < NARROW_WIDTH_PX + 40;
    const lampWidth = isNarrow ? W : 160;
    const lampHeight = isNarrow ? 130 : H;
    const gx = isNarrow ? 58 : lampWidth + 58;
    const gw = W - gx - 16;
    const gy = isNarrow ? lampHeight + 10 : 22;
    const gh = (H - gy - 44) / 2;
    const voltRange = nice(peakVolts * 1.08);
    const top = plotFrame(c, { x: gx, y: gy, width: gw, height: gh }, { xMin: 0, xMax: 2, yMin: -voltRange, yMax: voltRange }, { y: 'voltage', formatY: (value) => eng(value, 'V', 2) });
    const wave: Point[] = [];
    for (let u = 0; u <= 2.0001; u += SAMPLE_STEP) wave.push([u, peakVolts * Math.sin(2 * Math.PI * u)]);
    path(c, wave, top.toX, top.toY, palette.red, 2.5);
    for (const v of [volts, -volts]) line(c, gx, top.toY(v), gx + gw, top.toY(v), GREEN, 1.4, [6, 4]);
    drawRichText(c, '±V_rms', gx + gw - 4, top.toY(volts) - 5, GREEN, 10, 'right');
    for (const v of [peakVolts, -peakVolts]) line(c, gx, top.toY(v), gx + gw, top.toY(v), 'rgba(255,138,122,.45)', 1, [2, 4]);
    drawRichText(c, '±V_max', gx + gw - 4, top.toY(peakVolts) - 5, palette.red, 10, 'right');

    const powerRange = nice(peakPower * 1.08);
    const bottom = plotFrame(c, { x: gx, y: gy + gh + 22, width: gw, height: gh }, { xMin: 0, xMax: 2, yMin: 0, yMax: powerRange }, { y: 'power P = V²/R', x: '2 cycles', formatY: (value) => eng(value, 'W', 2) });
    const power: Point[] = wave.map(([u, v]) => [u, (v * v) / ohms]);
    c.fillStyle = 'rgba(255,215,106,.12)';
    c.beginPath();
    c.moveTo(bottom.toX(0), bottom.toY(0));
    power.forEach(([u, p]) => c.lineTo(bottom.toX(u), bottom.toY(p)));
    c.lineTo(bottom.toX(2), bottom.toY(0));
    c.fill();
    path(c, power, bottom.toX, bottom.toY, palette.yellow, 2.4);
    line(c, gx, bottom.toY(averagePower), gx + gw, bottom.toY(averagePower), GREEN, 2, [6, 4]);
    drawRichText(c, 'average = ½P_max', gx + gw - 4, bottom.toY(averagePower) - 5, GREEN, 10, 'right');

    const u = phase.current;
    const now = peakVolts * Math.sin(2 * Math.PI * u);
    const nowPower = (now * now) / ohms;
    line(c, top.toX(u), gy, top.toX(u), gy + 2 * gh + 22, 'rgba(255,255,255,.3)', 1);
    dot(c, top.toX(u), top.toY(now), 5, palette.red);
    dot(c, bottom.toX(u), bottom.toY(nowPower), 5, palette.yellow);

    const lamp = (x: number, y: number, brightness: number, label: string) => {
      const radius = 26;
      const glow = c.createRadialGradient(x, y, 3, x, y, radius * 2.4);
      glow.addColorStop(0, `rgba(255,225,140,${0.15 + 0.85 * brightness})`);
      glow.addColorStop(1, 'rgba(255,200,100,0)');
      c.fillStyle = glow;
      c.beginPath();
      c.arc(x, y, radius * 2.4, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#c9ced9';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(x, y, radius, 0, Math.PI * 2);
      c.stroke();
      drawRichText(c, label, x, y + radius + 18, palette.muted, 11, 'center');
    };
    if (isNarrow) {
      lamp(W * 0.3, 52, nowPower / peakPower, 'AC lamp');
      lamp(W * 0.7, 52, 0.5, 'DC at V_rms');
    } else {
      lamp(lampWidth / 2, H * 0.28, nowPower / peakPower, 'AC lamp');
      lamp(lampWidth / 2, H * 0.68, 0.5, 'DC lamp at V_rms');
    }
  };

  return (
    <div>
      <SimulationCanvas label="Sine wave voltage with rms lines, a power against time graph with its average, and two lamps comparing AC and DC brightness" height={{ wide: 380, narrow: 560 }} onDraw={draw} onAdvance={advance} />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SliderControl label="rms voltage, V_rms" value={volts} text={`${volts} V`} min={5} max={240} step={5} onChange={setVolts} />
        <SliderControl label="Resistance" value={ohms} text={`${ohms} Ω`} min={10} max={500} step={10} onChange={setOhms} />
        <Button variant="outlined" onClick={() => setIsPlaying((playing) => !playing)}>
          {isPlaying ? 'Pause' : 'Play'}
        </Button>
        <Readout>
          <Lines
            lines={[
              `$V_{\\text{rms}}$ = ${volts} V → $V_{\\text{max}} = \\sqrt{2}$ × ${volts} = **${peakVolts.toFixed(0)} V**`,
              `Not √(2 × ${volts}) = ${Math.sqrt(2 * volts).toFixed(1)} V ✗`,
              `$\\mathrm{I}_{\\text{rms}} = V_{\\text{rms}}/R$ = ${eng(rmsAmps, 'A', 3)} · $\\mathrm{I}_{\\text{max}}$ = ${eng(peakAmps, 'A', 3)}`,
              `Average power = $V_{\\text{rms}}^{2}/R$ = **${eng(averagePower, 'W', 3)}** · peak power = ${eng(peakPower, 'W', 3)}`,
            ]}
          />
        </Readout>
        <WorkingSteps steps={rmsWorking(volts, ohms)} />
      </ControlBar>
    </div>
  );
};
