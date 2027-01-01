import { arrow, line, type Point } from '../../simulation/drawing';
import { palette } from '../../simulation/palette';
import { drawRichText, drawRichTextOnBackdrop, plain } from '../../simulation/richText';
import { TEACHING_MINUS_COLOR, TEACHING_PLUS_COLOR } from './circuitStyle';
import { coilCorners, sideCurrent, type CoilCorner, type CoilSide, type Connector } from './coil';
import { SLAP_VIEW, turnView, type Vector3 } from './figures/slapRule';

export const CURRENT_OUT_COLOR = palette.green;
export const CURRENT_IN_COLOR = palette.pink;

export type CoilView = { readonly x: number; readonly y: number; readonly width: number; readonly height: number };

export type CoilPicture = {
  readonly angle: number;
  readonly connector: Connector;
  /** Current sense, or 0 for no current (generator coil standing still, or no circuit). */
  readonly currentSign: 1 | -1 | 0;
  /** Arrow drawn on each side: the force (motor) or the velocity (generator). */
  readonly sideArrows: Record<CoilSide, Vector3 | undefined>;
  readonly sideArrowKind: 'force' | 'velocity';
  /** Side shown in the hand panel above, highlighted with a faint ring in the end-on view. */
  readonly handSide?: CoilSide;
  /** + and - marks at the ends of each side (generator), keyed by side: the end the + charges are pushed to. */
  readonly chargeEnds?: Record<CoilSide, Vector3 | undefined>;
  /** What the brushes connect to: a supply (motor) or a bulb glowing 0..1 (generator). */
  readonly circuit: CoilCircuit;
  /** Ring and name the commutator or slip rings; off where the figure numbers every part itself. */
  readonly isConnectorLabelled: boolean;
};

export type CoilCircuit = { readonly kind: 'dc' } | { readonly kind: 'ac' } | { readonly kind: 'bulb'; readonly glow: number };

const COIL_HALF_WIDTH = 0.7;
const COIL_HALF_LENGTH = 0.82;
const POLE_FACE_RADIUS = 0.92;
const POLE_OUTER_X = 1.38;
const POLE_HALF_Y = 0.66;
const POLE_HALF_Z = 0.76;
const POLE_ARC_STEPS = 16;
const POLE_ARC_HALF_ANGLE = Math.asin(POLE_HALF_Y / POLE_FACE_RADIUS);
/** Gap in pixels between the coil's circle and the curved pole faces in the end-on view. */
const END_ON_POLE_GAP = 24;
const END_ON_POLE_THICKNESS = 30;
const RING_RADIUS = 0.16;
const SPLIT_GAP_RAD = 0.24;
const SPLIT_RING_Z = COIL_HALF_LENGTH + 0.28;
const SLIP_RING_A_Z = COIL_HALF_LENGTH + 0.22;
const SLIP_RING_D_Z = COIL_HALF_LENGTH + 0.44;
const RING_STEPS = 24;
const CIRCUIT_Y = -0.62;
const CIRCUIT_Z_BEYOND_BRUSHES = 0.26;
const WIRE_CIRCLE_R = 13;
const END_ON_TITLE_HEIGHT = 28;
const END_ON_BOTTOM_PAD = 18;
const LABEL_BACKDROP = 'rgba(7, 11, 23, 0.84)';
const HIGHLIGHT_RING_COLOR = 'rgba(233, 237, 248, 0.42)';

const FIELD_ROWS: readonly (readonly [number, number])[] = [
  [-0.5, -0.36],
  [0.5, -0.36],
  [-0.5, 0.36],
  [0.5, 0.36],
];

type RenderItem = { readonly depth: number; readonly render: () => void };

export const currentColor = (zCurrent: number) => {
  if (zCurrent > 0) return CURRENT_OUT_COLOR;
  if (zCurrent < 0) return CURRENT_IN_COLOR;
  return palette.ink;
};

/** Draws a wire circle with a filled dot (+z), cross (-z), or blank (0), shared by the end-on view and hand panel key. */
export const drawWireSymbol = (context: CanvasRenderingContext2D, [x, y]: Point, zCurrent: number, radius = WIRE_CIRCLE_R) => {
  const color = currentColor(zCurrent);
  context.fillStyle = palette.background;
  context.strokeStyle = color;
  context.lineWidth = 2.6;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
  context.stroke();

  if (zCurrent > 0) {
    context.fillStyle = CURRENT_OUT_COLOR;
    context.beginPath();
    context.arc(x, y, Math.max(3.5, radius * 0.34), 0, Math.PI * 2);
    context.fill();
  } else if (zCurrent < 0) {
    const arm = radius * 0.46;
    line(context, x - arm, y - arm, x + arm, y + arm, CURRENT_IN_COLOR, 2.5);
    line(context, x + arm, y - arm, x - arm, y + arm, CURRENT_IN_COLOR, 2.5);
  }
};

const normalize2d = (dx: number, dy: number): Point => {
  const length = Math.hypot(dx, dy);

  return length > 0 ? [dx / length, dy / length] : [1, 0];
};

const project3d = (origin: Point, unitPx: number) => ({
  toScreen: (point: Vector3): Point => {
    const [vx, vy] = turnView(point, SLAP_VIEW.yaw, SLAP_VIEW.pitch);

    return [origin[0] + vx * unitPx, origin[1] - vy * unitPx];
  },
  depthOf: (point: Vector3) => turnView(point, SLAP_VIEW.yaw, SLAP_VIEW.pitch)[2],
});

const coilProjection = (view: CoilView) => {
  const unitPx = Math.min(view.width / 3.9, (view.height - 46) / 2.75);
  const origin: Point = [view.x + view.width * 0.53, view.y + 24 + (view.height - 32) * 0.46];

  return project3d(origin, unitPx);
};

const strokePolyline = (context: CanvasRenderingContext2D, points: readonly Point[], color: string, width: number, dash: number[] = []) => {
  if (points.length < 2) return;

  context.strokeStyle = color;
  context.lineWidth = width;
  context.lineJoin = 'round';
  context.lineCap = 'round';
  context.setLineDash(dash);
  context.beginPath();
  points.forEach(([px, py], index) => (index ? context.lineTo(px, py) : context.moveTo(px, py)));
  context.stroke();
  context.setLineDash([]);
};

/** Inner face points of a pole at depth z: an arc round the axle, concave towards the coil, as exam diagrams draw the pole pieces. */
const poleFaceArc = (side: 1 | -1, z: number): Vector3[] =>
  Array.from({ length: POLE_ARC_STEPS + 1 }, (_, i) => {
    const theta = -POLE_ARC_HALF_ANGLE + (2 * POLE_ARC_HALF_ANGLE * i) / POLE_ARC_STEPS;

    return [side * POLE_FACE_RADIUS * Math.cos(theta), POLE_FACE_RADIUS * Math.sin(theta), z];
  });

const fillPolygon = (context: CanvasRenderingContext2D, points: readonly Point[], fill: string) => {
  context.beginPath();
  points.forEach(([px, py], index) => (index ? context.lineTo(px, py) : context.moveTo(px, py)));
  context.closePath();
  context.fillStyle = fill;
  context.fill();
  context.strokeStyle = palette.frameBorder;
  context.lineWidth = 1.5;
  context.stroke();
};

const drawPole3d = (context: CanvasRenderingContext2D, label: 'N' | 'S', toScreen: (p: Vector3) => Point) => {
  const side = label === 'N' ? 1 : -1;
  const fill = label === 'N' ? 'rgba(255, 138, 122, 0.08)' : 'rgba(120, 217, 247, 0.08)';
  const outerX = side * POLE_OUTER_X;
  const section = (z: number): Vector3[] => [...poleFaceArc(side, z), [outerX, POLE_HALF_Y, z], [outerX, -POLE_HALF_Y, z]];
  const front = section(POLE_HALF_Z);
  const back = section(-POLE_HALF_Z);

  fillPolygon(context, back.map(toScreen), fill);
  fillPolygon(context, [...poleFaceArc(side, POLE_HALF_Z), ...poleFaceArc(side, -POLE_HALF_Z).reverse()].map(toScreen), fill);
  front.forEach((point, index) => {
    const [x1, y1] = toScreen(point);
    const [x2, y2] = toScreen(back[index]!);
    if (index === 0 || index >= POLE_ARC_STEPS) line(context, x1, y1, x2, y2, palette.frameBorder, 1.5);
  });
  fillPolygon(context, front.map(toScreen), fill);

  // The outer bottom corner of the front face stays clear of the coil at every angle.
  const [lx, ly] = toScreen([side * (POLE_OUTER_X - 0.16), -POLE_HALF_Y * 0.6, POLE_HALF_Z]);
  drawRichText(context, label, lx, ly, palette.ink, 15, 'center', 'middle');
};

const ringArcPoints = (
  z: number,
  radius: number,
  startAngle: number,
  endAngle: number,
  toScreen: (p: Vector3) => Point,
): readonly Point[] => {
  const points: Point[] = [];
  for (let i = 0; i <= RING_STEPS; i++) {
    const theta = startAngle + ((endAngle - startAngle) * i) / RING_STEPS;
    points.push(toScreen([radius * Math.cos(theta), radius * Math.sin(theta), z]));
  }
  return points;
};

const drawBrush = (context: CanvasRenderingContext2D, [x, y]: Point) => {
  context.fillStyle = palette.muted;
  context.strokeStyle = palette.ink;
  context.lineWidth = 1;
  context.fillRect(x - 4, y - 5, 8, 10);
  context.strokeRect(x - 4, y - 5, 8, 10);
};

const drawExternalCircuit = (
  context: CanvasRenderingContext2D,
  picture: CoilPicture,
  rightBrush: Vector3,
  leftBrush: Vector3,
  toScreen: (p: Vector3) => Point,
) => {
  const circuitY = CIRCUIT_Y;
  const circuitZ = (rightBrush[2] + leftBrush[2]) / 2 + CIRCUIT_Z_BEYOND_BRUSHES;
  const rightDrop: Vector3 = [0.42, circuitY, circuitZ];
  const leftDrop: Vector3 = [-0.42, circuitY, circuitZ];
  const rightGap: Vector3 = [0.09, circuitY, circuitZ];
  const leftGap: Vector3 = [-0.09, circuitY, circuitZ];

  const [rbx, rby] = toScreen(rightBrush);
  const [lbx, lby] = toScreen(leftBrush);
  const [rdx, rdy] = toScreen(rightDrop);
  const [ldx, ldy] = toScreen(leftDrop);
  const [rgx, rgy] = toScreen(rightGap);
  const [lgx, lgy] = toScreen(leftGap);

  strokePolyline(context, [[rbx, rby], [rdx, rdy], [rgx, rgy]], palette.muted, 2);
  strokePolyline(context, [[lbx, lby], [ldx, ldy], [lgx, lgy]], palette.muted, 2);

  const [cx, cy] = toScreen([0, circuitY, circuitZ]);
  const { circuit } = picture;
  if (circuit.kind === 'dc') {
    // Positive terminal on the right brush so current at angle 0 flows A -> B -> C -> D.
    line(context, rgx, rgy - 11, rgx, rgy + 11, palette.ink, 2);
    line(context, lgx, lgy - 6, lgx, lgy + 6, palette.ink, 3.5);
    drawRichText(context, '+', rgx + 8, rgy - 10, TEACHING_PLUS_COLOR, 12, 'center', 'middle');
    drawRichText(context, '−', lgx - 8, lgy - 10, TEACHING_MINUS_COLOR, 12, 'center', 'middle');
    drawRichText(context, 'DC supply', cx, cy + 18, palette.muted, 11, 'center', 'middle');
    return;
  }

  if (circuit.kind === 'ac') {
    const supplyR = 12;
    context.fillStyle = palette.background;
    context.strokeStyle = palette.ink;
    context.lineWidth = 1.8;
    context.beginPath();
    context.arc(cx, cy, supplyR, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    drawRichText(context, '~', cx, cy, palette.ink, 16, 'center', 'middle');
    drawRichText(context, 'AC supply', cx, cy + supplyR + 12, palette.muted, 11, 'center', 'middle');
    return;
  }

  const { glow } = circuit;
  const bulbR = 12;
  if (glow > 0.02) {
    context.fillStyle = `rgba(255, 200, 60, ${0.15 + 0.65 * glow})`;
    context.beginPath();
    context.arc(cx, cy, bulbR + 14 * glow, 0, Math.PI * 2);
    context.fill();
  }
  context.fillStyle = palette.background;
  context.strokeStyle = palette.ink;
  context.lineWidth = 1.8;
  context.beginPath();
  context.arc(cx, cy, bulbR, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  const crossR = bulbR * Math.SQRT1_2;
  line(context, cx - crossR, cy - crossR, cx + crossR, cy + crossR, palette.ink, 1.5);
  line(context, cx + crossR, cy - crossR, cx - crossR, cy + crossR, palette.ink, 1.5);
  drawRichText(context, 'bulb', cx, cy + bulbR + 12, palette.muted, 11, 'center', 'middle');
};

const drawConnector = (
  context: CanvasRenderingContext2D,
  picture: CoilPicture,
  corners: Record<CoilCorner, Vector3>,
  toScreen: (p: Vector3) => Point,
) => {
  const { angle, connector } = picture;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  if (connector === 'split') {
    const leadAPath: readonly Vector3[] = [
      corners.A,
      [RING_RADIUS * cos, RING_RADIUS * sin, COIL_HALF_LENGTH],
      [RING_RADIUS * cos, RING_RADIUS * sin, SPLIT_RING_Z],
    ];
    const leadDPath: readonly Vector3[] = [
      corners.D,
      [-RING_RADIUS * cos, -RING_RADIUS * sin, COIL_HALF_LENGTH],
      [-RING_RADIUS * cos, -RING_RADIUS * sin, SPLIT_RING_Z],
    ];
    strokePolyline(context, leadAPath.map(toScreen), palette.ink, 2.5);
    strokePolyline(context, leadDPath.map(toScreen), palette.muted, 2.5);

    const halfA = ringArcPoints(SPLIT_RING_Z, RING_RADIUS, angle - Math.PI / 2 + SPLIT_GAP_RAD, angle + Math.PI / 2 - SPLIT_GAP_RAD, toScreen);
    const halfD = ringArcPoints(SPLIT_RING_Z, RING_RADIUS, angle + Math.PI / 2 + SPLIT_GAP_RAD, angle + (3 * Math.PI) / 2 - SPLIT_GAP_RAD, toScreen);
    strokePolyline(context, halfA, palette.ink, 4);
    strokePolyline(context, halfD, palette.muted, 4);

    const rightBrush: Vector3 = [RING_RADIUS, 0, SPLIT_RING_Z];
    const leftBrush: Vector3 = [-RING_RADIUS, 0, SPLIT_RING_Z];
    drawBrush(context, toScreen(rightBrush));
    drawBrush(context, toScreen(leftBrush));
    drawExternalCircuit(context, picture, rightBrush, leftBrush, toScreen);
    return;
  }

  const leadAPath: readonly Vector3[] = [
    corners.A,
    [RING_RADIUS * cos, RING_RADIUS * sin, COIL_HALF_LENGTH],
    [RING_RADIUS * cos, RING_RADIUS * sin, SLIP_RING_A_Z],
  ];
  const leadDPath: readonly Vector3[] = [
    corners.D,
    [-RING_RADIUS * 0.52 * cos, -RING_RADIUS * 0.52 * sin, COIL_HALF_LENGTH],
    [-RING_RADIUS * 0.52 * cos, -RING_RADIUS * 0.52 * sin, SLIP_RING_A_Z],
    [-RING_RADIUS * cos, -RING_RADIUS * sin, SLIP_RING_D_Z],
  ];

  strokePolyline(context, leadAPath.map(toScreen), palette.ink, 2.5);
  strokePolyline(context, leadDPath.map(toScreen), palette.muted, 2.5);

  strokePolyline(context, ringArcPoints(SLIP_RING_A_Z, RING_RADIUS, 0, Math.PI * 2, toScreen), palette.ink, 3.5);
  strokePolyline(context, ringArcPoints(SLIP_RING_D_Z, RING_RADIUS, 0, Math.PI * 2, toScreen), palette.muted, 3.5);

  const rightBrush: Vector3 = [RING_RADIUS, 0, SLIP_RING_A_Z];
  const leftBrush: Vector3 = [-RING_RADIUS, 0, SLIP_RING_D_Z];
  drawBrush(context, toScreen(rightBrush));
  drawBrush(context, toScreen(leftBrush));
  drawExternalCircuit(context, picture, rightBrush, leftBrush, toScreen);
};

const CONNECTOR_NAMES: Record<Connector, string> = { split: 'Split-ring commutator', slip: 'Slip rings' };

/** Ring round the commutator or slip rings with a named callout, so students can find the part the text talks about. */
const labelConnector = (context: CanvasRenderingContext2D, connector: Connector, toScreen: (p: Vector3) => Point) => {
  const ringZ = connector === 'split' ? SPLIT_RING_Z : (SLIP_RING_A_Z + SLIP_RING_D_Z) / 2;
  const [cx, cy] = toScreen([0, 0, ringZ]);
  const [ex] = toScreen([RING_RADIUS * 2.2, 0, ringZ]);
  const ringPx = Math.abs(ex - cx);

  context.save();
  context.setLineDash([4, 3]);
  context.strokeStyle = palette.violet;
  context.lineWidth = 1.6;
  context.beginPath();
  context.arc(cx, cy, ringPx, 0, Math.PI * 2);
  context.stroke();
  context.restore();

  const edge: Point = [cx - ringPx * Math.SQRT1_2, cy + ringPx * Math.SQRT1_2];
  const labelX = edge[0] - ringPx * 0.9;
  const labelY = edge[1] + ringPx * 1.3;
  line(context, edge[0], edge[1], labelX, labelY - 6, palette.violet, 1.4);
  drawRichTextOnBackdrop(context, plain(CONNECTOR_NAMES[connector]), labelX, labelY + 6, palette.violet, 12, LABEL_BACKDROP, 'right');
  drawRichText(context, plain('brushes press on it'), labelX, labelY + 22, palette.muted, 10, 'right', 'middle');
};

export type MotorPart = 'magnets' | 'coil' | 'axle' | 'commutator' | 'brushes' | 'supply';

/** Where each part of a split-ring DC motor sits in the 3D view, for numbered callouts. */
export const motorPartPoints = (view: CoilView, angle: number): Record<MotorPart, readonly Point[]> => {
  const { toScreen } = coilProjection(view);
  const { A } = coilCorners(angle, COIL_HALF_WIDTH, COIL_HALF_LENGTH);

  return {
    magnets: [toScreen([-POLE_OUTER_X, 0, POLE_HALF_Z]), toScreen([POLE_OUTER_X, 0, POLE_HALF_Z])],
    coil: [toScreen([A[0], A[1], A[2] * 0.4])],
    axle: [toScreen([0, 0, -0.3])],
    commutator: [toScreen([0, RING_RADIUS, SPLIT_RING_Z])],
    brushes: [toScreen([RING_RADIUS, 0, SPLIT_RING_Z])],
    supply: [toScreen([0, CIRCUIT_Y, SPLIT_RING_Z + CIRCUIT_Z_BEYOND_BRUSHES])],
  };
};

export const drawCoil3d = (context: CanvasRenderingContext2D, view: CoilView, picture: CoilPicture) => {
  const { toScreen, depthOf } = coilProjection(view);
  const corners = coilCorners(picture.angle, COIL_HALF_WIDTH, COIL_HALF_LENGTH);
  const arrowColor = picture.sideArrowKind === 'force' ? palette.red : palette.yellow;
  const arrowTag = picture.sideArrowKind === 'force' ? 'F' : 'v';

  drawPole3d(context, 'S', toScreen);

  const items: RenderItem[] = [];

  for (const [fy, fz] of FIELD_ROWS) {
    const faceX = Math.sqrt(POLE_FACE_RADIUS ** 2 - fy ** 2);
    const start: Vector3 = [faceX, fy, fz];
    const end: Vector3 = [-faceX, fy, fz];
    items.push({
      depth: depthOf([0, fy, fz]),
      render: () => {
        const [x1, y1] = toScreen(start);
        const [x2, y2] = toScreen(end);
        arrow(context, x1, y1, x2, y2, palette.cyan, 1.8, 8);
      },
    });
  }

  // Split axle along z so closer coil parts cover the far axle.
  const axleStops = [-COIL_HALF_LENGTH - 0.34, -0.3, 0.3, COIL_HALF_LENGTH + 0.48] as const;
  for (let i = 0; i < axleStops.length - 1; i++) {
    const z1 = axleStops[i]!;
    const z2 = axleStops[i + 1]!;
    items.push({
      depth: depthOf([0, 0, (z1 + z2) / 2]),
      render: () => {
        const [x1, y1] = toScreen([0, 0, z1]);
        const [x2, y2] = toScreen([0, 0, z2]);
        line(context, x1, y1, x2, y2, palette.grey, 1.6, [5, 4]);
      },
    });
  }

  const segments: readonly (readonly [CoilCorner, CoilCorner, CoilSide | undefined])[] = [
    ['A', 'B', 'AB'],
    ['B', 'C', undefined],
    ['C', 'D', 'CD'],
  ];

  for (const [from, to, side] of segments) {
    const p1 = corners[from];
    const p2 = corners[to];
    const mid: Vector3 = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, (p1[2] + p2[2]) / 2];

    items.push({
      depth: depthOf(mid),
      render: () => {
        const zCur = side && picture.currentSign !== 0 ? sideCurrent(side, picture.currentSign)[2] : 0;
        const sideColor = currentColor(zCur);
        const [x1, y1] = toScreen(p1);
        const [x2, y2] = toScreen(p2);
        line(context, x1, y1, x2, y2, sideColor, side ? 4 : 3.5);

        if (!side) return;

        if (zCur !== 0) {
          const curStart: Vector3 = [mid[0], mid[1], COIL_HALF_LENGTH * 0.28 - zCur * 0.16];
          const curEnd: Vector3 = [mid[0], mid[1], COIL_HALF_LENGTH * 0.28 + zCur * 0.16];
          const [cx1, cy1] = toScreen(curStart);
          const [cx2, cy2] = toScreen(curEnd);
          arrow(context, cx1, cy1, cx2, cy2, sideColor, 3.2, 10);
        }

        const sideVec = picture.sideArrows[side];
        if (sideVec) {
          const anchor: Vector3 = [mid[0], mid[1], -COIL_HALF_LENGTH * 0.3];
          const tip: Vector3 = [anchor[0] + sideVec[0] * 0.4, anchor[1] + sideVec[1] * 0.4, anchor[2] + sideVec[2] * 0.4];
          const [ax1, ay1] = toScreen(anchor);
          const [ax2, ay2] = toScreen(tip);
          arrow(context, ax1, ay1, ax2, ay2, arrowColor, 3, 9);
          const [dx, dy] = normalize2d(ax2 - ax1, ay2 - ay1);
          drawRichText(context, arrowTag, ax2 + dx * 11, ay2 + dy * 11, arrowColor, 12, 'center', 'middle');
        }
      },
    });
  }

  items.sort((a, b) => a.depth - b.depth).forEach((item) => item.render());

  const [bx, by] = toScreen([-0.25, 0.56, -0.36]);
  drawRichText(context, 'B', bx, by - 14, palette.cyan, 13, 'center', 'middle');

  drawPole3d(context, 'N', toScreen);

  drawConnector(context, picture, corners, toScreen);
  if (picture.isConnectorLabelled) labelConnector(context, picture.connector, toScreen);

  const centerScreen = toScreen([0, 0, 0]);
  for (const corner of ['A', 'B', 'C', 'D'] as const) {
    const cornerScreen = toScreen(corners[corner]);
    const [ox, oy] = normalize2d(cornerScreen[0] - centerScreen[0], cornerScreen[1] - centerScreen[1]);
    drawRichText(context, corner, cornerScreen[0] + ox * 15, cornerScreen[1] + oy * 15, palette.ink, 13, 'center', 'middle');
  }

  if (picture.chargeEnds) {
    for (const side of ['AB', 'CD'] as const) {
      const push = picture.chargeEnds[side];
      if (!push) continue;

      const xSide = side === 'AB' ? corners.A[0] : corners.C[0];
      const ySide = side === 'AB' ? corners.A[1] : corners.C[1];
      const plusZ = push[2] > 0 ? COIL_HALF_LENGTH * 0.72 : -COIL_HALF_LENGTH * 0.72;
      const minusZ = -plusZ;
      const [rx, ry] = normalize2d(toScreen([xSide, ySide, 0])[0] - centerScreen[0], toScreen([xSide, ySide, 0])[1] - centerScreen[1]);
      const [px, py] = toScreen([xSide, ySide, plusZ]);
      const [mx, my] = toScreen([xSide, ySide, minusZ]);

      drawRichText(context, '+', px + rx * 14, py + ry * 14, TEACHING_PLUS_COLOR, 15, 'center', 'middle');
      drawRichText(context, '−', mx + rx * 14, my + ry * 14, TEACHING_MINUS_COLOR, 15, 'center', 'middle');
    }
  }

  drawRichText(context, plain('3D view'), view.x + 12, view.y + 18, palette.muted, 12);
};

export const endOnCentre = (view: CoilView): Point => [
  view.x + view.width / 2,
  view.y + END_ON_TITLE_HEIGHT + (view.height - END_ON_TITLE_HEIGHT - END_ON_BOTTOM_PAD) / 2,
];

export const drawCoilEndOn = (context: CanvasRenderingContext2D, view: CoilView, picture: CoilPicture) => {
  const [cx, cy] = endOnCentre(view);
  const radius = Math.min(view.width * 0.25, (view.height - END_ON_TITLE_HEIGHT - END_ON_BOTTOM_PAD) * 0.28);
  const faceRadius = radius + END_ON_POLE_GAP;
  const poleHalfH = faceRadius * Math.sin(POLE_ARC_HALF_ANGLE);

  drawRichText(context, plain('End-on view (looking along the axle)'), view.x + 12, view.y + 18, palette.muted, 12);

  // Each pole is a block whose inner face is an arc round the axle, concave towards the coil.
  const drawPoleEndOn = (label: 'N' | 'S') => {
    const side = label === 'N' ? 1 : -1;
    const outerX = cx + side * (faceRadius + END_ON_POLE_THICKNESS);
    const faceStart = label === 'N' ? -POLE_ARC_HALF_ANGLE : Math.PI + POLE_ARC_HALF_ANGLE;
    const faceEnd = label === 'N' ? POLE_ARC_HALF_ANGLE : Math.PI - POLE_ARC_HALF_ANGLE;

    context.beginPath();
    context.moveTo(outerX, cy - poleHalfH);
    context.arc(cx, cy, faceRadius, faceStart, faceEnd, label === 'S');
    context.lineTo(outerX, cy + poleHalfH);
    context.closePath();
    context.fillStyle = label === 'N' ? 'rgba(255, 138, 122, 0.08)' : 'rgba(120, 217, 247, 0.08)';
    context.fill();
    context.strokeStyle = palette.frameBorder;
    context.lineWidth = 1.5;
    context.stroke();
    drawRichText(context, label, cx + side * (faceRadius + END_ON_POLE_THICKNESS / 2), cy, palette.ink, 14, 'center', 'middle');
  };
  drawPoleEndOn('S');
  drawPoleEndOn('N');

  for (const offset of [-0.55, 0, 0.55]) {
    const fy = offset * radius;
    const faceX = Math.sqrt(faceRadius ** 2 - fy ** 2);
    arrow(context, cx + faceX - 4, cy + fy, cx - faceX + 4, cy + fy, palette.cyan, 1.4, 7);
  }
  drawRichTextOnBackdrop(context, 'B', cx, cy - 0.55 * radius - 8, palette.cyan, 12, LABEL_BACKDROP, 'center');

  context.strokeStyle = palette.grid;
  context.lineWidth = 1;
  context.setLineDash([4, 4]);
  context.beginPath();
  context.arc(cx, cy, radius, 0, Math.PI * 2);
  context.stroke();
  context.setLineDash([]);

  const ux = Math.cos(picture.angle);
  const uy = -Math.sin(picture.angle);
  const posAB: Point = [cx + radius * ux, cy + radius * uy];
  const posCD: Point = [cx - radius * ux, cy - radius * uy];

  line(context, posCD[0], posCD[1], posAB[0], posAB[1], palette.ink, 3.5);
  context.fillStyle = palette.muted;
  context.beginPath();
  context.arc(cx, cy, 3.5, 0, Math.PI * 2);
  context.fill();

  const arrowColor = picture.sideArrowKind === 'force' ? palette.red : palette.yellow;
  const arrowTag = picture.sideArrowKind === 'force' ? 'F' : 'v';

  const drawSide = (side: CoilSide, pos: Point, radialX: number, radialY: number) => {
    if (picture.handSide === side) {
      context.strokeStyle = HIGHLIGHT_RING_COLOR;
      context.lineWidth = 1.8;
      context.beginPath();
      context.arc(pos[0], pos[1], WIRE_CIRCLE_R + 6, 0, Math.PI * 2);
      context.stroke();
    }

    const zCur = picture.currentSign === 0 ? 0 : sideCurrent(side, picture.currentSign)[2];
    drawWireSymbol(context, pos, zCur, WIRE_CIRCLE_R);

    const vec = picture.sideArrows[side];
    let ax = 0;
    let ay = 0;
    if (vec) {
      [ax, ay] = normalize2d(vec[0], -vec[1]);
      const startX = pos[0] + ax * WIRE_CIRCLE_R;
      const startY = pos[1] + ay * WIRE_CIRCLE_R;
      const endX = pos[0] + ax * (WIRE_CIRCLE_R + 30);
      const endY = pos[1] + ay * (WIRE_CIRCLE_R + 30);
      arrow(context, startX, startY, endX, endY, arrowColor, 3, 9);
      drawRichText(context, arrowTag, endX + ax * 10, endY + ay * 10, arrowColor, 12, 'center', 'middle');
    }

    const crossUA = Math.abs(radialX * ay - radialY * ax);
    const dotUA = radialX * ax + radialY * ay;
    const [lx, ly] =
      vec && crossUA < 0.38 && dotUA > 0.3
        ? [-radialY, radialX]
        : normalize2d(radialX - 0.45 * ax, radialY - 0.45 * ay);
    drawRichText(context, side, pos[0] + lx * (WIRE_CIRCLE_R + 15), pos[1] + ly * (WIRE_CIRCLE_R + 15), palette.ink, 12, 'center', 'middle');
  };

  drawSide('AB', posAB, ux, uy);
  drawSide('CD', posCD, -ux, -uy);

  drawRichText(context, 'drag to turn the coil', cx, view.y + view.height - 8, palette.muted, 11, 'center');
};
