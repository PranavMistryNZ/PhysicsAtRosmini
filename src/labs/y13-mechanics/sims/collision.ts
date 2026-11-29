export const TABLE_WIDTH = 10;
export const TABLE_HEIGHT = 5;
export const PUCK_RADIUS = 0.38;

const SUBSTEPS = 4;
const TIME_SCALE = 0.55;
const EXPLOSION_X = 4.2;
const EXPLOSION_ANGLE = (70 * Math.PI) / 180;
const MAX_RUN_SECONDS = 14;
const MAX_AFTER_SECONDS = 9;
const STICK_BELOW = 0.02;

export type CollisionMode = 'collide' | 'explode';
export type CollisionParams = { readonly mode: CollisionMode; readonly m1: number; readonly m2: number; readonly v: number; readonly b: number; readonly e: number; readonly K: number };
export type Puck = { m: number; x: number; y: number; vx: number; vy: number };
export type Momentum = { readonly px: number; readonly py: number };
export type CollisionRun = {
  phase: 'ready' | 'run' | 'pause' | 'done';
  t: number;
  a: Puck;
  b: Puck | undefined;
  trail: { x: number; y: number }[];
  before: { readonly px: number; readonly ek: number };
  after: readonly [Momentum, Momentum] | undefined;
  afterEk: number;
  hit: boolean;
};

export const newRun = (p: CollisionParams): CollisionRun => {
  const mass = p.mode === 'collide' ? p.m1 : p.m1 + p.m2;
  const before = { px: mass * p.v, ek: 0.5 * mass * p.v * p.v };

  if (p.mode === 'collide') {
    return {
      phase: 'ready',
      t: 0,
      a: { m: p.m1, x: 1.2, y: TABLE_HEIGHT / 2 - p.b * 2 * PUCK_RADIUS, vx: p.v, vy: 0 },
      b: { m: p.m2, x: 5.2, y: TABLE_HEIGHT / 2, vx: 0, vy: 0 },
      trail: [],
      before,
      after: undefined,
      afterEk: 0,
      hit: false,
    };
  }

  return { phase: 'ready', t: 0, a: { m: p.m1 + p.m2, x: 1.2, y: TABLE_HEIGHT / 2, vx: p.v, vy: 0 }, b: undefined, trail: [], before, after: undefined, afterEk: 0, hit: false };
};

export const pucksOf = (run: CollisionRun) => (run.b ? [run.a, run.b] : [run.a]);

export const centreOfMass = (run: CollisionRun) => {
  const pucks = pucksOf(run);
  const total = pucks.reduce((sum, puck) => sum + puck.m, 0);

  return { x: pucks.reduce((sum, puck) => sum + puck.m * puck.x, 0) / total, y: pucks.reduce((sum, puck) => sum + puck.m * puck.y, 0) / total };
};

const collide = (a: Puck, b: Puck, e: number) => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distance = Math.hypot(dx, dy);
  const nx = dx / distance;
  const ny = dy / distance;
  const approach = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
  if (approach <= 0) return;

  const impulse = ((1 + e) * approach) / (1 / a.m + 1 / b.m);
  a.vx -= (impulse * nx) / a.m;
  a.vy -= (impulse * ny) / a.m;
  b.vx += (impulse * nx) / b.m;
  b.vy += (impulse * ny) / b.m;

  if (e < STICK_BELOW) {
    const total = a.m + b.m;
    const vx = (a.m * a.vx + b.m * b.vx) / total;
    const vy = (a.m * a.vy + b.m * b.vy) / total;
    a.vx = b.vx = vx;
    a.vy = b.vy = vy;
  }

  const overlap = 2 * PUCK_RADIUS - distance;
  if (overlap > 0) {
    a.x -= (nx * overlap) / 2;
    a.y -= (ny * overlap) / 2;
    b.x += (nx * overlap) / 2;
    b.y += (ny * overlap) / 2;
  }
};

const record = (run: CollisionRun, a: Puck, b: Puck) => {
  run.after = [
    { px: a.m * a.vx, py: a.m * a.vy },
    { px: b.m * b.vx, py: b.m * b.vy },
  ];
  run.afterEk = [a, b].reduce((sum, puck) => sum + 0.5 * puck.m * (puck.vx * puck.vx + puck.vy * puck.vy), 0);
  run.hit = true;
};

const explode = (run: CollisionRun, p: CollisionParams) => {
  const whole = run.a;
  const kick = Math.sqrt((2 * p.K * p.m1 * p.m2) / whole.m);
  const ux = Math.cos(EXPLOSION_ANGLE);
  const uy = Math.sin(EXPLOSION_ANGLE);
  const offset = PUCK_RADIUS * 0.9;
  const b: Puck = { m: p.m2, x: whole.x - ux * offset, y: whole.y - uy * offset, vx: whole.vx - (kick / p.m2) * ux, vy: (-kick / p.m2) * uy };
  const a: Puck = { m: p.m1, x: whole.x + ux * offset, y: whole.y + uy * offset, vx: whole.vx + (kick / p.m1) * ux, vy: (kick / p.m1) * uy };
  run.a = a;
  run.b = b;
  record(run, a, b);
};

export const advance = (run: CollisionRun, p: CollisionParams, seconds: number) => {
  if (run.phase !== 'run') return;

  const h = (seconds * TIME_SCALE) / SUBSTEPS;
  for (let k = 0; k < SUBSTEPS; k++) {
    run.t += h;
    pucksOf(run).forEach((puck) => {
      puck.x += puck.vx * h;
      puck.y += puck.vy * h;
    });

    if (run.b && !run.hit && Math.hypot(run.b.x - run.a.x, run.b.y - run.a.y) <= 2 * PUCK_RADIUS) {
      collide(run.a, run.b, p.e);
      record(run, run.a, run.b);
    }
    if (!run.b && run.a.x >= EXPLOSION_X) explode(run, p);
  }

  const centre = centreOfMass(run);
  const last = run.trail[run.trail.length - 1];
  if (!last || Math.hypot(centre.x - last.x, centre.y - last.y) > 0.05) run.trail.push(centre);

  const out = pucksOf(run).every((puck) => puck.x < -1 || puck.x > TABLE_WIDTH + 1 || puck.y < -1 || puck.y > TABLE_HEIGHT + 1);
  if (out || run.t > MAX_RUN_SECONDS || (run.hit && run.t > MAX_AFTER_SECONDS)) run.phase = 'done';
};
