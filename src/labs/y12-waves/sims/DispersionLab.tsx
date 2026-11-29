import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { drawGrip } from '../../../simulation/grip';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { pointerOnCanvas } from './canvasKit';
import { MAX_ANGLE_DEG, MIN_ANGLE_DEG, PRISM_VERTICES, angleFromOffset, countTrapped, disperse, dispersionNote, FACE1_MID, type Vec } from './dispersion';

const GRIP_RADIUS = 24;
const PRISM_HEIGHT_RATIO = Math.sqrt(3) / 2;
const MAX_HEIGHT_SHARE = 0.95;
const EMERGING_LENGTH = 0.5;
const PRISM_FILL = '#16213b';

type Layout = { readonly toPixels: (point: Vec) => Vec; readonly size: number; readonly startPixels: Vec };

const drawPrism = ({ context, width, height }: CanvasFrame, angle: number, layout: { current: Layout | undefined }) => {
  clear(context, width, height);
  const size = Math.min(width * 0.42, (height * MAX_HEIGHT_SHARE) / PRISM_HEIGHT_RATIO);
  const toPixels = ([x, y]: Vec): Vec => [width / 2 + x * size, height / 2 + y * size];
  const { start, paths } = disperse(angle);
  const startPixels = toPixels(start);
  const entry = toPixels(FACE1_MID);
  layout.current = { toPixels, size, startPixels };

  context.fillStyle = PRISM_FILL;
  context.strokeStyle = palette.ink;
  context.lineWidth = 2;
  context.beginPath();
  PRISM_VERTICES.forEach((vertex, i) => {
    const [x, y] = toPixels(vertex);
    if (i) context.lineTo(x, y);
    else context.moveTo(x, y);
  });
  context.closePath();
  context.fill();
  context.stroke();

  arrow(context, startPixels[0], startPixels[1], entry[0], entry[1], palette.ink, 3, 10);
  drawGrip(context, startPixels[0], startPixels[1]);

  context.globalAlpha = 0.95;
  paths.forEach(({ colour, exit, emerging }) => {
    const [exitX, exitY] = toPixels(exit);
    line(context, entry[0], entry[1], exitX, exitY, colour.color, 2.2);
    if (emerging) line(context, exitX, exitY, exitX + emerging[0] * EMERGING_LENGTH * size, exitY + emerging[1] * EMERGING_LENGTH * size, colour.color, 2.2);
  });
  context.globalAlpha = 1;
  drawRichText(context, 'white light', startPixels[0] - 8, startPixels[1] - 10, palette.ink, 10, 'right');
  drawRichText(context, 'drag ● to change the angle of incidence', 12, height - 10, palette.muted, 9);
};

export const DispersionLab = () => {
  const [angle, setAngle] = useState(45);
  const layout = useRef<Layout>(undefined);
  const isDragging = useRef(false);
  const result = disperse(angle);
  const deviation = (name: string) => result.paths.find(({ colour }) => colour.name === name)?.deviation;
  const red = deviation('red');
  const violet = deviation('violet');
  const spread = red === undefined || violet === undefined ? undefined : Math.abs(violet - red);
  const degrees = (value: number | undefined, figures: number) => (value === undefined ? '–' : `${fmt(value, figures)}°`);

  const startDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    const [x, y] = pointerOnCanvas(event);
    const start = layout.current?.startPixels;
    if (!start || Math.hypot(x - start[0], y - start[1]) > GRIP_RADIUS) return;

    isDragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const drag = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!isDragging.current || !layout.current) return;

    const [x, y] = pointerOnCanvas(event);
    const [entryX, entryY] = layout.current.toPixels(FACE1_MID);
    setAngle(angleFromOffset([x - entryX, y - entryY]));
  };

  const endDrag = () => (isDragging.current = false);

  return (
    <div>
      <SimulationCanvas
        label="A white light beam entering a glass prism and splitting into a spectrum of colours"
        height={{ wide: 380, narrow: 300 }}
        onDraw={(frame) => drawPrism(frame, angle, layout)}
        onPointerDown={startDrag}
        onPointerMove={drag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      />
      <ControlBar>
        <SliderControl label="Angle of incidence, θ" value={angle} text={`${angle}°`} min={MIN_ANGLE_DEG} max={MAX_ANGLE_DEG} step={1} onChange={setAngle} />
        <Readout>
          Deviation of red light: <strong>{degrees(red, 3)}</strong>
          <br />
          Deviation of violet light: <strong>{degrees(violet, 3)}</strong>
          <br />
          Spread between red and violet: <strong>{degrees(spread, 2)}</strong>
          <p>{dispersionNote(countTrapped(result))}</p>
        </Readout>
      </ControlBar>
    </div>
  );
};
