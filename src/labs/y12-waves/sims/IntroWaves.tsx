import { useRef } from 'react';
import { arrow, clear, line } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { dot } from './canvasKit';
import { NARROW_CANVAS_PX, bandPosition, compressionLevel, cyclesAcross, longitudinalShift, maxLongitudinalShift, transverseDisplacement } from './introWavesMaths';

type Context = CanvasFrame['context'];

const HEADS = 6;
const ARROW_WIDTH = 1.8;
const MARGIN = 24;

const drawTravel = (context: Context, right: number, width: number) => {
  const length = width < NARROW_CANVAS_PX ? 44 : 120;
  arrow(context, right - length, 22, right - 6, 22, palette.yellow, 2);
  drawRichText(context, width < NARROW_CANVAS_PX ? 'wave' : 'wave travels', right - length - 6, 26, palette.yellow, 11, 'right');
};

const drawTransverse = ({ context, width, height }: CanvasFrame, seconds: number) => {
  clear(context, width, height);
  const left = MARGIN;
  const right = width - MARGIN;
  const mid = height * 0.56;
  const amplitude = Math.min(46, height * 0.24);
  const count = Math.max(24, Math.round((right - left) / 16));
  const cycles = cyclesAcross(width);
  const marked = Math.round(count * 0.3);
  const xAt = (i: number) => left + (i / count) * (right - left);
  const yAt = (i: number) => mid - amplitude * transverseDisplacement(i / count, cycles, seconds);

  line(context, left, mid, right, mid, palette.axis, 1, [3, 4]);

  context.strokeStyle = palette.grid;
  context.lineWidth = 1.2;
  context.beginPath();
  for (let i = 0; i <= count; i++) (i ? context.lineTo(xAt(i), yAt(i)) : context.moveTo(xAt(i), yAt(i)));
  context.stroke();

  for (let i = 0; i <= count; i++) dot(context, xAt(i), yAt(i), i === marked ? 6.5 : 4, i === marked ? palette.orange : palette.cyan);

  const markerX = xAt(marked) - 16;
  arrow(context, markerX, mid, markerX, mid - amplitude, palette.orange, ARROW_WIDTH, HEADS);
  arrow(context, markerX, mid, markerX, mid + amplitude, palette.orange, ARROW_WIDTH, HEADS);
  drawRichText(context, 'particle moves up and down', xAt(marked) - 24, mid + amplitude + 22, palette.orange, 11, 'left');
  drawTravel(context, right, width);
};

const ROWS = [48, 64, 80, 96, 112];
const GRAPH_MID = 200;
const GRAPH_AMPLITUDE = 34;
const CREST_LABEL_GAP = 20;

const drawLongitudinal = ({ context, width, height }: CanvasFrame, seconds: number) => {
  clear(context, width, height);
  const left = 28;
  const right = width - 28;
  const span = right - left;
  const isNarrow = width < NARROW_CANVAS_PX;
  const cycles = cyclesAcross(width);
  const count = Math.round(span / 11);
  const shiftMax = maxLongitudinalShift(cycles, span);
  const marked = Math.round(count * 0.3);
  const xAt = (u: number) => left + u * span + longitudinalShift(u, cycles, seconds, span);

  ROWS.forEach((rowY, row) => {
    for (let i = 0; i <= count; i++) {
      const isMarked = i === marked && row === 2;
      dot(context, xAt(i / count), rowY, isMarked ? 5.5 : 3, isMarked ? palette.orange : palette.cyan, isMarked ? 1 : 0.8);
    }
  });

  const markedX = left + (marked / count) * span;
  arrow(context, markedX, 128, markedX - shiftMax, 128, palette.orange, ARROW_WIDTH, HEADS);
  arrow(context, markedX, 128, markedX + shiftMax, 128, palette.orange, ARROW_WIDTH, HEADS);
  drawRichText(context, 'particle moves back and forth', Math.min(markedX - shiftMax, width - 210), 145, palette.orange, 11, 'left');
  drawTravel(context, right, width);

  // A guide from each compression down to its crest, and from each rarefaction to its trough, labelled on the graph so the label travels with it.
  for (let m = -3; m <= 6; m++) {
    for (const isCompression of [true, false]) {
      const u = bandPosition(m, cycles, seconds, isCompression);
      if (u < 0.03 || u > 0.97) continue;

      const x = left + u * span;
      const color = isCompression ? palette.yellow : palette.green;
      const peakY = isCompression ? GRAPH_MID - GRAPH_AMPLITUDE : GRAPH_MID + GRAPH_AMPLITUDE;
      const guideEndY = isCompression ? peakY - CREST_LABEL_GAP : peakY;
      const labelY = isCompression ? peakY - 6 : peakY + 16;
      context.globalAlpha = 0.45;
      line(context, x, 40, x, guideEndY, color, 1, [3, 4]);
      context.globalAlpha = 1;
      drawRichText(context, isCompression ? 'Crest' : 'Trough', x, labelY, color, 12, 'center');
    }
  }

  line(context, left, GRAPH_MID, right, GRAPH_MID, palette.axis, 1);
  context.strokeStyle = palette.cyan;
  context.lineWidth = 2.4;
  context.beginPath();
  const steps = 300;
  for (let j = 0; j <= steps; j++) {
    const u = j / steps;
    const y = GRAPH_MID + GRAPH_AMPLITUDE * compressionLevel(u, cycles, seconds);
    if (j) context.lineTo(left + u * span, y);
    else context.moveTo(left + u * span, y);
  }
  context.stroke();

  drawRichText(
    context,
    // The zero-width space draws the key as plain words, so "a" is not set as a maths symbol.
    isNarrow ? '​graph: crest at compression' : '​the same wave drawn as a graph: each crest lines up with a compression, each trough with a rarefaction',
    left,
    height - 12,
    palette.muted,
    11,
  );
};

export const TransverseWave = () => {
  const seconds = useRef(0);

  return (
    <SimulationCanvas
      label="Animation of a transverse wave: particles move up and down while the wave moves to the right"
      height={{ wide: 200, narrow: 190 }}
      onAdvance={(delta) => (seconds.current += delta)}
      onDraw={(frame) => drawTransverse(frame, seconds.current)}
    />
  );
};

export const LongitudinalWave = () => {
  const seconds = useRef(0);

  return (
    <SimulationCanvas
      label="Animation of a longitudinal wave: particles move back and forth making compressions and rarefactions, with a graph underneath where each crest lines up with a compression"
      height={{ wide: 280, narrow: 270 }}
      onAdvance={(delta) => (seconds.current += delta)}
      onDraw={(frame) => drawLongitudinal(frame, seconds.current)}
    />
  );
};
