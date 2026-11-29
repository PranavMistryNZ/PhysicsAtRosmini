import Alert from '@mui/material/Alert';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { dot } from './canvasKit';
import { benchEquation, benchImage, benchRays, benchVerdict, type BenchControls, type BenchImage, type BenchKind } from './imageFormation';

type Props = { readonly kinds: readonly BenchKind[]; readonly label: string };

const RAY_COLORS = { 1: palette.yellow, 2: palette.green, 3: palette.cyan } as const;
const FAR_CM = 400;
const MARK_CM = 18;
const GRID_CM = 10;

const rayNotes = (isMirror: boolean) => [
  `parallel → ${isMirror ? 'reflects through F' : 'through F'}`,
  isMirror ? 'to the pole → equal angle' : 'through the centre → straight on',
  `through F → ${isMirror ? 'reflects parallel' : 'comes out parallel'}`,
];

const drawElement = (frame: CanvasFrame, kind: BenchKind, f: number, toX: (x: number) => number, toY: (y: number) => number, halfHeight: number, scale: number) => {
  const { context, height } = frame;
  const centreY = height / 2;
  context.strokeStyle = palette.ink;
  context.fillStyle = `${palette.cyan}22`;
  context.lineWidth = 2;
  if (kind.isMirror) {
    const radius = 2 * Math.abs(f);
    const sag = (y: number) => (radius - Math.sqrt(Math.max(0, radius * radius - y * y))) * (f > 0 ? -1 : 1);
    const reach = Math.min(halfHeight / scale, radius * 0.9);
    context.beginPath();
    for (let i = 0; i <= 40; i++) {
      const y = -reach + (2 * reach * i) / 40;
      if (i) context.lineTo(toX(sag(y)), toY(y));
      else context.moveTo(toX(sag(y)), toY(y));
    }
    context.lineWidth = 3;
    context.stroke();
    context.lineWidth = 1;
    context.strokeStyle = palette.muted;
    context.beginPath();
    for (let y = -reach; y <= reach; y += 4) {
      const x = toX(sag(y)) + 2;
      context.moveTo(x, toY(y));
      context.lineTo(x + 7, toY(y) + 7);
    }
    context.stroke();
    return;
  }
  const bulge = 3.2 * scale;
  const top = centreY - halfHeight;
  const bottom = centreY + halfHeight;
  const x = toX(0);
  context.beginPath();
  if (f > 0) {
    context.moveTo(x, top);
    context.quadraticCurveTo(x + 2 * bulge, centreY, x, bottom);
    context.quadraticCurveTo(x - 2 * bulge, centreY, x, top);
  } else {
    context.moveTo(x - bulge, top);
    context.lineTo(x + bulge, top);
    context.quadraticCurveTo(x, centreY, x + bulge, bottom);
    context.lineTo(x - bulge, bottom);
    context.quadraticCurveTo(x, centreY, x - bulge, top);
  }
  context.closePath();
  context.fill();
  context.stroke();
};

const drawBench = (frame: CanvasFrame, kind: BenchKind, controls: BenchControls, image: BenchImage) => {
  const { context, width, height } = frame;
  const { objectDistance: d, objectHeight: h } = controls;
  const { f, atFocus, imageDistance, imageHeight } = image;
  const isNarrow = width < NARROW_WIDTH_PX;
  clear(context, width, height);

  const xMin = kind.isMirror ? (isNarrow ? -70 : -95) : isNarrow ? -62 : -85;
  const xMax = kind.isMirror ? (isNarrow ? 30 : 45) : isNarrow ? 62 : 85;
  const scale = width / (xMax - xMin);
  const centreY = height / 2;
  const toX = (x: number) => (x - xMin) * scale;
  const toY = (y: number) => centreY - y * scale;
  const out = (x: number) => (kind.isMirror ? -x : x);

  // 10 cm squares lined up with the lens or mirror
  for (let x = Math.ceil(xMin / GRID_CM) * GRID_CM; x <= xMax; x += GRID_CM) line(context, Math.round(toX(x)) + 0.5, 0, Math.round(toX(x)) + 0.5, height, palette.grid, 1);
  for (let y = 0; y * scale <= centreY; y += GRID_CM) {
    line(context, 0, Math.round(toY(y)) + 0.5, width, Math.round(toY(y)) + 0.5, palette.grid, 1);
    line(context, 0, Math.round(toY(-y)) + 0.5, width, Math.round(toY(-y)) + 0.5, palette.grid, 1);
  }
  line(context, 0, centreY, width, centreY, palette.axis, 1.2);
  drawRichText(context, 'principal axis', width - 6, centreY - 6, palette.muted, 10, 'right');

  const halfHeight = Math.min(centreY - 16, 34 * scale);
  drawElement(frame, kind, f, toX, toY, halfHeight, scale);

  const mark = (x: number, text: string) => {
    if (toX(x) < 4 || toX(x) > width - 4) return;
    dot(context, toX(x), centreY, 3.5, palette.ink);
    drawRichText(context, text, toX(x), centreY + 17, palette.ink, 12, 'center');
  };
  const focalSide = f > 0 ? -1 : 1;
  if (kind.isMirror) {
    mark(focalSide * Math.abs(f), 'F');
    mark(focalSide * 2 * Math.abs(f), 'C');
  } else {
    const focal = Math.abs(f);
    mark(-focal, 'F');
    mark(focal, 'F');
    mark(-2 * focal, '2F');
    mark(2 * focal, '2F');
  }

  arrow(context, toX(-d), centreY, toX(-d), toY(h), palette.orange, 3, 9);
  drawRichText(context, 'object', toX(-d), centreY + 30 + (isNarrow ? 14 : 0), palette.orange, 11, 'center');

  benchRays(controls, image).forEach(({ yAtElement, slope, number }) => {
    const color = RAY_COLORS[number];
    line(context, toX(-d), toY(h), toX(0), toY(yAtElement), color, 2);
    line(context, toX(0), toY(yAtElement), toX(out(FAR_CM)), toY(yAtElement + slope * FAR_CM), color, 2);
    dot(context, toX(out(MARK_CM)), toY(yAtElement + slope * MARK_CM), 2.5, color);
    if (!atFocus && imageDistance < 0) {
      const back = Math.min(imageDistance, number === 1 ? f : imageDistance) - 4;
      line(context, toX(0), toY(yAtElement), toX(out(back)), toY(yAtElement + slope * back), color, 1.5, [5, 5]);
    }
    if (number === 3 && (d < f || f < 0)) line(context, toX(-d), toY(h), toX(-f), toY(0), color, 1.5, [5, 5]);
  });
  if (kind.isMirror) line(context, toX(-12), centreY, toX(0), centreY, palette.muted, 1, [3, 4]);

  if (!atFocus && Math.abs(imageDistance) < 2000) {
    const x = toX(out(imageDistance));
    if (imageDistance > 0) arrow(context, x, centreY, x, toY(imageHeight), palette.green, 3, 9);
    else {
      line(context, x, centreY, x, toY(imageHeight), palette.green, 3, [6, 5]);
      dot(context, x, toY(imageHeight), 4, palette.green);
    }
    const labelY = imageHeight > 0 ? centreY + 30 : Math.min(height - 6, toY(imageHeight) + 18);
    if (x > 0 && x < width) drawRichText(context, imageDistance > 0 ? 'real image' : 'virtual image', x, labelY, palette.green, 11, 'center');
  }

  if (width > 520) {
    const notes = rayNotes(kind.isMirror);
    ([1, 2, 3] as const).forEach((number, i) => {
      const y = height - 52 + i * 16;
      context.fillStyle = RAY_COLORS[number];
      context.fillRect(10, y - 5, 14, 3);
      drawRichText(context, `ray ${number}: ${notes[i] ?? ''}`, 30, y, palette.ink, 11);
    });
  }
};

export const OpticalBench = ({ kinds, label }: Props) => {
  const [kindId, setKindId] = useState(kinds[0]?.id);
  const [controls, setControls] = useState<BenchControls>({ objectDistance: 40, focalLength: 15, objectHeight: 8 });
  const kind = kinds.find(({ id }) => id === kindId) ?? kinds[0];
  if (!kind) throw new Error('OpticalBench needs at least one kind');
  const image = benchImage(kind, controls);
  const verdict = benchVerdict(kind, image);
  const update = (change: Partial<BenchControls>) => setControls({ ...controls, ...change });

  return (
    <div>
      <ToggleButtonGroup exclusive size="small" value={kind.id} aria-label="Type" onChange={(_, id: BenchKind['id'] | null) => id && setKindId(id)}>
        {kinds.map(({ id, label: text }) => (
          <ToggleButton key={id} value={id}>
            {text}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <SimulationCanvas label={label} height={{ wide: 320, narrow: 260 }} onDraw={(frame) => drawBench(frame, kind, controls, image)} />
      <ControlBar>
        <SliderControl label="Object distance, d_o" value={controls.objectDistance} text={`${controls.objectDistance} cm`} min={4} max={80} step={1} onChange={(objectDistance) => update({ objectDistance })} />
        <SliderControl label="Focal length (size), |f|" value={controls.focalLength} text={`${controls.focalLength} cm`} min={6} max={30} step={1} onChange={(focalLength) => update({ focalLength })} />
        <SliderControl label="Object height, h_o" value={controls.objectHeight} text={`${controls.objectHeight} cm`} min={3} max={14} step={1} onChange={(objectHeight) => update({ objectHeight })} />
        <Readout>
          <MathText>{'Image distance, $d_{i}$:'}</MathText>{' '}
          <strong>{image.atFocus ? '∞' : `${image.imageDistance < 0 ? '−' : ''}${fmt(Math.abs(image.imageDistance))} cm`}</strong>
          <br />
          <MathText>{'Magnification, $m$:'}</MathText> <strong>{image.atFocus ? '–' : fmt(image.magnification, 2)}</strong>
          <br />
          <MathText>{'Image height, $h_{i}$:'}</MathText> <strong>{image.atFocus ? '–' : `${fmt(Math.abs(image.imageHeight), 2)} cm`}</strong>
        </Readout>
        <Alert severity={verdict.severity}>{verdict.text}</Alert>
        <MathText>{`$$${benchEquation(controls, image)}$$`}</MathText>
      </ControlBar>
    </div>
  );
};
