import { clear } from '../../../simulation/drawing';
import { drawRichText, type TextAlign } from '../../../simulation/richText';
import type { CanvasFrame } from '../../../simulation/SimulationCanvas';

export type Vec3 = readonly [number, number, number];
export type Box = { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number; readonly z0: number; readonly z1: number };
type StrokeOptions = { readonly alpha?: number; readonly dash?: number[]; readonly isClosed?: boolean; readonly fill?: string };
type TextOptions = { readonly alpha?: number; readonly size?: number; readonly align?: TextAlign; readonly dx?: number; readonly dy?: number };

export const VIEW_ORIENTATIONS = {
  circle: { yaw: 0, pitch: 0 },
  side: { yaw: Math.PI / 2, pitch: 0 },
  '3d': { yaw: 0.85, pitch: 0.36 },
} as const;
export type PresetView = keyof typeof VIEW_ORIENTATIONS;
export type ViewName = PresetView | 'free';

export const SCENE_COLORS = {
  grid: 'rgba(140,160,210,.14)',
  plane: 'rgba(120,150,220,.05)',
  axis: '#8c97b3',
  ink: '#e8edf6',
  muted: '#9aa6c0',
  circle: 'rgba(160,180,230,.25)',
  current: '#ffd76a',
  resistor: '#8fd694',
  inductor: '#78d9f7',
  capacitor: '#ff9eb5',
  supply: '#e9edf8',
} as const;

const TAU = Math.PI * 2;
const DRAG_SENSITIVITY = 0.009;
const MOVED_TO_ORBIT = 4;
const SNAP_DISTANCE = 0.35;
const EASE_ORIENTATION = 0.16;
const EASE_SCALE = 0.2;
const ORIENTATION_DONE = 0.002;
const CIRCLE_POINTS = 72;
const MARGIN = 26;
const MAX_MARGIN_RIGHT = 88;
const MAX_SCALE_OF_HEIGHT = 0.34;
const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

/** A small 3D projection onto a 2D canvas that the pointer can turn, with the drawing helpers of the phasor spiral. */
export class Scene3d {
  yaw: number = VIEW_ORIENTATIONS['3d'].yaw;
  pitch: number = VIEW_ORIENTATIONS['3d'].pitch;
  view: ViewName = '3d';
  /** Fades the labels on the third axis out when it points at the viewer. */
  axisVisibility = 1;
  /** Called when the view changes, including to 'free' while the pointer turns the scene. */
  onView: ((view: ViewName) => void) | undefined;

  private context!: CanvasRenderingContext2D;
  private width = 0;
  private goal: { yaw: number; pitch: number } | undefined;
  private scale = 0;
  private originX = 0;
  private originY = 0;
  private cosYaw = 1;
  private sinYaw = 0;
  private cosPitch = 1;
  private sinPitch = 0;
  private dragX = 0;
  private dragY = 0;
  private dragDistance = 0;
  private isDragging = false;

  setView = (view: PresetView) => {
    this.goal = { ...VIEW_ORIENTATIONS[view] };
    this.setViewName(view);
  };

  private setViewName = (view: ViewName) => {
    if (this.view === view) return;

    this.view = view;
    this.onView?.(view);
  };

  grab = (clientX: number, clientY: number) => {
    this.dragX = clientX;
    this.dragY = clientY;
    this.dragDistance = 0;
    this.isDragging = true;
  };

  drag = (clientX: number, clientY: number) => {
    if (!this.isDragging) return;

    const dx = clientX - this.dragX;
    const dy = clientY - this.dragY;
    this.dragX = clientX;
    this.dragY = clientY;
    this.dragDistance += Math.abs(dx) + Math.abs(dy);
    if (this.dragDistance <= MOVED_TO_ORBIT) return;

    this.yaw = clamp(this.yaw + dx * DRAG_SENSITIVITY, -Math.PI, Math.PI);
    this.pitch = clamp(this.pitch + dy * DRAG_SENSITIVITY, -Math.PI / 2, Math.PI / 2);
    this.goal = undefined;
    this.setViewName('free');
  };

  /** Lets go of the scene and snaps to a preset view if it was turned to near one. */
  release = () => {
    if (!this.isDragging) return;

    this.isDragging = false;
    if (this.dragDistance <= MOVED_TO_ORBIT + 1) return;

    let best: PresetView | undefined;
    let bestDistance = SNAP_DISTANCE;
    for (const [name, orientation] of Object.entries(VIEW_ORIENTATIONS) as [PresetView, { yaw: number; pitch: number }][]) {
      const distance = Math.abs(orientation.yaw - this.yaw) + Math.abs(orientation.pitch - this.pitch);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = name;
      }
    }
    if (best) this.setView(best);
  };

  /** Eases to the goal view, fits the box into the canvas and clears it. */
  begin = ({ context, width, height }: CanvasFrame, box: Box) => {
    this.context = context;
    this.width = width;
    if (this.goal) {
      this.yaw += (this.goal.yaw - this.yaw) * EASE_ORIENTATION;
      this.pitch += (this.goal.pitch - this.pitch) * EASE_ORIENTATION;
      if (Math.abs(this.goal.yaw - this.yaw) < ORIENTATION_DONE && Math.abs(this.goal.pitch - this.pitch) < ORIENTATION_DONE) {
        this.yaw = this.goal.yaw;
        this.pitch = this.goal.pitch;
        this.goal = undefined;
      }
    }
    this.cosYaw = Math.cos(this.yaw);
    this.sinYaw = Math.sin(this.yaw);
    this.cosPitch = Math.cos(this.pitch);
    this.sinPitch = Math.sin(this.pitch);
    this.axisVisibility = clamp(Math.max(Math.abs(this.sinYaw), Math.abs(this.sinPitch)) * 3 - 0.2, 0, 1);

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const x of [box.x0, box.x1]) {
      for (const y of [box.y0, box.y1]) {
        for (const z of [box.z0, box.z1]) {
          const screenX = x * this.cosYaw + z * this.sinYaw;
          const depth = -x * this.sinYaw + z * this.cosYaw;
          const screenY = y * this.cosPitch - depth * this.sinPitch;
          minX = Math.min(minX, screenX);
          maxX = Math.max(maxX, screenX);
          minY = Math.min(minY, screenY);
          maxY = Math.max(maxY, screenY);
        }
      }
    }
    const marginRight = Math.min(MAX_MARGIN_RIGHT, width * 0.12);
    const fit = Math.min((width - MARGIN - marginRight) / Math.max(maxX - minX, 1e-3), (height - 2 * MARGIN) / Math.max(maxY - minY, 1e-3), height * MAX_SCALE_OF_HEIGHT);
    const fitX = (width - marginRight + MARGIN) / 2 - ((minX + maxX) / 2) * fit;
    const fitY = height / 2 + ((minY + maxY) / 2) * fit;
    if (!this.scale) {
      this.scale = fit;
      this.originX = fitX;
      this.originY = fitY;
    } else {
      this.scale += (fit - this.scale) * EASE_SCALE;
      this.originX += (fitX - this.originX) * EASE_SCALE;
      this.originY += (fitY - this.originY) * EASE_SCALE;
    }
    clear(context, width, height);
  };

  /** Canvas x, canvas y and depth of a point in the scene. */
  project = ([x, y, z]: Vec3): Vec3 => {
    const screenX = x * this.cosYaw + z * this.sinYaw;
    const depth = -x * this.sinYaw + z * this.cosYaw;

    return [this.originX + screenX * this.scale, this.originY - (y * this.cosPitch - depth * this.sinPitch) * this.scale, y * this.sinPitch + depth * this.cosPitch];
  };

  path = (points: readonly Vec3[], color: string, width: number, { alpha = 1, dash, isClosed = false, fill }: StrokeOptions = {}) => {
    if (points.length < 2) return;

    const c = this.context;
    c.save();
    c.globalAlpha = alpha;
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    if (dash) c.setLineDash(dash);
    c.beginPath();
    points.forEach((point, index) => {
      const [x, y] = this.project(point);
      if (index) c.lineTo(x, y);
      else c.moveTo(x, y);
    });
    if (isClosed) c.closePath();
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    c.stroke();
    c.restore();
  };

  arrow = (from: Vec3, to: Vec3, color: string, width: number) => {
    const c = this.context;
    const [x1, y1] = this.project(from);
    const [x2, y2] = this.project(to);
    const length = Math.hypot(x2 - x1, y2 - y1);
    const head = Math.min(11 + width, length * 0.45);
    const ux = (x2 - x1) / (length || 1);
    const uy = (y2 - y1) / (length || 1);

    c.save();
    c.strokeStyle = color;
    c.fillStyle = color;
    c.lineWidth = width;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2 - ux * head * 0.7, y2 - uy * head * 0.7);
    c.stroke();
    if (length > 4) {
      c.beginPath();
      c.moveTo(x2, y2);
      c.lineTo(x2 - ux * head - uy * head * 0.45, y2 - uy * head + ux * head * 0.45);
      c.lineTo(x2 - ux * head + uy * head * 0.45, y2 - uy * head - ux * head * 0.45);
      c.closePath();
      c.fill();
    }
    c.restore();
  };

  circle = (z: number, radius: number, color: string, width: number, options?: StrokeOptions) => {
    const points: Vec3[] = [];
    for (let i = 0; i <= CIRCLE_POINTS; i++) {
      const angle = (i / CIRCLE_POINTS) * TAU;
      points.push([radius * Math.cos(angle), radius * Math.sin(angle), z]);
    }
    this.path(points, color, width, options);
  };

  text = (point: Vec3, text: string, color: string, { alpha = 1, size = 13, align = 'left', dx = 0, dy = 0 }: TextOptions = {}) => {
    const [x, y] = this.project(point);
    this.context.save();
    this.context.globalAlpha = alpha;
    drawRichText(this.context, text, x + dx, y + dy, color, size, align, 'middle');
    this.context.restore();
  };

  /** The wall and floor on the far side from the viewer, and with `grid` the plane across the axis. Returns the wall's x and the strength of each. */
  planes = (z0: number, z1: number, w: number, isShown: boolean, { grid = false, zs = [], ys = [-w * 0.66, w * 0.66] }: { grid?: boolean; zs?: readonly number[]; ys?: readonly number[] } = {}) => {
    const wallX = (this.sinYaw * this.cosPitch >= 0 ? 1 : -1) * w;
    const floorY = (this.sinPitch >= 0 ? -1 : 1) * w;
    const wallAlpha = clamp(Math.abs(this.sinYaw * this.cosPitch) * 2.2, 0, 1);
    const floorAlpha = clamp(Math.abs(this.sinPitch) * 2.2, 0, 1);
    const crossAlpha = clamp(Math.abs(this.cosYaw * this.cosPitch) * 2.2 - 0.5, 0, 1);
    const crossZ = this.cosYaw * this.cosPitch >= 0 ? z0 : z1;
    const gridLine = (a: Vec3, b: Vec3, alpha: number, width = 1) => this.path([a, b], SCENE_COLORS.grid, width, { alpha });
    const sheet = (corners: Vec3[], alpha: number) => this.path(corners, SCENE_COLORS.grid, 1, { isClosed: true, fill: SCENE_COLORS.plane, alpha });

    if (isShown || grid) {
      if (wallAlpha > 0.02) {
        sheet([[wallX, -w, z0], [wallX, w, z0], [wallX, w, z1], [wallX, -w, z1]], wallAlpha);
        zs.forEach((z) => gridLine([wallX, -w, z], [wallX, w, z], wallAlpha * 0.75));
        ys.forEach((y) => gridLine([wallX, y, z0], [wallX, y, z1], wallAlpha * 0.75));
        gridLine([wallX, 0, z0], [wallX, 0, z1], wallAlpha, 1.3);
      }
      if (floorAlpha > 0.02) {
        sheet([[-w, floorY, z0], [w, floorY, z0], [w, floorY, z1], [-w, floorY, z1]], floorAlpha);
        zs.forEach((z) => gridLine([-w, floorY, z], [w, floorY, z], floorAlpha * 0.75));
        ys.forEach((x) => gridLine([x, floorY, z0], [x, floorY, z1], floorAlpha * 0.75));
        gridLine([0, floorY, z0], [0, floorY, z1], floorAlpha, 1.3);
      }
      if (grid && crossAlpha > 0.02) {
        sheet([[-w, -w, crossZ], [w, -w, crossZ], [w, w, crossZ], [-w, w, crossZ]], crossAlpha);
        ys.forEach((v) => {
          gridLine([v, -w, crossZ], [v, w, crossZ], crossAlpha * 0.75);
          gridLine([-w, v, crossZ], [w, v, crossZ], crossAlpha * 0.75);
        });
        gridLine([0, -w, crossZ], [0, w, crossZ], crossAlpha, 1.3);
        gridLine([-w, 0, crossZ], [w, 0, crossZ], crossAlpha, 1.3);
      }
    }

    return { wallX, floorY, wallAlpha: isShown ? wallAlpha : 0, floorAlpha: isShown ? floorAlpha : 0 };
  };

  /** The time axis with its label, and the y axis and x axis across its start. */
  axes = (z0: number, z1: number, label: string, radius: number) => {
    const [x] = this.project([0, 0, z1]);
    this.context.font = '12px Arial';
    const labelWidth = this.context.measureText(label).width;
    this.arrow([0, 0, z0], [0, 0, z1], SCENE_COLORS.axis, 1.6);
    if (x + 8 + labelWidth < this.width - 4) this.text([0, 0, z1], label, SCENE_COLORS.muted, { alpha: this.axisVisibility, dx: 8, size: 12 });
    else this.text([0, 0, z1], label, SCENE_COLORS.muted, { alpha: this.axisVisibility, dx: -2, dy: -13, size: 12, align: 'right' });
    this.path([[0, -radius, z0], [0, radius, z0]], SCENE_COLORS.axis, 1.2, { alpha: 0.8 });
    this.text([0, radius, z0], 'y', SCENE_COLORS.muted, { dx: 6 });
    this.path([[-radius, 0, z0], [radius, 0, z0]], SCENE_COLORS.axis, 1, { alpha: 0.45 });
  };
}
