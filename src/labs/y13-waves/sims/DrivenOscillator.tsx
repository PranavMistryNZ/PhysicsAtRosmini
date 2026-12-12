import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText, drawRichTextOnBackdrop } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { clamp, dot, pointerOnCanvas, polyline } from './canvasKit';
import { dampingWord, driven, drivenMessage, drivenPhase } from './resonanceMaths';

const MAX_FREQUENCY = 6;
const MAX_AMPLITUDE = 10.5;
const SUPPORT_SWING = 9;
const SUPPORT_TOP = 46;
const SIDE_MARGIN = 14;
const WHEEL = '#8a96b4';
const OTHER_DAMPING = [0.6, 0.25];
const MIN_DRIVING = 0.2;
const DRIVING_STEP = 0.05;
/** Room under the plot for the tick numbers and the axis title. */
const AXIS_LABEL_SPACE = 36;
/** The "support" label needs this much room left of the spring centre. */
const SUPPORT_LABEL_ROOM = 90;
/** Below this canvas width the "max" caption would run into the graph's axis title. */
const CAPTION_MIN_WIDTH = 600;

const graphLeft = (width: number) => SIDE_MARGIN + Math.min(150, width * 0.27) + 40;

const drawOscillator = ({ context, width, height }: CanvasFrame, driving: number, natural: number, damping: number, seconds: number) => {
  clear(context, width, height);
  const response = driven(driving, natural, damping);
  const springWidth = Math.min(150, width * 0.27);
  const centre = SIDE_MARGIN + springWidth / 2;
  const turn = 2 * Math.PI * driving * seconds;
  const maxTravel = height * 0.3;
  const travel = Math.min(response * SUPPORT_SWING, maxTravel);
  const supportY = SUPPORT_TOP + SUPPORT_SWING * Math.sin(turn);
  const rest = height * 0.56;
  const massY = rest + travel * Math.sin(turn - drivenPhase(driving, natural, damping));

  // Motor wheel and connecting rod.
  const wheelX = centre + springWidth * 0.32;
  const wheelY = 20;
  const crankX = wheelX + SUPPORT_SWING * Math.cos(turn);
  const crankY = wheelY + SUPPORT_SWING * Math.sin(turn);
  context.strokeStyle = WHEEL;
  context.lineWidth = 2;
  context.beginPath();
  context.arc(wheelX, wheelY, SUPPORT_SWING + 4, 0, 2 * Math.PI);
  context.stroke();
  dot(context, wheelX, wheelY, 3, WHEEL);
  line(context, wheelX, wheelY, crankX, crankY, palette.yellow, 2);
  dot(context, crankX, crankY, 3.5, palette.yellow);
  line(context, crankX, crankY, centre + 22, supportY - 4, '#c9d3e6', 2);
  drawRichText(context, 'motor', wheelX - SUPPORT_SWING - 8, wheelY + 4, palette.muted, 12, 'right');

  // Guide rails, support, amplitude band and equilibrium line.
  line(context, centre - 36, SUPPORT_TOP - SUPPORT_SWING - 6, centre - 36, SUPPORT_TOP + SUPPORT_SWING + 6, '#2c3654', 1);
  line(context, centre + 36, SUPPORT_TOP - SUPPORT_SWING - 6, centre + 36, SUPPORT_TOP + SUPPORT_SWING + 6, '#2c3654', 1);
  context.fillStyle = '#a9b6d0';
  context.fillRect(centre - 32, supportY - 8, 64, 8);
  for (const y of [rest - travel, rest + travel]) {
    line(context, centre - 34, y + 16, centre + 34, y + 16, palette.yellow, 1.5, [5, 4]);
    drawRichText(context, 'max', centre - 38, y + 20, palette.yellow, 12, 'right');
  }
  line(context, SIDE_MARGIN, rest + 16, SIDE_MARGIN + springWidth, rest + 16, 'rgba(255,255,255,.18)', 1, [3, 4]);

  const coils = 12;
  const springPoints: (readonly [number, number])[] = [[centre, supportY]];
  for (let i = 1; i < coils * 2; i++) springPoints.push([centre + (i % 2 ? 10 : -10), supportY + ((massY - supportY) * i) / (coils * 2)]);
  springPoints.push([centre, massY]);
  polyline(context, springPoints, palette.ink, 1.5);
  context.fillStyle = palette.orange;
  context.fillRect(centre - 18, massY, 36, 32);
  if (centre >= SUPPORT_LABEL_ROOM) drawRichText(context, 'support', centre - 40, SUPPORT_TOP + 2, palette.muted, 12, 'right');
  const isOffScale = travel >= maxTravel;
  if (isOffScale) drawRichText(context, 'amplitude off the scale!', SIDE_MARGIN, height - 6, palette.red, 12, 'left');
  else if (width >= CAPTION_MIN_WIDTH) drawRichText(context, 'max: maximum displacement', SIDE_MARGIN, height - 6, palette.muted, 12, 'left');

  // Resonance curve.
  const left = graphLeft(width);
  const right = width - SIDE_MARGIN;
  const bottom = height - AXIS_LABEL_SPACE;
  const top = 16;
  const xAt = (frequency: number) => left + (frequency / MAX_FREQUENCY) * (right - left);
  const yAt = (amplitude: number) => bottom - (Math.min(amplitude, MAX_AMPLITUDE) / MAX_AMPLITUDE) * (bottom - top);
  const curve = (level: number, steps: number) => Array.from({ length: steps }, (_, i) => {
    const frequency = ((i + 1) / steps) * MAX_FREQUENCY;

    return [xAt(frequency), yAt(driven(frequency, natural, level))] as const;
  });

  polyline(context, [[left, top], [left, bottom], [right, bottom]], palette.grid, 1);
  drawRichText(context, 'driving frequency (Hz)', (left + right) / 2, height - 6, palette.ink, 12, 'center');
  for (let f = 0; f <= MAX_FREQUENCY; f++) drawRichText(context, String(f), xAt(f), bottom + 13, palette.muted, 11, 'center');
  context.save();
  context.translate(left - 14, (bottom + top) / 2);
  context.rotate(-Math.PI / 2);
  drawRichText(context, 'amplitude', 0, 0, palette.ink, 12, 'center');
  context.restore();

  for (const level of OTHER_DAMPING) {
    if (Math.abs(level - damping) < 0.03) continue;
    context.setLineDash([4, 4]);
    polyline(context, curve(level, 300), 'rgba(135,187,236,.35)', 1);
    context.setLineDash([]);
  }
  polyline(context, curve(damping, 400), palette.orange, 2.5);
  line(context, xAt(natural), top, xAt(natural), bottom, palette.yellow, 1, [2, 4]);
  drawRichText(context, 'f₀', xAt(natural), top + 2, palette.yellow, 12, 'center');
  dot(context, xAt(driving), yAt(response), 6, '#ffffff');
  drawRichTextOnBackdrop(context, 'dashed: other damping levels', left + 8, top + 28, palette.muted, 12, palette.background);
};

export const DrivenOscillator = () => {
  const [driving, setDriving] = useState(2);
  const [natural, setNatural] = useState(3);
  const [damping, setDamping] = useState(0.2);
  const seconds = useRef(0);
  const isDragging = useRef(false);
  const halfDamping = damping / 2;
  const ratio = driving / natural;

  const chooseDriving = (event: PointerEvent<HTMLCanvasElement>) => {
    const [x, y] = pointerOnCanvas(event);
    const box = event.currentTarget.getBoundingClientRect();
    const left = graphLeft(box.width);
    if (x < left - 6 || x > box.width - 8 || y < 10 || y > box.height - 18) return false;

    const raw = ((x - left) / (box.width - SIDE_MARGIN - left)) * MAX_FREQUENCY;
    setDriving(clamp(Math.round(raw / DRIVING_STEP) * DRIVING_STEP, MIN_DRIVING, MAX_FREQUENCY));

    return true;
  };

  return (
    <div>
      <SimulationCanvas
        label="Resonance curve of amplitude against driving frequency with an oscillating mass showing the current amplitude"
        height={{ wide: 270, narrow: 270 }}
        onAdvance={(delta) => (seconds.current += delta)}
        onDraw={(frame) => drawOscillator(frame, driving, natural, halfDamping, seconds.current)}
        onPointerDown={(event) => {
          isDragging.current = chooseDriving(event);
          if (isDragging.current) event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => isDragging.current && chooseDriving(event)}
        onPointerUp={() => (isDragging.current = false)}
        onPointerCancel={() => (isDragging.current = false)}
      />
      <ControlBar>
        <SliderControl label="Driving frequency" value={driving} text={`${driving.toFixed(1)} Hz`} min={MIN_DRIVING} max={MAX_FREQUENCY} step={DRIVING_STEP} onChange={setDriving} />
        <SliderControl label="Natural frequency f₀" value={natural} text={`${natural.toFixed(1)} Hz`} min={1} max={5} step={0.1} onChange={setNatural} />
        <SliderControl label="Damping" value={damping} text={dampingWord(halfDamping)} min={0.1} max={1.2} step={0.05} onChange={setDamping} />
        <Readout aria-live="polite">
          Amplitude ≈ <strong>{driven(driving, natural, halfDamping).toFixed(1)}×</strong> the low-frequency amplitude
          <br />
          <MathText>{`$f_{\\text{drive}}/f_0 = ${ratio.toFixed(2)}$`}</MathText>
          <br />
          {drivenMessage(ratio)}
        </Readout>
      </ControlBar>
      <p>
        <small>
          Left: a mass on a spring, driven from the top. Right: the resonance curve (amplitude against driving frequency). The dot marks the current driving frequency: <b>click or drag along the curve</b> to change it.
        </small>
      </p>
    </div>
  );
};
