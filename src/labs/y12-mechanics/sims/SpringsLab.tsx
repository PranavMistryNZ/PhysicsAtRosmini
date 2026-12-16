import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { SpringboardLab } from './SpringboardLab';
import { hangingSpring } from './springsMaths';

const MAX_EXTENSION = 0.4;
const MAX_FORCE = 20;
const NATURAL_PIXELS = 60;
const COIL_TURNS = 14;
const COIL_WIDTH = 13;
const FORCE_PIXELS_PER_NEWTON = 4.2;

const MODES = [['hanging', 'One spring'], ['springboard', 'Springboard']] as const;

type Mode = (typeof MODES)[number][0];

export const SpringsLab = () => {
  const [mode, setMode] = useState<Mode>('hanging');

  return (
    <div>
      <SegmentedControl label="Springs mode" value={mode} options={MODES} onChange={setMode} />
      {mode === 'hanging' ? <HangingSpringLab /> : <SpringboardLab />}
    </div>
  );
};

const HangingSpringLab = () => {
  const [stiffness, setStiffness] = useState(200);
  const [mass, setMass] = useState(1);
  const { force, extension, energy } = hangingSpring(stiffness, mass);

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const isNarrow = width < NARROW_WIDTH_PX;
    const rigWidth = isNarrow ? width : Math.min(width * 0.38, 320);
    const cx = rigWidth / 2 + (isNarrow ? 20 : 10);
    const rigHeight = isNarrow ? height * 0.48 : height;
    const top = 40;
    const scale = (rigHeight - top - NATURAL_PIXELS - 70) / MAX_EXTENSION;
    const springLength = NATURAL_PIXELS + extension * scale;

    context.fillStyle = palette.grid;
    context.fillRect(cx - 70, top - 14, 140, 14);
    for (let i = -70; i < 70; i += 10) line(context, cx + i, top - 14, cx + i + 8, top, palette.axis, 1);
    context.strokeStyle = palette.ink;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(cx, top);
    context.lineTo(cx, top + 8);
    for (let i = 0; i <= COIL_TURNS * 2; i++) {
      const y = top + 8 + ((springLength - 16) * i) / (COIL_TURNS * 2);
      context.lineTo(cx + (i === 0 || i === COIL_TURNS * 2 ? 0 : i % 2 ? COIL_WIDTH : -COIL_WIDTH), y);
    }
    context.lineTo(cx, top + springLength);
    context.stroke();

    const blockSize = 26 + mass * 12;
    const blockY = top + springLength;
    if (mass > 0) {
      context.fillStyle = palette.red;
      context.beginPath();
      context.roundRect(cx - blockSize / 2, blockY, blockSize, blockSize, 4);
      context.fill();
      drawRichText(context, `${mass.toFixed(1)} kg`, cx, blockY + blockSize / 2 + 4, palette.background, 11, 'center');
    }

    const bracketX = cx - 52;
    line(context, cx - 30, top + NATURAL_PIXELS, bracketX - 6, top + NATURAL_PIXELS, palette.pink, 1, [3, 4]);
    drawRichText(context, 'natural length', bracketX - 10, top + NATURAL_PIXELS + 4, palette.muted, 10, 'right');
    if (extension > 0.002) {
      context.strokeStyle = palette.pink;
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(bracketX, top + NATURAL_PIXELS);
      context.lineTo(bracketX, top + springLength);
      context.moveTo(bracketX - 5, top + springLength);
      context.lineTo(bracketX + 5, top + springLength);
      context.moveTo(bracketX - 5, top + NATURAL_PIXELS);
      context.lineTo(bracketX + 5, top + NATURAL_PIXELS);
      context.stroke();
      drawRichText(context, `x = ${fmt(extension * 100, 2)} cm`, bracketX - 10, top + (NATURAL_PIXELS + springLength) / 2 + 4, palette.pink, 12, 'right');
      const arrowX = cx + blockSize / 2 + 14;
      arrow(context, arrowX, blockY + 2, arrowX, blockY + 2 - force * FORCE_PIXELS_PER_NEWTON, palette.blue, 2.5, 8);
      drawRichText(context, 'kx', arrowX + 6, blockY - (force * FORCE_PIXELS_PER_NEWTON) / 2, palette.blue, 11);
      arrow(context, arrowX, blockY + blockSize - 2, arrowX, blockY + blockSize - 2 + force * FORCE_PIXELS_PER_NEWTON, palette.orange, 2.5, 8);
      drawRichText(context, 'mg', arrowX + 6, blockY + blockSize + (force * FORCE_PIXELS_PER_NEWTON) / 2 + 4, palette.orange, 11);
    }

    const left = isNarrow ? 56 : rigWidth + 70;
    const right = width - 30;
    const graphTop = isNarrow ? rigHeight + 20 : 40;
    const bottom = height - 46;
    const toX = (metres: number) => left + (metres / MAX_EXTENSION) * (right - left);
    const toY = (newtons: number) => bottom - (newtons / MAX_FORCE) * (bottom - graphTop);
    for (let v = 0; v <= MAX_EXTENSION + 0.0001; v += 0.1) {
      line(context, toX(v), graphTop, toX(v), bottom, palette.grid, 1);
      drawRichText(context, v.toFixed(1), toX(v), bottom + 15, palette.muted, 10, 'center');
    }
    for (let f = 0; f <= MAX_FORCE; f += 5) {
      line(context, left, toY(f), right, toY(f), palette.grid, 1);
      drawRichText(context, String(f), left - 8, toY(f) + 4, palette.muted, 10, 'right');
    }
    context.strokeStyle = palette.axis;
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(left, graphTop);
    context.lineTo(left, bottom);
    context.lineTo(right, bottom);
    context.stroke();
    drawRichText(context, 'F (N)', left + 6, graphTop + 12, palette.ink, 11);
    drawRichText(context, 'extension x (m)', right, bottom + 32, palette.ink, 11, 'right');

    const lineEnd = Math.min(MAX_EXTENSION, MAX_FORCE / stiffness);
    if (extension > 0) {
      context.fillStyle = 'rgba(255,170,60,.22)';
      context.beginPath();
      context.moveTo(toX(0), toY(0));
      context.lineTo(toX(extension), toY(force));
      context.lineTo(toX(extension), toY(0));
      context.closePath();
      context.fill();
    }
    line(context, toX(0), toY(0), toX(extension), toY(force), palette.blue, 2.5);
    context.save();
    context.globalAlpha = 0.6;
    line(context, toX(extension), toY(force), toX(lineEnd), toY(stiffness * lineEnd), palette.blue, 2.5, [5, 5]);
    context.restore();
    const labelY = toY(stiffness * lineEnd) - 10 < graphTop + 20 ? graphTop + 30 : toY(stiffness * lineEnd) - 10;
    drawRichText(context, `gradient = k = ${stiffness} N m⁻¹`, toX(lineEnd) - 4, labelY, palette.blue, 11, 'right');
    if (extension > 0) {
      context.fillStyle = palette.ink;
      context.beginPath();
      context.arc(toX(extension), toY(force), 5, 0, Math.PI * 2);
      context.fill();
      drawRichText(context, `area = ½kx² = ${fmt(energy, 2)} J`, toX(extension) + 8, toY(force / 3) + 4, palette.orange, 11, toX(extension) > right - 160 ? 'right' : 'left');
    }
    drawRichText(context, 'SPRING TEST RIG', 12, 20, palette.muted, 10);
  };

  return (
    <div>
      <SimulationCanvas label="A spring stretched by a hanging mass beside its force-extension graph" height={{ wide: 400, narrow: 500 }} onDraw={draw} />
      <ControlBar>
        <SliderControl label="Spring constant, k" value={stiffness} text={`${stiffness} N m⁻¹`} min={50} max={500} step={10} onChange={setStiffness} />
        <SliderControl label="Hanging mass, m" value={mass} text={`${mass.toFixed(1)} kg`} min={0} max={2} step={0.1} onChange={setMass} />
        <Readout>
          Spring force (= mg) <strong>{fmt(force)} N</strong> · Extension, x <strong>{extension > 0 ? `${fmt(extension * 100)} cm (${fmt(extension)} m)` : '0'}</strong> · Energy stored, <MathText>{'$\\tfrac{1}{2}kx^{2}$'}</MathText>{' '}
          <strong>{extension > 0 ? `${fmt(energy)} J` : '0 J'}</strong>
        </Readout>
        <Typography component="div" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          <MathText>{'Double the mass and the extension doubles, but the energy stored goes up four times, because $E_{p}$ depends on $x^{2}$.'}</MathText>
        </Typography>
      </ControlBar>
    </div>
  );
};
