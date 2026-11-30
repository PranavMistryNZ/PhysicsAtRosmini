import { clear, line, plotFrame } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import type { Reading } from './practicalsMaths';

const EDGE = { left: 58, right: 20, top: 22, bottom: 40 };
const X_HEADROOM = 1.12;
const Y_HEADROOM = 1.15;
const CROSS_SIZE = 5;
const CURVE_STEPS = 100;

export type ScatterGraphProps = {
  readonly label: string;
  readonly height: { readonly wide: number; readonly narrow: number };
  readonly points: readonly Reading[];
  readonly xLabel: string;
  readonly yLabel: string;
  /** The axes always reach at least these values. */
  readonly xMin: number;
  readonly yMin: number;
  /** Gradient of a best-fit line through the origin. */
  readonly gradient?: number | null;
  readonly curve?: ((x: number) => number) | null;
  /** Label for a dashed line where y equals x. */
  readonly reference?: string;
};

export const ScatterGraph = ({ label, height, points, xLabel, yLabel, xMin, yMin, gradient = null, curve = null, reference }: ScatterGraphProps) => {
  const draw = ({ context, width, height: canvasHeight }: CanvasFrame) => {
    clear(context, width, canvasHeight);
    const xMax = Math.max(xMin, ...points.map(({ x }) => x), 1e-9) * X_HEADROOM;
    const yMax = Math.max(yMin, ...points.map(({ y }) => y), 1e-9) * Y_HEADROOM;
    const area = { x: EDGE.left, y: EDGE.top, width: width - EDGE.left - EDGE.right, height: canvasHeight - EDGE.top - EDGE.bottom };
    const { toX, toY } = plotFrame(context, area, { xMin: 0, xMax, yMin: 0, yMax }, { y: yLabel, x: xLabel, formatY: (value) => fmt(value, 2) });
    drawRichText(context, fmt(xMax, 2), area.x + area.width, area.y + area.height + 14, palette.muted, 10, 'right');
    drawRichText(context, '0', area.x, area.y + area.height + 14, palette.muted, 10, 'center');

    if (reference) {
      const end = Math.min(xMax, yMax);
      line(context, toX(0), toY(0), toX(end), toY(end), palette.muted, 1.5, [5, 5]);
      drawRichText(context, reference, toX(end * 0.9), toY(end * 0.9) - 8, palette.muted, 10, 'right');
    }
    if (gradient !== null) {
      const xEnd = Math.min(xMax, yMax / gradient);
      line(context, toX(0), toY(0), toX(xEnd), toY(gradient * xEnd), palette.orange, 2);
    }
    if (curve) {
      let isDrawing = false;
      context.strokeStyle = palette.orange;
      context.lineWidth = 2;
      context.beginPath();
      for (let step = 1; step <= CURVE_STEPS; step++) {
        const x = (xMax * step) / CURVE_STEPS;
        const y = curve(x);
        if (y > yMax * 1.05) {
          isDrawing = false;
          continue;
        }
        if (isDrawing) context.lineTo(toX(x), toY(y));
        else context.moveTo(toX(x), toY(y));
        isDrawing = true;
      }
      context.stroke();
    }
    for (const { x, y, isUsed } of points) {
      const px = toX(x);
      const py = toY(y);
      const color = isUsed ? palette.cyan : palette.muted;
      line(context, px - CROSS_SIZE, py - CROSS_SIZE, px + CROSS_SIZE, py + CROSS_SIZE, color, 2);
      line(context, px + CROSS_SIZE, py - CROSS_SIZE, px - CROSS_SIZE, py + CROSS_SIZE, color, 2);
    }
    if (!points.length) drawRichText(context, 'no readings yet', area.x + area.width / 2, area.y + area.height / 2, palette.muted, 12, 'center');
  };

  return <SimulationCanvas label={label} height={height} onDraw={draw} />;
};
