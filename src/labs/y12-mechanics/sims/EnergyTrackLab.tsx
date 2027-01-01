import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useRef, useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { fixed, fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { TeachingToggle } from '../../../simulation/TeachingToggle';
import { advanceCart, energiesOf, frictionText, newCart, phaseHud, predictedSpeed, trackHeightAt, trackNote, trackSlope, TRACK_HALF_WIDTH, TRACK_HEIGHT, type Cart } from './energyTrackMaths';
import { EXAM_INK, examArrow, LABEL_GAP_PX, STROKE_PX, TEACHING_TOGGLE_LABEL } from './mechanicsStyle';

const NARROW_CANVAS = 620;
const TRACK_STEPS = 120;
const BAR_GAP = 14;
const ARROW_PER_SPEED = 5;

export const EnergyTrackLab = () => {
  const [mass, setMass] = useState(50);
  const [height, setHeight] = useState(8);
  const [friction, setFriction] = useState(0);
  const [isTeaching, setIsTeaching] = useState(true);
  const cart = useRef<Cart>(newCart(50, 8, 0));
  const [, tick] = useState(0);
  const current = cart.current;
  const energies = energiesOf(current);

  const reset = (nextMass: number, nextHeight: number, nextFriction: number) => {
    cart.current = newCart(nextMass, nextHeight, nextFriction);
    tick((count) => count + 1);
  };

  const draw = ({ context, width, height: canvasHeight }: CanvasFrame) => {
    const state = cart.current;
    clear(context, width, canvasHeight);
    const isNarrow = width < NARROW_CANVAS;
    const left = 44;
    const right = isNarrow ? width - 20 : width * 0.64;
    const top = 40;
    const bottom = isNarrow ? canvasHeight * 0.6 : canvasHeight - 36;
    const scale = Math.min((right - left) / (2 * TRACK_HALF_WIDTH), (bottom - top) / TRACK_HEIGHT);
    const centre = (left + right) / 2;
    const toX = (x: number) => centre + x * scale;
    const toY = (y: number) => bottom - y * scale;

    if (isTeaching) {
      for (let y = 0; y <= TRACK_HEIGHT; y += 2) {
        line(context, toX(-TRACK_HALF_WIDTH), toY(y), toX(TRACK_HALF_WIDTH), toY(y), palette.grid, 1);
        drawRichText(context, `${y} m`, toX(-TRACK_HALF_WIDTH) - 6, toY(y) + 4, palette.muted, 10, 'right');
      }
    }
    const outline = (close: boolean) => {
      context.beginPath();
      context.moveTo(toX(-TRACK_HALF_WIDTH), close ? toY(0) : toY(trackHeightAt(-TRACK_HALF_WIDTH)));
      for (let i = 0; i <= TRACK_STEPS; i++) {
        const x = -TRACK_HALF_WIDTH + (2 * TRACK_HALF_WIDTH * i) / TRACK_STEPS;
        context.lineTo(toX(x), toY(trackHeightAt(x)));
      }
    };
    if (isTeaching) {
      outline(true);
      context.lineTo(toX(TRACK_HALF_WIDTH), toY(0));
      context.closePath();
      context.fillStyle = palette.grid;
      context.fill();
    }
    outline(false);
    context.strokeStyle = isTeaching ? palette.axis : EXAM_INK;
    context.lineWidth = isTeaching ? 3 : STROKE_PX;
    context.stroke();
    const releaseInk = isTeaching ? palette.pink : EXAM_INK;
    line(context, toX(-TRACK_HALF_WIDTH), toY(state.height), toX(TRACK_HALF_WIDTH), toY(state.height), releaseInk, 1, [5, 5]);
    drawRichText(context, isTeaching ? `release height ${state.height.toFixed(1)} m` : 'h', toX(TRACK_HALF_WIDTH), toY(state.height) - 6, releaseInk, 10, 'right');

    const slope = trackSlope(state.x);
    const cosine = 1 / Math.sqrt(1 + slope * slope);
    const px = toX(state.x) + -slope * cosine * 10;
    const py = toY(trackHeightAt(state.x)) - cosine * 10;
    if (Math.abs(state.u) > 0.1) {
      const direction = Math.sign(state.u);
      const tipX = px + direction * cosine * Math.abs(state.u) * ARROW_PER_SPEED;
      const tipY = py - direction * slope * cosine * Math.abs(state.u) * ARROW_PER_SPEED;
      if (isTeaching) arrow(context, px, py, tipX, tipY, palette.cyan, 2.5, 8);
      else {
        examArrow(context, px, py, tipX, tipY);
        drawRichText(context, 'v', tipX + direction * LABEL_GAP_PX, tipY - LABEL_GAP_PX, EXAM_INK, 12, 'center');
      }
    }
    context.beginPath();
    context.arc(px, py, 9, 0, Math.PI * 2);
    if (isTeaching) {
      context.fillStyle = palette.orange;
      context.fill();
    } else {
      context.strokeStyle = EXAM_INK;
      context.lineWidth = STROKE_PX;
      context.stroke();
    }

    if (!isTeaching) return;

    const { potential, kinetic, heat } = energiesOf(state);
    const bars = [['Eₚ', potential, palette.cyan], ['Eₖ', kinetic, palette.pink], ['heat', heat, palette.red]] as const;
    const barsLeft = isNarrow ? 40 : width * 0.7;
    const barsRight = width - 20;
    const barsTop = isNarrow ? canvasHeight * 0.66 + 10 : 60;
    const barsBottom = canvasHeight - 46;
    const barWidth = (barsRight - barsLeft) / 3 - BAR_GAP;
    const barHeight = barsBottom - barsTop;
    drawRichText(context, 'ENERGY (J)', barsLeft, barsTop - 18, palette.muted, 10);
    line(context, barsLeft - 4, barsTop, barsRight, barsTop, palette.ink, 1, [4, 4]);
    drawRichText(context, `total ${fmt(state.energy)} J`, barsRight, barsTop - 6, palette.ink, 10, 'right');
    bars.forEach(([label, energy, color], index) => {
      const x = barsLeft + index * (barWidth + BAR_GAP);
      const filled = state.energy > 0 ? (energy / state.energy) * barHeight : 0;
      context.fillStyle = palette.grid;
      context.fillRect(x, barsTop, barWidth, barHeight);
      context.fillStyle = color;
      context.fillRect(x, barsBottom - filled, barWidth, filled);
      drawRichText(context, label, x + barWidth / 2, barsBottom + 15, palette.ink, 11, 'center');
      drawRichText(context, fmt(Math.max(0, energy), 2), x + barWidth / 2, barsBottom + 29, palette.muted, 10, 'center');
    });
    drawRichText(context, phaseHud(state.phase), 12, 20, palette.muted, 10);
  };

  return (
    <div>
      <SimulationCanvas
        label="A cart on a curved track with live energy bars"
        height={{ wide: 420, narrow: 380 }}
        isPaused={current.phase !== 'run'}
        onDraw={draw}
        onAdvance={(dt) => advanceCart(cart.current, dt)}
        onReadout={() => tick((count) => count + 1)}
      />
      <ControlBar>
        <TeachingToggle label={TEACHING_TOGGLE_LABEL} isOn={isTeaching} onChange={setIsTeaching} />
        <SliderControl label="Cart mass" value={mass} text={`${mass} kg`} min={10} max={200} step={10} onChange={(next) => { setMass(next); reset(next, height, friction); }} />
        <SliderControl label="Release height" value={height} text={`${height.toFixed(1)} m`} min={2} max={11} step={0.5} onChange={(next) => { setHeight(next); reset(mass, next, friction); }} />
        <SliderControl label="Friction" value={friction} text={frictionText(friction, mass)} min={0} max={10} step={1} onChange={(next) => { setFriction(next); reset(mass, height, next); }} />
        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8 }}>
          <Button
            variant="contained"
            onClick={() => {
              cart.current = newCart(mass, height, friction);
              cart.current.phase = 'run';
              tick((count) => count + 1);
            }}
          >
            RELEASE
          </Button>
          <Button variant="outlined" onClick={() => reset(mass, height, friction)}>Reset</Button>
        </div>
        <Readout>
          Height <strong>{fixed(energies.potential / (current.mass * 9.8), 2)} m</strong> · Speed <strong>{fixed(Math.abs(current.u), 1)} m s⁻¹</strong> · Predicted speed at the bottom, <MathText>{'$\\sqrt{2gh}$'}</MathText>{' '}
          <strong>{fmt(predictedSpeed(current.height))} m s⁻¹</strong> · Total energy <strong>{fmt(energies.potential + energies.kinetic + energies.heat)} J</strong>
        </Readout>
        <Typography role="status" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          <MathText>{trackNote(current)}</MathText>
        </Typography>
      </ControlBar>
    </div>
  );
};
