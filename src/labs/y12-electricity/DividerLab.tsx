import Typography from '@mui/material/Typography';
import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../components/content/MathText';
import { ControlBar, Readout, SelectControl, SliderControl } from '../../simulation/controls';
import { arrow, clear, line } from '../../simulation/drawing';
import { fmt } from '../../simulation/format';
import { drawGrip } from '../../simulation/grip';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { texNumber } from '../../simulation/texNumber';
import { DIVIDER_STEP_OHMS, LOAD_OPTIONS, MAX_DIVIDER_OHMS, MAX_SUPPLY_VOLTS, MIN_DIVIDER_OHMS, MIN_SUPPLY_VOLTS, dividerReadings, splitTotal } from './voltageDivider';

const MIN_BAR_FRACTION = 0.05;
const MAX_BAR_FRACTION = 0.95;
const GRAB_HALF_WIDTH_PX = 46;
const GRAB_HALF_HEIGHT_PX = 20;

type Bar = { readonly x: number; readonly handleY: number; readonly top: number; readonly bottom: number };

export const DividerLab = () => {
  const [loadText, setLoadText] = useState('0');
  const [supplyVolts, setSupplyVolts] = useState(12);
  const [r1, setR1] = useState(600);
  const [r2, setR2] = useState(300);
  const bar = useRef<Bar>({ x: 0, handleY: 0, top: 0, bottom: 1 });
  const isDragging = useRef(false);

  const load = Number(loadText);
  const { bottom: loadedOhms, current, outputVolts, topVolts, totalOhms, unloadedVolts } = dividerReadings(supplyVolts, r1, r2, load);

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const isNarrow = width < NARROW_WIDTH_PX;
    const x0 = isNarrow ? 52 : width * 0.1;
    const x1 = isNarrow ? width * 0.42 : width * 0.34;
    const yTop = 50;
    const yBottom = height - 60;
    const yMiddle = (yTop + yBottom) / 2;

    context.strokeStyle = palette.muted;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(x0, yMiddle - 14);
    context.lineTo(x0, yTop);
    context.lineTo(x1, yTop);
    context.lineTo(x1, yBottom);
    context.lineTo(x0, yBottom);
    context.lineTo(x0, yMiddle + 14);
    context.stroke();
    line(context, x0 - 14, yMiddle - 6, x0 + 14, yMiddle - 6, palette.ink, 3);
    line(context, x0 - 7, yMiddle + 6, x0 + 7, yMiddle + 6, palette.ink, 5);
    drawRichText(context, `${supplyVolts} V`, x0 - 18, yMiddle + 4, palette.muted, 11, 'right');

    const resistor = (y: number, name: string, ohms: number, volts: number, color: string) => {
      context.fillStyle = palette.background;
      context.strokeStyle = palette.ink;
      context.lineWidth = 2;
      context.fillRect(x1 - 10, y - 26, 20, 52);
      context.strokeRect(x1 - 10, y - 26, 20, 52);
      drawRichText(context, `${name} = ${ohms} Ω`, x1 - 16, y - 2, palette.muted, 10, 'right');
      drawRichText(context, `${fmt(volts, 3)} V`, x1 - 16, y + 12, color, 11, 'right');
    };
    resistor(yTop + (yMiddle - yTop) / 2, 'R₁', r1, topVolts, palette.violet);
    resistor(yMiddle + (yBottom - yMiddle) / 2, 'R₂', r2, outputVolts, palette.orange);

    const outputX = x1 + (isNarrow ? 40 : 70);
    const outputMiddle = (yMiddle + yBottom) / 2;
    line(context, x1, yMiddle, outputX, yMiddle, palette.orange, 2);
    line(context, x1, yBottom, outputX, yBottom, palette.orange, 2);
    context.fillStyle = palette.orange;
    for (const y of [yMiddle, yBottom]) {
      context.beginPath();
      context.arc(outputX, y, 4, 0, Math.PI * 2);
      context.fill();
    }
    drawRichText(context, 'V out', outputX + 8, outputMiddle - 4, palette.orange, 11);
    drawRichText(context, `${fmt(outputVolts, 3)} V`, outputX + 8, outputMiddle + 12, palette.orange, 13);

    if (load) {
      const loadX = outputX - 22;
      context.fillStyle = palette.background;
      context.strokeStyle = palette.cyan;
      context.lineWidth = 2;
      context.fillRect(loadX - 8, outputMiddle - 20, 16, 40);
      context.strokeRect(loadX - 8, outputMiddle - 20, 16, 40);
      context.beginPath();
      context.moveTo(loadX, yMiddle);
      context.lineTo(loadX, outputMiddle - 20);
      context.moveTo(loadX, outputMiddle + 20);
      context.lineTo(loadX, yBottom);
      context.stroke();
      drawRichText(context, 'load', loadX, yBottom + 14, palette.cyan, 9, 'center');
    }

    const middleX = (x0 + x1) / 2;
    arrow(context, middleX - 16, yTop - 10, middleX + 16, yTop - 10, palette.cyan, 2.5, 8);
    drawRichText(context, `I = ${fmt(current * 1000, 3)} mA`, middleX, yTop - 18, palette.cyan, 10, 'center');

    // Voltage ladder: a bar that shares the supply voltage between the two resistors.
    const barX = isNarrow ? width * 0.82 : width * 0.66;
    const barWidth = isNarrow ? 44 : 70;
    const handleY = yBottom - (outputVolts / supplyVolts) * (yBottom - yTop);
    context.fillStyle = palette.violet;
    context.globalAlpha = 0.75;
    context.fillRect(barX - barWidth / 2, yTop, barWidth, handleY - yTop);
    context.fillStyle = palette.orange;
    context.fillRect(barX - barWidth / 2, handleY, barWidth, yBottom - handleY);
    context.globalAlpha = 1;
    context.strokeStyle = palette.muted;
    context.lineWidth = 1.5;
    context.strokeRect(barX - barWidth / 2, yTop, barWidth, yBottom - yTop);
    const labelX = barX + barWidth / 2 + 8;
    drawRichText(context, `${supplyVolts} V`, labelX, yTop + 4, palette.muted, 10);
    drawRichText(context, '0 V', labelX, yBottom + 4, palette.muted, 10);
    if (!isNarrow) {
      drawRichText(context, `across R₁: ${fmt(topVolts, 3)} V`, labelX, (yTop + handleY) / 2 + 4, palette.violet, 11);
      drawRichText(context, `across R₂: ${fmt(outputVolts, 3)} V`, labelX, (handleY + yBottom) / 2 + 4, palette.orange, 11);
    }
    drawRichText(context, 'SHARE OF SUPPLY', Math.min(width - 50, Math.max(50, barX)), yTop - 14, palette.muted, 9, 'center');
    drawGrip(context, barX, handleY);
    bar.current = { x: barX, handleY, top: yTop, bottom: yBottom };
    drawRichText(context, 'drag ● to change how the resistance is shared', 12, height - 14, palette.muted, 9);
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const { x, handleY } = bar.current;
    const { offsetX, offsetY } = event.nativeEvent;
    if (Math.abs(offsetX - x) >= GRAB_HALF_WIDTH_PX || Math.abs(offsetY - handleY) >= GRAB_HALF_HEIGHT_PX) return;

    isDragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!isDragging.current) return;

    const { top, bottom } = bar.current;
    const fraction = Math.min(MAX_BAR_FRACTION, Math.max(MIN_BAR_FRACTION, (bottom - event.nativeEvent.offsetY) / (bottom - top)));
    const split = splitTotal(r1 + r2, fraction);
    setR1(split.r1);
    setR2(split.r2);
  };

  const note = load
    ? `The load (${load} Ω) is in parallel with R₂, so that pair has a smaller resistance: $R_{p} = ${texNumber(Number(fmt(loadedOhms, 3)))}\\,\\Omega$. It now takes a smaller share of the supply: $V_{\\text{out}} = ${texNumber(Number(fmt(outputVolts, 3)))}\\,\\mathrm{V}$, lower than the ${fmt(unloadedVolts, 3)} V with no load.`
    : `Series resistors share the supply voltage in proportion to their resistance: $V_{\\text{out}} = \\frac{R_{2}}{R_{1}+R_{2}}\\times V_{s} = \\frac{${r2}}{${r1 + r2}}\\times ${supplyVolts} = ${texNumber(Number(fmt(outputVolts, 3)))}\\,\\mathrm{V}$. The same current, $\\mathrm{I} = \\frac{V_{s}}{R_{1}+R_{2}} = ${texNumber(Number(fmt(current * 1000, 3)))}\\,\\mathrm{mA}$, flows through both.`;

  return (
    <div>
      <SimulationCanvas
        label="Two resistors in series across a supply, with a bar showing how the supply voltage is shared"
        height={{ wide: 420, narrow: 460 }}
        onDraw={draw}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => (isDragging.current = false)}
        onPointerCancel={() => (isDragging.current = false)}
      />
      <ControlBar>
        <SelectControl label="Load" value={loadText} options={LOAD_OPTIONS} onChange={setLoadText} />
        <SliderControl label="Supply voltage" value={supplyVolts} text={`${supplyVolts} V`} min={MIN_SUPPLY_VOLTS} max={MAX_SUPPLY_VOLTS} step={1} onChange={setSupplyVolts} />
        <SliderControl label="R₁ (top)" value={r1} text={`${r1} Ω`} min={MIN_DIVIDER_OHMS} max={MAX_DIVIDER_OHMS} step={DIVIDER_STEP_OHMS} onChange={setR1} />
        <SliderControl label="R₂ (bottom)" value={r2} text={`${r2} Ω`} min={MIN_DIVIDER_OHMS} max={MAX_DIVIDER_OHMS} step={DIVIDER_STEP_OHMS} onChange={setR2} />
        <Readout>
          Output voltage (across R₂) <strong>{fmt(outputVolts, 3)} V</strong> · Voltage across R₁ <strong>{fmt(topVolts, 3)} V</strong> · Current from the supply <strong>{fmt(current * 1000, 3)} mA</strong> · Total
          resistance <strong>{fmt(totalOhms, 3)} Ω</strong>
        </Readout>
      </ControlBar>
      <Typography component="p" sx={{ mt: 1 }}>
        <MathText>{note}</MathText>
      </Typography>
    </div>
  );
};
