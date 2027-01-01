import { arrow, clear, line, type Point } from '../../simulation/drawing';
import { palette } from '../../simulation/palette';
import { drawRichText, drawRichTextOnBackdrop, plain } from '../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { FIELD_DIRECTION, type CoilSide } from './coil';
import { currentColor, drawWireSymbol } from './drawCoil';
import { drawHand } from './drawHand';
import { palmCentre } from './figures/handFaces';
import { cross, SLAP_VIEW, turnView, type Vector3 } from './figures/slapRule';

export type CoilHandPanelProps = {
  readonly side: CoilSide;
  readonly thumb: Vector3 | undefined;
  readonly thumbLabel: string;
  readonly palmLabel: string;
};

const LABEL_BACKDROP = 'rgba(7, 11, 23, 0.84)';
const KEY_CIRCLE_R = 14;
const KEY_FIELD_HALF_SPAN = 64;
const WIDE_HAND_SCALE = 0.95;
const NARROW_HAND_SCALE = 0.56;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const normalize2d = (dx: number, dy: number): Point => {
  const length = Math.hypot(dx, dy);

  return length > 0 ? [dx / length, dy / length] : [1, 0];
};

const project = (origin: Point, direction: Vector3, length: number): Point => {
  const [vx, vy] = turnView(direction, SLAP_VIEW.yaw, SLAP_VIEW.pitch);

  return [origin[0] + vx * length, origin[1] - vy * length];
};

const plusEndLabel = (side: CoilSide, zCurrent: number) => {
  const plusCorner = side === 'AB' ? (zCurrent > 0 ? 'A' : 'B') : zCurrent > 0 ? 'D' : 'C';
  const sense = zCurrent > 0 ? 'out of page' : 'into page';

  return `+ pushed to ${plusCorner} (${sense})`;
};

export const CoilHandPanel = ({ side, thumb, thumbLabel, palmLabel }: CoilHandPanelProps) => {
  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    drawRichText(context, plain(`Right-hand slap rule on side ${side}`), 14, 22, palette.ink, 13);

    if (!thumb) {
      drawRichText(context, plain('No movement across the field: no force on the charges'), width / 2, height / 2 + 8, palette.muted, 13, 'center', 'middle');
      return;
    }

    const isNarrow = width < NARROW_WIDTH_PX;
    const handSize = height * (isNarrow ? NARROW_HAND_SCALE : WIDE_HAND_SCALE);
    const handOrigin: Point = isNarrow ? [width * 0.54, 108] : [width * 0.34, height * 0.57];
    const handBox = isNarrow ? { x: 0, y: 26, width, height: 154 } : { x: 0, y: 24, width: width * 0.62, height: height - 24 };

    const palmDir = cross(thumb, FIELD_DIRECTION);
    const isMotor = Math.abs(thumb[2]) > 0.5;
    const zCurrent = isMotor ? thumb[2] : palmDir[2];
    // The wire's dot or cross colour goes on whichever arrow runs along the wire: the thumb (current) for a motor, the palm (+ charges pushed) for a generator.
    const thumbColor = isMotor ? currentColor(zCurrent) : palette.yellow;
    const palmColor = isMotor ? palette.red : currentColor(zCurrent);

    drawHand(context, { fingers: FIELD_DIRECTION, thumb }, handOrigin, handSize);

    const [px, py] = palmCentre(FIELD_DIRECTION, thumb, SLAP_VIEW.yaw, SLAP_VIEW.pitch);
    const palmOrigin: Point = [handOrigin[0] + px * handSize, handOrigin[1] - py * handSize];

    const labelledArrow = (direction: Vector3, lengthPx: number, color: string, label: string) => {
      const tip = project(palmOrigin, direction, lengthPx);
      arrow(context, palmOrigin[0], palmOrigin[1], tip[0], tip[1], color, 2.8, 10);

      const [dx, dy] = normalize2d(tip[0] - palmOrigin[0], tip[1] - palmOrigin[1]);
      const align = dx < -0.25 ? 'right' : dx > 0.25 ? 'left' : 'center';
      const padLeft = align === 'right' ? 118 : align === 'center' ? 68 : 12;
      const padRight = align === 'left' ? 118 : align === 'center' ? 68 : 12;
      const lx = clamp(tip[0] + dx * 12, handBox.x + padLeft, handBox.x + handBox.width - padRight);
      const ly = clamp(tip[1] + dy * 12, handBox.y + 10, handBox.y + handBox.height - 12);
      drawRichTextOnBackdrop(context, plain(label), lx, ly + 4, color, 12, LABEL_BACKDROP, align);
    };

    labelledArrow(FIELD_DIRECTION, handSize * 0.54, palette.cyan, 'Fingers: B');
    labelledArrow(thumb, handSize * 0.44, thumbColor, thumbLabel);
    labelledArrow(palmDir, handSize * 0.44, palmColor, palmLabel);

    // Small end-on key on the right when wide, or below when narrow, matching the end-on view colours.
    if (isNarrow) line(context, 0, 182, width, 182, palette.grid, 1);
    else line(context, width * 0.63, 14, width * 0.63, height - 14, palette.grid, 1);

    const keyX = isNarrow ? width * 0.5 : width * 0.81;
    const keyY = isNarrow ? 222 : height * 0.53;
    const keyTitleX = isNarrow ? 14 : width * 0.66;
    const keyTitleY = isNarrow ? 198 : 22;
    drawRichText(context, plain('End-on match'), keyTitleX, keyTitleY, palette.muted, 11);

    // B is a field line right across the gap, drawn first so the wire sits in it, like the end-on view; F starts at the wire because it acts on the wire.
    const fieldRight = keyX + KEY_FIELD_HALF_SPAN;
    const fieldLeft = keyX - KEY_FIELD_HALF_SPAN;
    arrow(context, fieldRight, keyY, fieldLeft, keyY, palette.cyan, 1.8, 8);
    drawRichText(context, 'B', fieldLeft + 10, keyY - 12, palette.cyan, 12, 'center', 'middle');

    drawWireSymbol(context, [keyX, keyY], zCurrent, KEY_CIRCLE_R);

    if (isMotor) {
      const fy = -palmDir[1];
      const startY = keyY + fy * KEY_CIRCLE_R;
      const endY = keyY + fy * (KEY_CIRCLE_R + 30);
      arrow(context, keyX, startY, keyX, endY, palette.red, 2.8, 9);
      drawRichText(context, 'F', keyX + 14, (startY + endY) / 2, palette.red, 12, 'left', 'middle');
      return;
    }

    drawRichText(context, plain(plusEndLabel(side, zCurrent)), keyX, keyY + KEY_CIRCLE_R + 20, palmColor, 11, 'center', 'middle');
  };

  return (
    <SimulationCanvas
      label={`Right-hand slap rule on side ${side}${thumb ? '' : ': no movement across the field'}`}
      height={{ wide: 260, narrow: 280 }}
      onDraw={draw}
    />
  );
};
