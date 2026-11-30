import { line } from '../../../simulation/drawing';
import { eng } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { fluxFraction, turnsDrawn, type TxOutputs, type TxParams } from './txMaths';

type Context = CanvasRenderingContext2D;
type Point3 = readonly [number, number, number];
type Domain = { readonly x: number; readonly y: number; readonly tx: number; readonly ty: number; readonly angle: number };

export type TxMotion = { readonly phase: number; readonly isDcOn: boolean; readonly dcSeconds: number };

const FLUX = '#6b3fb0';
const ARROW_RED = '#ff7a7a';
const CORE_TOP = '#c9cfdb';
const CORE_SIDE = '#7f889c';
const CORE_FRONT = '#a9b1c2';
const CORE_INSIDE = '#5a6276';
const CORE_EDGE = '#59617a';
const DOMAIN_IDLE = '#4b4f63';
const DOMAIN_ALIGNED = '#3a2a78';
const DOMAIN_NORTH = '#d9534f';
const STEP = 0.085;

/** Core size in 3-D units: width, height, limb thickness and depth. */
const WIDTH = 1;
const HEIGHT = 1;
const LIMB = 0.27;
const DEPTH = 0.36;
const SAMPLES_PER_TURN = 64;

/** Tiny magnets in the iron: random with no flux, lined up round the core as the flux grows. */
export const createDomains = (): Domain[] => {
  const domains: Domain[] = [];
  const add = (x: number, y: number, tx: number, ty: number) => domains.push({ x, y, tx, ty, angle: Math.random() * 2 * Math.PI });

  for (let x = LIMB * 0.5; x <= WIDTH - LIMB * 0.5 + 1e-6; x += STEP) {
    add(x, HEIGHT - LIMB * 0.3, 1, 0);
    add(x, HEIGHT - LIMB * 0.72, 1, 0);
    add(WIDTH - x, LIMB * 0.3, -1, 0);
    add(WIDTH - x, LIMB * 0.72, -1, 0);
  }
  for (let y = LIMB * 1.2; y <= HEIGHT - LIMB * 1.2 + 1e-6; y += STEP) {
    add(WIDTH - LIMB * 0.3, HEIGHT - y, 0, -1);
    add(WIDTH - LIMB * 0.72, HEIGHT - y, 0, -1);
    add(LIMB * 0.3, y, 0, 1);
    add(LIMB * 0.72, y, 0, 1);
  }

  return domains;
};

const midpoint = (a: readonly [number, number], b: readonly [number, number]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const;

/** An oblique textbook sketch: iron core, two coils, the supply on the left and a bulb on the right. */
export const drawTransformer = (c: Context, width: number, height: number, params: TxParams, outputs: TxOutputs, motion: TxMotion, domains: readonly Domain[]) => {
  const { isAc, primaryVolts, primaryTurns, secondaryTurns, loadOhms } = params;
  const isNarrow = width < 640;
  const scale = Math.min(isNarrow ? width * 0.42 : width * 0.4, height * 0.55);
  const ox = width * 0.5 - scale * 0.3;
  const oy = height * 0.5 + scale * 0.4;
  const project = ([x, y, z]: Point3) => [ox + x * 0.92 * scale - z * 0.5 * scale, oy - y * scale + x * 0.2 * scale + z * 0.3 * scale - 0.1 * scale] as const;
  const polygon = (points: readonly Point3[], fill: string) => {
    c.beginPath();
    points.forEach((point, index) => {
      const [x, y] = project(point);
      if (index) c.lineTo(x, y);
      else c.moveTo(x, y);
    });
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    c.strokeStyle = CORE_EDGE;
    c.lineWidth = 1;
    c.stroke();
  };

  const helix = (xc: number, y0: number, y1: number, turns: number, color: string, isFront: boolean) => {
    const drawn = turnsDrawn(turns);
    const radius = LIMB * 0.5 + 0.06;
    const samples = drawn * SAMPLES_PER_TURN;
    const start = Math.PI * 0.75;
    c.strokeStyle = color;
    c.lineWidth = 3.2;
    c.lineCap = 'round';
    c.beginPath();
    let isDrawing = false;
    for (let q = 0; q <= samples; q++) {
      const angle = (q / samples) * drawn * 2 * Math.PI + start;
      const isVisible = 0.25 * Math.cos(angle) + Math.sin(angle) >= 0;
      const [x, y] = project([xc + radius * Math.cos(angle), y0 + ((y1 - y0) * q) / samples, DEPTH / 2 + radius * Math.sin(angle)]);
      if (isFront !== isVisible) isDrawing = false;
      else {
        if (isDrawing) c.lineTo(x, y);
        else c.moveTo(x, y);
        isDrawing = true;
      }
    }
    c.stroke();
    const end = (angle: number, y: number): Point3 => [xc + radius * Math.cos(angle), y, DEPTH / 2 + radius * Math.sin(angle)];

    return { start: end(start, y0), finish: end(start + drawn * 2 * Math.PI, y1) };
  };

  const primaryLow = LIMB + 0.03;
  const primaryHigh = HEIGHT - LIMB - 0.03;
  const secondaryLow = LIMB + 0.06;
  const secondaryHigh = HEIGHT - LIMB - 0.06;
  c.globalAlpha = 0.5;
  helix(LIMB / 2, primaryLow, primaryHigh, primaryTurns, palette.orange, false);
  helix(WIDTH - LIMB / 2, secondaryLow, secondaryHigh, secondaryTurns, palette.cyan, false);
  c.globalAlpha = 1;

  polygon([[0, HEIGHT, 0], [WIDTH, HEIGHT, 0], [WIDTH, HEIGHT, DEPTH], [0, HEIGHT, DEPTH]], CORE_TOP);
  polygon([[WIDTH, 0, 0], [WIDTH, HEIGHT, 0], [WIDTH, HEIGHT, DEPTH], [WIDTH, 0, DEPTH]], CORE_SIDE);
  polygon([[LIMB, LIMB, 0], [LIMB, HEIGHT - LIMB, 0], [LIMB, HEIGHT - LIMB, DEPTH], [LIMB, LIMB, DEPTH]], CORE_INSIDE);
  polygon([[LIMB, LIMB, 0], [WIDTH - LIMB, LIMB, 0], [WIDTH - LIMB, LIMB, DEPTH], [LIMB, LIMB, DEPTH]], CORE_INSIDE);
  c.beginPath();
  const outline: ReadonlyArray<readonly [number, number]> = [[0, 0], [WIDTH, 0], [WIDTH, HEIGHT], [0, HEIGHT]];
  const opening: ReadonlyArray<readonly [number, number]> = [[LIMB, LIMB], [LIMB, HEIGHT - LIMB], [WIDTH - LIMB, HEIGHT - LIMB], [WIDTH - LIMB, LIMB]];
  for (const ring of [outline, opening]) {
    ring.forEach(([x, y], index) => {
      const [px, py] = project([x, y, DEPTH]);
      if (index) c.lineTo(px, py);
      else c.moveTo(px, py);
    });
    c.closePath();
  }
  c.fillStyle = CORE_FRONT;
  c.fill('evenodd');
  c.strokeStyle = CORE_EDGE;
  c.lineWidth = 1;
  c.stroke();

  const flux = fluxFraction(isAc, motion.phase, motion.isDcOn, motion.dcSeconds);
  const frontZ = DEPTH + 0.002;
  const inset = LIMB / 2;
  const loop = ([[inset, inset], [inset, HEIGHT - inset], [WIDTH - inset, HEIGHT - inset], [WIDTH - inset, inset]] as const).map(([x, y]) => project([x, y, frontZ]));
  const aligned = Math.min(1, Math.abs(flux));
  const direction = flux >= 0 ? 1 : -1;
  for (const domain of domains) {
    let ux = (1 - aligned) * Math.cos(domain.angle) + aligned * domain.tx * direction;
    let uy = (1 - aligned) * Math.sin(domain.angle) + aligned * domain.ty * direction;
    const size = Math.hypot(ux, uy) || 1;
    ux /= size;
    uy /= size;
    const half = 0.03;
    const [ax, ay] = project([domain.x - ux * half, domain.y - uy * half, DEPTH + 0.003]);
    const [bx, by] = project([domain.x + ux * half, domain.y + uy * half, DEPTH + 0.003]);
    const color = aligned > 0.6 ? DOMAIN_ALIGNED : DOMAIN_IDLE;
    line(c, ax, ay, bx, by, color, 1.6);
    const angle = Math.atan2(by - ay, bx - ax);
    const isNorth = domain.tx * direction * ux + domain.ty * direction * uy > 0.3 && aligned > 0.15;
    c.fillStyle = isNorth ? DOMAIN_NORTH : color;
    c.beginPath();
    c.moveTo(bx + Math.cos(angle) * 3, by + Math.sin(angle) * 3);
    c.lineTo(bx - Math.cos(angle - 0.6) * 5, by - Math.sin(angle - 0.6) * 5);
    c.lineTo(bx - Math.cos(angle + 0.6) * 5, by - Math.sin(angle + 0.6) * 5);
    c.closePath();
    c.fill();
  }

  c.save();
  c.globalAlpha = 0.15 + 0.5 * Math.abs(flux);
  c.strokeStyle = FLUX;
  c.lineWidth = 2;
  c.setLineDash([9, 7]);
  c.lineDashOffset = isAc ? -motion.phase * 14 : -motion.dcSeconds * 30;
  c.beginPath();
  loop.forEach(([x, y], index) => (index ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.stroke();
  c.setLineDash([]);
  c.fillStyle = FLUX;
  const head = (from: readonly [number, number], to: readonly [number, number]) => {
    const [x, y] = midpoint(from, to);
    c.save();
    c.translate(x, y);
    c.rotate(Math.atan2(to[1] - from[1], to[0] - from[0]) + (direction > 0 ? 0 : Math.PI));
    c.beginPath();
    c.moveTo(8, 0);
    c.lineTo(-5, -5);
    c.lineTo(-5, 5);
    c.closePath();
    c.fill();
    c.restore();
  };
  if (Math.abs(flux) > 0.05 && loop[0] && loop[1] && loop[2] && loop[3]) {
    head(loop[1], loop[2]);
    head(loop[3], loop[0]);
  }
  c.restore();
  const [labelX, labelY] = midpoint(loop[1] ?? [0, 0], loop[2] ?? [0, 0]);
  drawRichText(c, 'Φ', labelX - 14, labelY - 8, FLUX, 17, 'center');

  const primary = helix(LIMB / 2, primaryLow, primaryHigh, primaryTurns, palette.orange, true);
  const secondary = helix(WIDTH - LIMB / 2, secondaryLow, secondaryHigh, secondaryTurns, palette.cyan, true);
  const lead = (from: Point3, to: Point3, color: string) => {
    const [ax, ay] = project(from);
    const [bx, by] = project(to);
    line(c, ax, ay, bx, by, color, 3);
  };
  const primaryA = primary.start;
  const primaryB = primary.finish;
  const primaryLeadA: Point3 = [-0.45, primaryA[1], primaryA[2] + 0.25];
  const primaryLeadB: Point3 = [-0.45, primaryB[1], primaryB[2] + 0.25];
  lead(primaryA, primaryLeadA, palette.orange);
  lead(primaryB, primaryLeadB, palette.orange);
  const secondaryLeadA: Point3 = [WIDTH + 0.42, secondary.start[1] + 0.2, secondary.start[2] + 0.1];
  const secondaryLeadB: Point3 = [WIDTH + 0.42, secondary.finish[1], secondary.finish[2] + 0.1];
  lead(secondary.start, secondaryLeadA, palette.cyan);
  lead(secondary.finish, secondaryLeadB, palette.cyan);

  const inputPoint = (() => {
    const a = project(primaryLeadA);
    const b = project(primaryLeadB);
    const sx = Math.max(24, Math.min(a[0], b[0]) - 22);
    const sy = (a[1] + b[1]) / 2;
    line(c, a[0], a[1], sx, a[1], palette.orange, 3);
    line(c, sx, a[1], sx, sy - 15, palette.orange, 3);
    line(c, b[0], b[1], sx, b[1], palette.orange, 3);
    line(c, sx, b[1], sx, sy + 15, palette.orange, 3);
    c.fillStyle = palette.background;
    if (isAc) {
      c.beginPath();
      c.arc(sx, sy, 15, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = palette.ink;
      c.lineWidth = 2;
      c.stroke();
      c.beginPath();
      for (let q = 0; q <= 20; q++) {
        const u = q / 20;
        const x = sx - 9 + 18 * u;
        const y = sy - 6 * Math.sin(u * 2 * Math.PI);
        if (q) c.lineTo(x, y);
        else c.moveTo(x, y);
      }
      c.stroke();
    } else {
      c.fillRect(sx - 15, sy - 15, 30, 30);
      line(c, sx - 13, sy - 5, sx + 13, sy - 5, palette.ink, 2.5);
      line(c, sx - 7, sy + 5, sx + 7, sy + 5, palette.ink, 4);
      line(c, sx, sy - 15, sx, sy - 5, palette.orange, 3);
      line(c, sx, sy + 5, sx, sy + 15, palette.orange, 3);
    }
    drawRichText(c, `V_p = ${primaryVolts} V${isAc ? ' AC' : ' DC'}`, Math.max(sx, 58), Math.min(a[1], b[1]) - 12, palette.orange, 12, 'center');

    return [(a[0] + sx) / 2, a[1]] as const;
  })();

  const outputPoint = (() => {
    const a = project(secondaryLeadA);
    const b = project(secondaryLeadB);
    const bx = Math.max(a[0], b[0]) + 18;
    const lampOn = isAc && outputs.secondaryVolts > 0.5;
    const glow = lampOn ? Math.min(1, 0.25 + outputs.powerOut / Math.max(outputs.powerOut, 60)) : 0;
    line(c, a[0], a[1], bx + 6, a[1], palette.cyan, 3);
    line(c, bx + 6, a[1], bx + 6, b[1] - 4, palette.cyan, 3);
    line(c, b[0], b[1], bx - 6, b[1], palette.cyan, 3);
    const by = b[1] - 32;
    const radius = 18;
    if (lampOn) {
      const halo = c.createRadialGradient(bx, by, 2, bx, by, 52);
      halo.addColorStop(0, `rgba(255,215,106,${(0.9 * glow).toFixed(2)})`);
      halo.addColorStop(1, 'rgba(255,215,106,0)');
      c.fillStyle = halo;
      c.beginPath();
      c.arc(bx, by, 52, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = lampOn ? `rgba(255,230,140,${(0.4 + 0.5 * glow).toFixed(2)})` : 'rgba(200,210,230,.15)';
    c.strokeStyle = lampOn ? palette.yellow : '#c9ced9';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(bx, by, radius, 0.22 * Math.PI, 0.78 * Math.PI, true);
    c.lineTo(bx - 7, by + radius + 3);
    c.lineTo(bx + 7, by + radius + 3);
    c.closePath();
    c.fill();
    c.stroke();
    c.strokeStyle = lampOn ? '#fff3c4' : '#9aa6bd';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(bx - 5, by + radius + 1);
    c.lineTo(bx - 4, by);
    c.lineTo(bx - 2, by - 5);
    c.lineTo(bx, by);
    c.lineTo(bx + 2, by - 5);
    c.lineTo(bx + 4, by);
    c.lineTo(bx + 5, by + radius + 1);
    c.stroke();
    c.fillStyle = '#9aa6bd';
    c.fillRect(bx - 8, by + radius + 3, 16, 10);
    for (let q = 0; q < 3; q++) line(c, bx - 8, by + radius + 5 + q * 3, bx + 8, by + radius + 5 + q * 3, '#5d6680', 1);
    const volts = isAc ? eng(outputs.secondaryVolts, 'V', 3) : '0 V';
    if (isNarrow) drawRichText(c, `V_s = ${volts}`, width - 6, height - 22, palette.cyan, 12, 'right');
    else {
      drawRichText(c, `V_s = ${volts}`, bx + 22, by - 6, palette.cyan, 12, 'left');
      drawRichText(c, `​load ${loadOhms} Ω`, bx + 22, by + 10, palette.muted, 10, 'left');
    }

    return [(a[0] + bx) / 2, a[1]] as const;
  })();

  if (isAc) {
    const sign = Math.sin(motion.phase) >= 0 ? 1 : -1;
    const strength = Math.abs(Math.sin(motion.phase));
    const chevron = (x: number, y: number, direction2: number, label: string) => {
      c.save();
      c.globalAlpha = 0.3 + 0.7 * strength;
      c.fillStyle = ARROW_RED;
      c.beginPath();
      c.moveTo(x + direction2 * 9, y);
      c.lineTo(x - direction2 * 7, y - 7);
      c.lineTo(x - direction2 * 7, y + 7);
      c.closePath();
      c.fill();
      c.restore();
      drawRichText(c, label, x, y - 12, ARROW_RED, 12, 'center');
    };
    chevron(inputPoint[0], inputPoint[1], sign, 'I_p');
    chevron(outputPoint[0], outputPoint[1], -sign, 'I_s');
  }

  const primaryLabel = project([-0.05, HEIGHT + 0.12, DEPTH * 0.5]);
  const secondaryLabel = project([WIDTH - 0.1, HEIGHT + 0.12, 0]);
  const primaryTurnsLabel = project([LIMB / 2, -0.08, DEPTH + 0.25]);
  const secondaryTurnsLabel = project([WIDTH + 0.12, secondaryLow - 0.22, DEPTH * 0.5]);
  drawRichText(c, '​primary circuit', primaryLabel[0], primaryLabel[1], palette.orange, 12, 'center');
  drawRichText(c, '​secondary circuit', secondaryLabel[0] + 10, secondaryLabel[1], palette.cyan, 12, 'center');
  drawRichText(c, `N_p = ${primaryTurns} turns`, primaryTurnsLabel[0], primaryTurnsLabel[1] + 8, palette.orange, 12, 'center');
  drawRichText(c, `N_s = ${secondaryTurns} turns`, secondaryTurnsLabel[0], secondaryTurnsLabel[1] + 8, palette.cyan, 12, 'left');
};
