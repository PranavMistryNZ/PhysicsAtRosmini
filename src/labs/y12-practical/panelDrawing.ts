import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';

export type Panel = { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number; readonly xMax: number; readonly yMax: number };
type Scale = Pick<Panel, 'xMax' | 'yMax'>;

/** drawRichText draws a text starting with a zero-width space as it is. */
export const PLAIN = '​';
export const NARROW_PX = 640;

/** The raw graph on the left (on top when narrow) and the transformed graph beside it. */
export const splitPanels = (width: number, height: number, leftMargin: number, raw: Scale, straight: Scale): { readonly raw: Panel; readonly straight: Panel } => {
  if (width < NARROW_PX) {
    const split = Math.round(height / 2) + 4;

    return {
      raw: { x0: leftMargin, x1: width - 14, y0: 26, y1: split - 34, ...raw },
      straight: { x0: leftMargin, x1: width - 14, y0: split + 26, y1: height - 34, ...straight },
    };
  }

  const mid = width / 2;

  return {
    raw: { x0: leftMargin, x1: mid - 18, y0: 26, y1: height - 36, ...raw },
    straight: { x0: mid + 40, x1: width - 14, y0: 26, y1: height - 36, ...straight },
  };
};

export const panelX = (panel: Panel, value: number) => panel.x0 + (value / panel.xMax) * (panel.x1 - panel.x0);
export const panelY = (panel: Panel, value: number) => panel.y1 - (value / panel.yMax) * (panel.y1 - panel.y0);
export const isInside = (panel: Panel, x: number, y: number) => x >= panel.x0 && x <= panel.x1 && y >= panel.y0 && y <= panel.y1;

export const drawPanelAxes = (context: CanvasRenderingContext2D, panel: Panel, title: string, xLabel: string) => {
  context.strokeStyle = palette.axis;
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(panel.x0, panel.y0);
  context.lineTo(panel.x0, panel.y1);
  context.lineTo(panel.x1, panel.y1);
  context.stroke();
  drawRichText(context, `${PLAIN}${title}`, panel.x0, panel.y0 - 10, palette.ink, 11);
  drawRichText(context, xLabel, panel.x1, panel.y1 + 24, palette.muted, 10, 'right');
};

export const drawDot = (context: CanvasRenderingContext2D, x: number, y: number, radius: number, filled: boolean) => {
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fillStyle = filled ? palette.cyan : palette.background;
  context.fill();
  context.strokeStyle = palette.cyan;
  context.lineWidth = 2;
  context.stroke();
};
