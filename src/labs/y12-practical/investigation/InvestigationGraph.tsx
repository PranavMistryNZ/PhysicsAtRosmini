import { useRef, type PointerEvent } from 'react';
import { clear, line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { drawCross, drawGraphAxes, PLAIN_TEXT, type GraphSpace } from '../graphDrawing';
import { drawDot } from '../panelDrawing';
import { plotRange, type Fit } from '../plotter';

const ASPECT_RATIO = 1.7;
const DOT_RADIUS = 5;
const HIT_RADIUS = 12;
const FIT_LINE_WIDTH = 2.2;
const TEXT_SIZE = 11;
const TEXT_INSET = 12;
const TEXT_LINE_HEIGHT = 16;
const TRIAL_SAMPLES = 120;
const TRIAL_DASH = [7, 5];
/** A curve shooting off the graph (1/x near zero) is held just past the edge, so the clip hides it without huge canvas values. */
const OFF_GRAPH_PX = 20;

/** `id` tells the caller which point was clicked. */
export type GraphPoint = { readonly id: number; readonly x: number; readonly y: number; readonly isExcluded?: boolean };

type InvestigationGraphProps = {
  /** Accessible name. */
  readonly label: string;
  /** Axis titles with units, as plain text. */
  readonly xTitle: string;
  readonly yTitle: string;
  readonly points: readonly GraphPoint[];
  /** The line of best fit, drawn with its equation and r². */
  readonly fit?: Fit;
  /** A test-fit curve y(x), drawn dashed, with no equation. */
  readonly trial?: (x: number) => number;
  readonly onPointClick?: (id: number) => void;
};

/** The fitted line as text, for example `y = 2.01x + 0.03, r² = 0.9987`. */
export const fitText = ({ m, c, r2 }: Fit) => `y = ${fmt(m)}x ${c < 0 ? '-' : '+'} ${fmt(Math.abs(c))}, r² = ${fmt(r2, 4)}`;

/** Joins samples of the curve across the x range, breaking it where y is not a number (such as 1/x at x = 0). */
const drawTrial = (context: CanvasRenderingContext2D, graph: GraphSpace, trial: (x: number) => number, x0: number, x1: number) => {
  context.strokeStyle = palette.orange;
  context.lineWidth = FIT_LINE_WIDTH;
  context.setLineDash(TRIAL_DASH);
  context.beginPath();
  let isDrawing = false;
  for (let i = 0; i <= TRIAL_SAMPLES; i++) {
    const x = x0 + ((x1 - x0) * i) / TRIAL_SAMPLES;
    const y = trial(x);
    if (!Number.isFinite(y)) {
      isDrawing = false;
      continue;
    }

    const canvasY = Math.min(graph.bottom + OFF_GRAPH_PX, Math.max(graph.top - OFF_GRAPH_PX, graph.toY(y)));
    if (isDrawing) context.lineTo(graph.toX(x), canvasY);
    else context.moveTo(graph.toX(x), canvasY);
    isDrawing = true;
  }
  context.stroke();
  context.setLineDash([]);
};

/** A scatter graph on the canvas, used by the raw graph and by the straight-line graph. */
export const InvestigationGraph = ({ label, xTitle, yTitle, points, fit, trial, onPointClick }: InvestigationGraphProps) => {
  const space = useRef<GraphSpace | undefined>(undefined);

  const onDraw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const [x0, x1] = plotRange(points.map(({ x }) => x));
    const [y0, y1] = plotRange([...points.map(({ y }) => y), ...(fit ? [fit.c] : [])]);
    const graph = drawGraphAxes(context, width, height, { x0, x1, y0, y1 }, xTitle, yTitle);
    space.current = graph;

    context.save();
    context.beginPath();
    context.rect(graph.left, graph.top, graph.right - graph.left, graph.bottom - graph.top);
    context.clip();
    if (fit) line(context, graph.toX(x0), graph.toY(fit.m * x0 + fit.c), graph.toX(x1), graph.toY(fit.m * x1 + fit.c), palette.orange, FIT_LINE_WIDTH);
    if (trial) drawTrial(context, graph, trial, x0, x1);
    context.restore();
    if (fit) drawRichText(context, PLAIN_TEXT + fitText(fit), graph.left + TEXT_INSET, graph.top + TEXT_LINE_HEIGHT, palette.orange, TEXT_SIZE);

    for (const { x, y, isExcluded } of points) {
      if (isExcluded) drawCross(context, graph.toX(x), graph.toY(y), palette.red);
      else drawDot(context, graph.toX(x), graph.toY(y), DOT_RADIUS, true);
    }
  };

  const onPointerUp = (event: PointerEvent<HTMLCanvasElement>) => {
    const graph = space.current;
    if (!graph || !onPointClick) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const [pointerX, pointerY] = [event.clientX - bounds.left, event.clientY - bounds.top];
    const hit = points.findLast(({ x, y }) => Math.hypot(pointerX - graph.toX(x), pointerY - graph.toY(y)) < HIT_RADIUS);

    if (hit) onPointClick(hit.id);
  };

  return <SimulationCanvas label={label} height={{ aspectRatio: ASPECT_RATIO }} onDraw={onDraw} onPointerUp={onPointClick && onPointerUp} />;
};
