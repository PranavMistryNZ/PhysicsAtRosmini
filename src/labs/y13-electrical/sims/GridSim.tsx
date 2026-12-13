import { useState } from 'react';
import { ControlBar, Readout, SelectControl, SliderControl } from '../../../simulation/controls';
import { clear, plotFrame } from '../../../simulation/drawing';
import { eng } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { TRANSMISSION_VOLTS, lineCurrent, lineLoss, lossPercent, percentLabel } from './gridMaths';
import { Lines } from '../../../components/content/Lines';

const BAR_COLOR = '#4a5578';
const OPTIONS = TRANSMISSION_VOLTS.map((volts) => ({ value: String(volts), label: `${volts / 1e3} kV` }));

export const GridSim = () => {
  const [megawatts, setMegawatts] = useState(150);
  const [ohms, setOhms] = useState(4);
  const [volts, setVolts] = useState(220e3);
  const watts = megawatts * 1e6;
  const amps = lineCurrent(watts, volts);
  const loss = lineLoss(watts, volts, ohms);

  const draw = ({ context: c, width: W, height: H }: CanvasFrame) => {
    clear(c, W, H);
    const x = 60;
    const w = W - x - 16;
    const y = 26;
    const h = H - 70;
    const barWidth = w / TRANSMISSION_VOLTS.length;
    plotFrame(c, { x, y, width: w, height: h }, { xMin: 0, xMax: 1, yMin: 0, yMax: 100 }, { y: '% of power lost in the line', formatY: (value) => `${value}%` });
    TRANSMISSION_VOLTS.forEach((v, index) => {
      const percent = lossPercent(watts, v, ohms);
      const barHeight = (Math.min(100, percent) / 100) * h;
      const isSelected = v === volts;
      c.fillStyle = isSelected ? palette.violet : BAR_COLOR;
      c.fillRect(x + barWidth * index + barWidth * 0.18, y + h - barHeight, barWidth * 0.64, barHeight);
      drawRichText(c, percentLabel(percent), x + barWidth * (index + 0.5), y + h - barHeight - 6, isSelected ? palette.violet : palette.ink, 11, 'center');
      drawRichText(c, `${v / 1e3} kV`, x + barWidth * (index + 0.5), y + h + 16, isSelected ? palette.violet : palette.muted, 12, 'center');
    });
  };

  return (
    <div>
      <SimulationCanvas label="Bar chart of the percentage of power lost in the line at different transmission voltages" height={{ wide: 300, narrow: 320 }} onDraw={draw} />
      <ControlBar>
        <SliderControl label="Power sent, P" value={megawatts} text={`${megawatts} MW`} min={10} max={500} step={10} onChange={setMegawatts} />
        <SliderControl label="Line resistance, R" value={ohms} text={`${ohms.toFixed(1)} Ω`} min={0.5} max={20} step={0.5} onChange={setOhms} />
        <SelectControl label="Transmission voltage" value={String(volts)} options={OPTIONS} onChange={(value) => setVolts(Number(value))} />
        <Readout>
          <Lines
            lines={[
              `At ${volts / 1e3} kV: $\\mathrm{I} = P/V$ = **${eng(amps, 'A', 3)}**`,
              `Loss = $\\mathrm{I}^{2}R$ = **${eng(loss, 'W', 3)}** (${((100 * loss) / watts).toPrecision(3)}% of the power sent)`,
              loss < watts ? `Delivered: ${eng(watts - loss, 'W', 3)}` : 'The line cannot deliver this power at this voltage.',
              'Each step up in voltage by a factor $k$ cuts the loss by $k^{2}$.',
            ]}
          />
        </Readout>
      </ControlBar>
    </div>
  );
};
