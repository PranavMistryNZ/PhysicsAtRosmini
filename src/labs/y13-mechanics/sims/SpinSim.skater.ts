import { ball } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { SKATER_MESH } from './SpinSim.skaterMesh';
import { MAX_REACH, MIN_REACH } from './spin';

/** Skater-frame point in metres: x to the skater's left, y up from the ice, z out of their chest. */
type Vec3 = readonly [number, number, number];
type Rgb = readonly [number, number, number];
type Capsule = { readonly from: Vec3; readonly to: Vec3; readonly radius: number; readonly color: string };
type Placed = { readonly near: number; readonly paint: () => void };
/** `near` grows toward the viewer. */
type ScreenPoint = { readonly x: number; readonly y: number; readonly near: number };

/** Sine of the angle the camera looks down at the ice; circles on the ice are squashed by this. */
export const VIEW_TILT = 0.28;
export const VIEW_UPRIGHT = Math.sqrt(1 - VIEW_TILT * VIEW_TILT);
/** The mesh stands on its soles; the blades lift it this far off the ice. */
const BLADE_LIFT = 0.03;
const UPPER_ARM = 0.3;
const FOREARM = 0.3;
const SHOULDER = { x: 0.2, y: 1.39 + BLADE_LIFT, z: -0.01 };
const HAND_HEIGHT = { out: 1.4, in: 1.28 };
/** Angle of the hand from straight ahead: the hands come round to the front of the chest as the arms come in. */
const HAND_ANGLE = { out: Math.PI / 2, in: 0.3 };
/** The way an elbow points when it bends: out to the side, a little down and back. */
const ELBOW_HINT: Vec3 = [1, -0.4, -0.6];
const FOOT_X = 0.17;
const COSTUME = '#4a7bd0';
const SKIN = '#e3c09a';
const BLADE = '#c9d2e6';
const HIGHLIGHT = 'rgba(255, 255, 255, 0.2)';
/** Mesh colours by height of a triangle's centre above the soles: boots, tights, costume, skin, then hair above them all. */
const BANDS: readonly { readonly below: number; readonly rgb: Rgb }[] = [
  { below: 0.12, rgb: [232, 236, 244] },
  { below: 0.95, rgb: [47, 83, 148] },
  { below: 1.5, rgb: [74, 123, 208] },
  { below: 1.72, rgb: [227, 192, 154] },
];
const HAIR: Rgb = [90, 58, 34];

const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k];
const minus = (a: Vec3, b: Vec3) => add(a, scale(b, -1));
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Vec3) => scale(a, 1 / Math.hypot(...a));

/** Light from the viewer's upper left, in view space (across, up, toward the viewer). */
const LIGHT = unit([-0.45, 0.65, 0.6]);
/** Toward the viewer, in view space. */
const VIEWER: Vec3 = [0, VIEW_TILT, VIEW_UPRIGHT];

/** Two-bone reach: the elbow sits where both arm bones fit, bent towards `hint`. */
const elbowOf = (shoulder: Vec3, hand: Vec3, hint: Vec3): Vec3 => {
  const toHand = minus(hand, shoulder);
  const along = unit(toHand);
  const distance = Math.min(Math.hypot(...toHand), UPPER_ARM + FOREARM - 1e-6);
  const alongElbow = (UPPER_ARM * UPPER_ARM - FOREARM * FOREARM + distance * distance) / (2 * distance);
  const outElbow = Math.sqrt(Math.max(0, UPPER_ARM * UPPER_ARM - alongElbow * alongElbow));
  const bend = unit(minus(hint, scale(along, dot(hint, along))));

  return add(add(shoulder, scale(along, alongElbow)), scale(bend, outElbow));
};

/** 0 with the arms fully in, 1 fully out. */
const outShare = (reach: number) => (reach - MIN_REACH) / (MAX_REACH - MIN_REACH);

/** Height of the hands above the ice at this reach. */
export const handHeight = (reach: number) => HAND_HEIGHT.in + (HAND_HEIGHT.out - HAND_HEIGHT.in) * outShare(reach);

/** `side` is 1 for the left arm and -1 for the right; the hand ends `reach` metres from the spin axis. */
const armParts = (side: number, reach: number, hasWeights: boolean): Capsule[] => {
  const angle = HAND_ANGLE.in + (HAND_ANGLE.out - HAND_ANGLE.in) * outShare(reach);
  const shoulder: Vec3 = [side * SHOULDER.x, SHOULDER.y, SHOULDER.z];
  const hand: Vec3 = [side * reach * Math.sin(angle), handHeight(reach), reach * Math.cos(angle)];
  const elbow = elbowOf(shoulder, hand, [side * ELBOW_HINT[0], ELBOW_HINT[1], ELBOW_HINT[2]]);

  return [
    { from: shoulder, to: shoulder, radius: 0.055, color: COSTUME },
    { from: shoulder, to: elbow, radius: 0.045, color: COSTUME },
    { from: elbow, to: hand, radius: 0.035, color: SKIN },
    { from: hand, to: hand, radius: hasWeights ? 0.07 : 0.04, color: hasWeights ? palette.violet : SKIN },
  ];
};

const bladeOf = (side: number): Capsule => ({ from: [side * FOOT_X, 0.012, -0.12], to: [side * FOOT_X, 0.012, 0.16], radius: 0.008, color: BLADE });

/** Turns a skater-frame vector by `turn` about the spin axis into view space (across, up, toward the viewer). */
const turner = (turn: number) => {
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);

  return ([x, y, z]: Vec3): Vec3 => [x * cos + z * sin, y, -x * sin + z * cos];
};

/** Flat-shaded mesh triangles. All are kept: the depth sort hides the far side, and the mesh's winding is not reliable enough to cull by. */
const meshParts = (context: CanvasRenderingContext2D, turn: (point: Vec3) => Vec3, toScreen: (view: Vec3) => ScreenPoint) =>
  SKATER_MESH.map((triangle): Placed => {
    const lifted = ([x, y, z]: Vec3) => turn([x, y + BLADE_LIFT, z]);
    const a = lifted(triangle[0]);
    const b = lifted(triangle[1]);
    const c = lifted(triangle[2]);
    const normal = unit(cross(minus(b, a), minus(c, a)));
    const seenNormal = dot(normal, VIEWER) < 0 ? scale(normal, -1) : normal;

    const centreHeight = (triangle[0][1] + triangle[1][1] + triangle[2][1]) / 3;
    const rgb = BANDS.find(({ below }) => centreHeight < below)?.rgb ?? HAIR;
    const light = 0.45 + 0.55 * Math.max(0, dot(seenNormal, LIGHT));
    const fill = `rgb(${rgb.map((channel) => Math.round(channel * light)).join(', ')})`;
    const points = [toScreen(a), toScreen(b), toScreen(c)] as const;

    return {
      near: (points[0].near + points[1].near + points[2].near) / 3,
      paint: () => {
        context.beginPath();
        points.forEach(({ x, y }) => context.lineTo(x, y));
        context.closePath();
        context.fillStyle = fill;
        context.strokeStyle = fill;
        context.lineWidth = 0.8;
        context.fill();
        context.stroke();
      },
    };
  });

const capsulePart = (context: CanvasRenderingContext2D, part: Capsule, a: ScreenPoint, b: ScreenPoint, pixelsPerMetre: number): Placed => {
  const width = 2 * part.radius * pixelsPerMetre;

  return {
    near: (a.near + b.near) / 2,
    paint: () => {
      if (part.from === part.to) {
        ball(context, a.x, a.y, width / 2, part.color);
        return;
      }

      context.lineCap = 'round';
      context.beginPath();
      context.moveTo(a.x, a.y);
      context.lineTo(b.x, b.y);
      context.strokeStyle = part.color;
      context.lineWidth = width;
      context.stroke();
      context.beginPath();
      context.moveTo(a.x - width * 0.18, a.y - width * 0.12);
      context.lineTo(b.x - width * 0.18, b.y - width * 0.12);
      context.strokeStyle = HIGHLIGHT;
      context.lineWidth = width * 0.35;
      context.stroke();
    },
  };
};

/** Draws the skater turned by `turn` about the spin axis, parts further from the viewer first. */
export const drawSkater = (context: CanvasRenderingContext2D, cx: number, iceY: number, pixelsPerMetre: number, turn: number, reach: number, hasWeights: boolean) => {
  const turnPoint = turner(turn);
  const toScreen = ([across, up, toward]: Vec3): ScreenPoint => ({
    x: cx + across * pixelsPerMetre,
    y: iceY - (up * VIEW_UPRIGHT - toward * VIEW_TILT) * pixelsPerMetre,
    near: dot([across, up, toward], VIEWER),
  });
  const capsules = [bladeOf(1), bladeOf(-1), ...armParts(1, reach, hasWeights), ...armParts(-1, reach, hasWeights)];
  const parts = [
    ...meshParts(context, turnPoint, toScreen),
    ...capsules.map((part) => capsulePart(context, part, toScreen(turnPoint(part.from)), toScreen(turnPoint(part.to)), pixelsPerMetre)),
  ];

  parts.sort((one, two) => one.near - two.near).forEach((part) => part.paint());
};
