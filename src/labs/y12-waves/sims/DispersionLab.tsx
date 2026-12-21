import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { drawGrip } from '../../../simulation/grip';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { drawAngle, pointerOnCanvas } from './canvasKit';
import { MathText } from '../../../components/content/MathText';
import {
  CROWN_GLASS_INDEX,
  MAX_ANGLE_DEG,
  MAX_INDEX,
  MIN_ANGLE_DEG,
  MIN_INDEX,
  PRISM_VERTICES,
  angleFromOffset,
  countTrapped,
  disperse,
  dispersionNote,
  indexFor,
  RED,
  VIOLET,
  FACE1_MID,
  FACE1_NORMAL,
  FACE2_NORMAL,
  type Dispersion,
  type Vec,
} from './dispersion';

const GRIP_RADIUS = 24;
const PRISM_HEIGHT_RATIO = Math.sqrt(3) / 2;
const MAX_HEIGHT_SHARE = 0.95;
const EMERGING_LENGTH = 0.5;
const PRISM_FILL = '#16213b';
const WIDE_WIDTH_SHARE = 0.42;
/** A phone gets a larger share, so the marked angles inside the prism have room. */
const NARROW_WIDTH_SHARE = 0.58;

/** Share of the prism side that each normal reaches on either side of its face. */
const NORMAL_REACH = 0.2;
/** The colour whose angles are marked: one middle colour keeps the picture readable. */
const MARKED_COLOUR = 'green';

type Layout ={ readonly toPixels: (point: Vec) => Vec; readonly size: number; readonly startPixels: Vec };

const reverse = ([x, y]: Vec): Vec => [-x, -y];

const drawNormal = (context: CanvasRenderingContext2D, [x, y]: Vec, normal: Vec, reach: number) =>
  line(context, x - normal[0] * reach, y - normal[1] * reach, x + normal[0] * reach, y + normal[1] * reach, palette.muted, 1.2, [5, 5]);

const degreesText = (value: number) => `${fmt(value, 3)}°`;

const drawPrism = ({ context, width, height }: CanvasFrame, { incoming, start, paths }: Dispersion, angle: number, layout: { current: Layout | undefined }) => {
  clear(context, width, height);
  const isNarrow = width < NARROW_WIDTH_PX;
  const widthShare = isNarrow ? NARROW_WIDTH_SHARE : WIDE_WIDTH_SHARE;
  const size = Math.min(width * widthShare, (height * MAX_HEIGHT_SHARE) / PRISM_HEIGHT_RATIO);
  const toPixels = ([x, y]: Vec): Vec => [width / 2 + x * size, height / 2 + y * size];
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

  const violet = paths.find(({ colour }) => colour === VIOLET);
  if (violet?.emerging) {
    const [exitX, exitY] = toPixels(violet.exit);
    const tipX = exitX + violet.emerging[0] * EMERGING_LENGTH * size;
    const tipY = exitY + violet.emerging[1] * EMERGING_LENGTH * size;
    drawRichText(context, 'blue bends best', tipX, tipY + 18, violet.colour.color, 12, 'right');
  }

  // Students measure every angle from the normal, so the picture shows the normals and the angles from them.
  // On a narrow canvas the values would overlap inside the prism, so the arcs carry only their names and the readout gives the values.
  const angleText = (name: string, value: number) => (isNarrow ? name : `${name} ${degreesText(value)}`);
  const marked = paths.find(({ colour }) => colour.name === MARKED_COLOUR);
  const reach = NORMAL_REACH * size;
  drawNormal(context, entry, FACE1_NORMAL, reach);
  drawAngle(context, entry, reverse(incoming), FACE1_NORMAL, angleText('θ₁', angle));
  if (marked) {
    const exit = toPixels(marked.exit);
    const { refraction, exitIncidence, emergence } = marked.angles;
    drawNormal(context, exit, FACE2_NORMAL, reach);
    drawRichText(context, 'normal', exit[0] + FACE2_NORMAL[0] * reach, exit[1] + FACE2_NORMAL[1] * reach - 6, palette.muted, 10, 'center');
    drawAngle(context, entry, marked.inner, reverse(FACE1_NORMAL), angleText('θ₂', refraction));
    drawAngle(context, exit, reverse(marked.inner), reverse(FACE2_NORMAL), angleText('θ₃', exitIncidence));
    if (marked.emerging && emergence !== undefined) drawAngle(context, exit, marked.emerging, FACE2_NORMAL, angleText('θ₄', emergence));
  }

  drawRichText(context, 'white light', startPixels[0], startPixels[1] - GRIP_RADIUS, palette.ink, 10, 'center');
  drawRichText(context, 'drag ● to change the angle of incidence', 12, height - 10, palette.muted, 9);
};

export const DispersionLab = () => {
  const [angle, setAngle] = useState(45);
  const [greenIndex, setGreenIndex] = useState(CROWN_GLASS_INDEX);
  const layout = useRef<Layout>(undefined);
  const isDragging = useRef(false);
  const result = disperse(angle, greenIndex);
  const deviation = (name: string) => result.paths.find(({ colour }) => colour.name === name)?.deviation;
  const red = deviation('red');
  const violet = deviation('violet');
  const marked = result.paths.find(({ colour }) => colour.name === MARKED_COLOUR)?.angles;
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
        label="A white light beam entering a glass prism and splitting into a spectrum of colours, with dashed normals at both faces and the angles of the green ray measured from them"
        height={{ wide: 380, narrow: 300 }}
        onDraw={(frame) => drawPrism(frame, result, angle, layout)}
        onPointerDown={startDrag}
        onPointerMove={drag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      />
      <ControlBar>
        <SliderControl label="Angle of incidence, θ" value={angle} text={`${angle}°`} min={MIN_ANGLE_DEG} max={MAX_ANGLE_DEG} step={1} onChange={setAngle} />
        <SliderControl label="Refractive index (n) of the prism, green light" value={greenIndex} text={greenIndex.toFixed(2)} min={MIN_INDEX} max={MAX_INDEX} step={0.01} onChange={setGreenIndex} />
        <Readout>
          Refractive index (<i>n</i>): red <strong>{indexFor(RED, greenIndex).toFixed(3)}</strong>, violet <strong>{indexFor(VIOLET, greenIndex).toFixed(3)}</strong>
          <br />
          Deviation of red light: <strong>{degrees(red, 3)}</strong>
          <br />
          Deviation of violet light: <strong>{degrees(violet, 3)}</strong>
          <br />
          Spread between red and violet: <strong>{degrees(spread, 2)}</strong>
          <br />
          Green light, every angle measured from the normal: θ₁ <strong>{angle}°</strong> in, θ₂ <strong>{degrees(marked?.refraction, 3)}</strong> inside, θ₃{' '}
          <strong>{degrees(marked?.exitIncidence, 3)}</strong> at the second face, θ₄ <strong>{degrees(marked?.emergence, 3)}</strong> out.
          <p>
            <MathText>{dispersionNote(countTrapped(result))}</MathText>
          </p>
        </Readout>
      </ControlBar>
    </div>
  );
};
