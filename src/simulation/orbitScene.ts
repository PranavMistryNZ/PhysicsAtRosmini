export type Vec3 = readonly [number, number, number];

/** Where the camera looks from: yaw turns about the vertical axis, pitch tilts up or down. */
export type OrbitAngles = { readonly yaw: number; readonly pitch: number };

/** A camera the user can drag round, easing towards a preset view when one is picked. */
export type Orbit = { yaw: number; pitch: number; goalYaw: number | undefined; goalPitch: number | undefined };

export type Camera = { readonly project: (x: number, y: number, z: number) => readonly [number, number] };

/** [xMin, xMax, yMin, yMax, zMin, zMax] of the scene, in scene units. */
export type SceneBox = readonly [number, number, number, number, number, number];

const EASE = 0.16;
const EASE_DONE = 0.002;
const DRAG_RADIANS_PER_PIXEL = 0.009;
const EDGE_PAD = 26;
const MAX_RIGHT_PAD = 88;
const RIGHT_PAD_SHARE = 0.12;
const MAX_SCALE_SHARE = 0.34;
const MIN_SPAN = 1e-3;
const TAU = 2 * Math.PI;

const clampTo = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

/** An orthographic camera that fits `box` inside the canvas, leaving room on the right for labels. */
export const makeCamera = ({ yaw, pitch }: OrbitAngles, width: number, height: number, box: SceneBox): Camera => {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const screenX = (X: number, Z: number) => X * cy + Z * sy;
  const screenY = (X: number, Y: number, Z: number) => Y * cp - (-X * sy + Z * cy) * sp;

  const [bx0, bx1, by0, by1, bz0, bz1] = box;
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  for (const X of [bx0, bx1])
    for (const Y of [by0, by1])
      for (const Z of [bz0, bz1]) {
        x0 = Math.min(x0, screenX(X, Z));
        x1 = Math.max(x1, screenX(X, Z));
        y0 = Math.min(y0, screenY(X, Y, Z));
        y1 = Math.max(y1, screenY(X, Y, Z));
      }

  const padRight = Math.min(MAX_RIGHT_PAD, width * RIGHT_PAD_SHARE);
  const fitWidth = (width - EDGE_PAD - padRight) / Math.max(x1 - x0, MIN_SPAN);
  const fitHeight = (height - 2 * EDGE_PAD) / Math.max(y1 - y0, MIN_SPAN);
  const scale = Math.min(fitWidth, fitHeight, height * MAX_SCALE_SHARE);
  const ox = (width - padRight + EDGE_PAD) / 2 - ((x0 + x1) / 2) * scale;
  const oy = height / 2 + ((y0 + y1) / 2) * scale;

  return { project: (X, Y, Z) => [ox + screenX(X, Z) * scale, oy - screenY(X, Y, Z) * scale] };
};

/** Unit vector from the scene toward the viewer, for the same yaw and pitch makeCamera uses. */
export const towardViewer = ({ yaw, pitch }: OrbitAngles): Vec3 => [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];

export const polyline = (context: CanvasRenderingContext2D, camera: Camera, points: readonly Vec3[], color: string, width: number, alpha = 1, close = false) => {
  if (points.length < 2) return;

  context.save();
  context.globalAlpha = alpha;
  context.strokeStyle = color;
  context.lineWidth = width;
  context.lineJoin = 'round';
  context.beginPath();
  points.forEach(([x, y, z], i) => {
    const [sx, sy] = camera.project(x, y, z);
    if (i) context.lineTo(sx, sy);
    else context.moveTo(sx, sy);
  });
  if (close) context.closePath();
  context.stroke();
  context.restore();
};

/** A filled dot at a scene point. Returns where it landed on the canvas, for hit tests. */
export const spot = (context: CanvasRenderingContext2D, camera: Camera, point: Vec3, radius: number, color: string, alpha = 1) => {
  const [sx, sy] = camera.project(...point);
  context.save();
  context.globalAlpha = alpha;
  context.fillStyle = color;
  context.beginPath();
  context.arc(sx, sy, radius, 0, TAU);
  context.fill();
  context.restore();

  return [sx, sy] as const;
};

export const aimOrbit = (orbit: Orbit, { yaw, pitch }: OrbitAngles) => {
  orbit.goalYaw = yaw;
  orbit.goalPitch = pitch;
};

/** Moves the camera a step towards the view it is aimed at. */
export const easeOrbit = (orbit: Orbit) => {
  if (orbit.goalYaw === undefined || orbit.goalPitch === undefined) return;

  orbit.yaw += (orbit.goalYaw - orbit.yaw) * EASE;
  orbit.pitch += (orbit.goalPitch - orbit.pitch) * EASE;
  if (Math.abs(orbit.goalYaw - orbit.yaw) < EASE_DONE && Math.abs(orbit.goalPitch - orbit.pitch) < EASE_DONE) {
    orbit.yaw = orbit.goalYaw;
    orbit.pitch = orbit.goalPitch;
    orbit.goalYaw = undefined;
    orbit.goalPitch = undefined;
  }
};

/** Turns the camera by a drag of (dx, dy) pixels, dropping any view it was easing towards. */
export const dragOrbit = (orbit: Orbit, dx: number, dy: number) => {
  orbit.yaw = clampTo(orbit.yaw + dx * DRAG_RADIANS_PER_PIXEL, -Math.PI, Math.PI);
  orbit.pitch = clampTo(orbit.pitch + dy * DRAG_RADIANS_PER_PIXEL, -Math.PI / 2, Math.PI / 2);
  orbit.goalYaw = undefined;
  orbit.goalPitch = undefined;
};

/** The preset view closest to the camera, if one is within `maxDistance` radians (yaw plus pitch). */
export const nearestView = <Name extends string>(orbit: OrbitAngles, views: Readonly<Record<Name, OrbitAngles>>, maxDistance: number): Name | undefined =>
  (Object.entries(views) as [Name, OrbitAngles][])
    .map(([name, view]) => ({ name, distance: Math.abs(view.yaw - orbit.yaw) + Math.abs(view.pitch - orbit.pitch) }))
    .filter(({ distance }) => distance < maxDistance)
    .toSorted((a, b) => a.distance - b.distance)[0]?.name;
