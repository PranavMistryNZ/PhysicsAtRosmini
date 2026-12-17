import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, coil, line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { TeachingToggle } from '../../../simulation/TeachingToggle';
import { dimensionLine, EXAM_INK, examArrow, LABEL_GAP_PX, LABEL_TEXT_PX, STROKE_PX, TEACHING_TOGGLE_LABEL } from './mechanicsStyle';
import { SpringboardLab } from './SpringboardLab';
import { drawMassHanger, SLOTTED_GRAMS, type HangerSize } from './SpringsLab.hanger';
import { hangingSpring } from './springsMaths';

const MAX_GRAMS = 1000;
const MAX_EXTENSION = 0.2;
const MAX_FORCE = 10;
const EXTENSION_TICK = 0.05;
const FORCE_TICK = 2;
const NATURAL_PIXELS = 60;
/** Room under the stretched spring for the fullest hanger and its label. */
const LOAD_ROOM_PX = 110;
const COIL_TURNS = 14;
const COIL_WIDTH = 13;
const FORCE_PIXELS_PER_NEWTON = 6;

const MODES = [['hanging', 'One spring'], ['springboard', 'Springboard']] as const;

type Mode = (typeof MODES)[number][0];

/** A vertical dimension line from one y to another at x: the shared horizontal one, turned a quarter turn. */
const verticalDimensionLine = (context: CanvasRenderingContext2D, x: number, fromY: number, toY: number, text: string) => {
  context.save();
  context.translate(x, 0);
  context.rotate(-Math.PI / 2);
  dimensionLine(context, -toY, -fromY, 0, text);
  context.restore();
};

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
  const [stiffness, setStiffness] = useState(100);
  const [grams, setGrams] = useState(500);
  const [isTeaching, setIsTeaching] = useState(true);
  const mass = grams / 1000;
  const { force, extension, energy } = hangingSpring(stiffness, mass);

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const isNarrow = width < NARROW_WIDTH_PX;
    const rigWidth = isNarrow ? width : Math.min(width * 0.38, 320);
    const cx = rigWidth / 2 + (isNarrow ? 20 : 10);
    const rigHeight = isNarrow ? height * 0.48 : height;
    const top = 40;
    const scale = (rigHeight - top - NATURAL_PIXELS - LOAD_ROOM_PX) / MAX_EXTENSION;
    const springLength = NATURAL_PIXELS + extension * scale;

    const ink = isTeaching ? palette.ink : EXAM_INK;
    if (isTeaching) {
      context.fillStyle = palette.grid;
      context.fillRect(cx - 70, top - 14, 140, 14);
      for (let i = -70; i < 70; i += 10) line(context, cx + i, top - 14, cx + i + 8, top, palette.axis, 1);
    } else line(context, cx - 70, top, cx + 70, top, EXAM_INK, STROKE_PX);
    if (isTeaching) coil(context, [cx, top], [cx, top + springLength], palette.muted);
    else {
      context.strokeStyle = ink;
      context.lineWidth = STROKE_PX;
      context.beginPath();
      context.moveTo(cx, top);
      context.lineTo(cx, top + 8);
      for (let i = 0; i <= COIL_TURNS * 2; i++) {
        const y = top + 8 + ((springLength - 16) * i) / (COIL_TURNS * 2);
        context.lineTo(cx + (i === 0 || i === COIL_TURNS * 2 ? 0 : i % 2 ? COIL_WIDTH : -COIL_WIDTH), y);
      }
      context.lineTo(cx, top + springLength);
      context.stroke();
    }

    const loadY = top + springLength;
    const examBlockSize = 26 + mass * 24;
    let load: HangerSize = { halfWidth: examBlockSize / 2, height: examBlockSize };
    if (grams > 0 && isTeaching) {
      load = drawMassHanger(context, cx, loadY, grams);
      drawRichText(context, `${grams} g`, cx, loadY + load.height + 14, palette.ink, 11, 'center');
    }
    if (grams > 0 && !isTeaching) {
      context.strokeRect(cx - examBlockSize / 2, loadY, examBlockSize, examBlockSize);
      drawRichText(context, `${grams} g`, cx, loadY + examBlockSize / 2 + 4, EXAM_INK, LABEL_TEXT_PX - 2, 'center');
    }

    const bracketX = cx - 52;
    const naturalY = top + NATURAL_PIXELS;
    if (isTeaching) {
      line(context, cx - 30, naturalY, bracketX - 6, naturalY, palette.pink, 1, [3, 4]);
      drawRichText(context, 'natural length', bracketX - 10, naturalY + 4, palette.muted, 10, 'right');
    }
    if (extension > 0.002 && isTeaching) {
      context.strokeStyle = palette.pink;
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(bracketX, naturalY);
      context.lineTo(bracketX, top + springLength);
      context.moveTo(bracketX - 5, top + springLength);
      context.lineTo(bracketX + 5, top + springLength);
      context.moveTo(bracketX - 5, naturalY);
      context.lineTo(bracketX + 5, naturalY);
      context.stroke();
      drawRichText(context, `x = ${fmt(extension * 100, 2)} cm`, bracketX - 10, top + (NATURAL_PIXELS + springLength) / 2 + 4, palette.pink, 12, 'right');
      const arrowX = cx + load.halfWidth + 14;
      const loadBottom = loadY + load.height;
      arrow(context, arrowX, loadY + 2, arrowX, loadY + 2 - force * FORCE_PIXELS_PER_NEWTON, palette.blue, 2.5, 8);
      drawRichText(context, 'kx', arrowX + 6, loadY - (force * FORCE_PIXELS_PER_NEWTON) / 2, palette.blue, 11);
      arrow(context, arrowX, loadBottom - 2, arrowX, loadBottom - 2 + force * FORCE_PIXELS_PER_NEWTON, palette.orange, 2.5, 8);
      drawRichText(context, 'mg', arrowX + 6, loadBottom + (force * FORCE_PIXELS_PER_NEWTON) / 2 + 4, palette.orange, 11);
    }
    if (extension > 0.002 && !isTeaching) {
      line(context, cx - 30, naturalY, bracketX - 6, naturalY, EXAM_INK, STROKE_PX);
      verticalDimensionLine(context, bracketX, naturalY, top + springLength, `${fmt(extension * 100, 2)} cm`);
      const arrowX = cx + load.halfWidth + 14;
      const loadMiddle = loadY + load.height / 2;
      const arrowLength = force * FORCE_PIXELS_PER_NEWTON;
      examArrow(context, arrowX, loadMiddle, arrowX, loadMiddle - arrowLength);
      drawRichText(context, 'F_s', arrowX + LABEL_GAP_PX, loadMiddle - arrowLength / 2, EXAM_INK, LABEL_TEXT_PX);
      examArrow(context, arrowX, loadMiddle, arrowX, loadMiddle + arrowLength);
      drawRichText(context, 'F_g', arrowX + LABEL_GAP_PX, loadMiddle + arrowLength / 2, EXAM_INK, LABEL_TEXT_PX);
    }

    const left = isNarrow ? 56 : rigWidth + 70;
    const right = width - 30;
    const graphTop = isNarrow ? rigHeight + 20 : 40;
    const bottom = height - 46;
    const toX = (metres: number) => left + (metres / MAX_EXTENSION) * (right - left);
    const toY = (newtons: number) => bottom - (newtons / MAX_FORCE) * (bottom - graphTop);
    if (isTeaching) {
      for (let v = 0; v <= MAX_EXTENSION + 0.0001; v += EXTENSION_TICK) {
        line(context, toX(v), graphTop, toX(v), bottom, palette.grid, 1);
        drawRichText(context, v.toFixed(2), toX(v), bottom + 15, palette.muted, 10, 'center');
      }
      for (let f = 0; f <= MAX_FORCE; f += FORCE_TICK) {
        line(context, left, toY(f), right, toY(f), palette.grid, 1);
        drawRichText(context, String(f), left - 8, toY(f) + 4, palette.muted, 10, 'right');
      }
    }
    context.strokeStyle = isTeaching ? palette.axis : EXAM_INK;
    context.lineWidth = isTeaching ? 1.5 : STROKE_PX;
    context.beginPath();
    context.moveTo(left, graphTop);
    context.lineTo(left, bottom);
    context.lineTo(right, bottom);
    context.stroke();
    drawRichText(context, 'F (N)', left + 6, graphTop + 12, ink, isTeaching ? 11 : LABEL_TEXT_PX);
    drawRichText(context, 'extension x (m)', right, bottom + 32, ink, isTeaching ? 11 : LABEL_TEXT_PX, 'right');

    const lineEnd = Math.min(MAX_EXTENSION, MAX_FORCE / stiffness);
    if (!isTeaching) {
      line(context, toX(0), toY(0), toX(lineEnd), toY(stiffness * lineEnd), EXAM_INK, STROKE_PX);
      return;
    }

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
        <SliderControl label="Hanging mass, m" value={grams} text={`${grams} g`} min={0} max={MAX_GRAMS} step={SLOTTED_GRAMS} onChange={setGrams} />
        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8 }}>
          <Button variant="outlined" disabled={grams >= MAX_GRAMS} onClick={() => setGrams(grams + SLOTTED_GRAMS)}>
            Add 50 g
          </Button>
          <Button variant="outlined" disabled={grams <= 0} onClick={() => setGrams(grams - SLOTTED_GRAMS)}>
            Take off 50 g
          </Button>
        </div>
        <TeachingToggle label={TEACHING_TOGGLE_LABEL} isOn={isTeaching} onChange={setIsTeaching} />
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
