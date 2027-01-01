import { useRef, useState } from 'react';
import { ControlBar, SelectControl, SliderControl } from '../../../simulation/controls';
import { arrow, clear } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { advance, centreOfMass, collisionWorking, newRun, pucksOf, PUCK_RADIUS, TABLE_HEIGHT, TABLE_WIDTH, type CollisionMode, type CollisionParams, type CollisionRun, type Momentum } from './collision';
import { ActionButton, ButtonRow, MechReadout, ToggleBox } from './MechControls';
import { isNarrow, panel, plain, TAU } from './mechCommon';

const DEFAULTS: CollisionParams = { mode: 'collide', m1: 2, m2: 2, v: 3, b: 0.5, e: 1, K: 12 };
const TOTAL_COLOUR = '#8fd694';
const LEGEND = [
  { color: palette.cyan, label: 'Puck 1 momentum' },
  { color: palette.orange, label: 'Puck 2 momentum' },
  { color: TOTAL_COLOUR, label: 'Total momentum' },
  { color: palette.yellow, label: 'Centre of mass path' },
];
const RUN_LABELS = { ready: 'Run', run: 'Pause', pause: 'Run', done: 'Run again' } as const;

const angleOf = (momentum: Momentum) => `${fixed((Math.atan2(momentum.py, momentum.px) * 180) / Math.PI, 0)}°`;
const sizeOf = (momentum: Momentum) => Math.hypot(momentum.px, momentum.py);

const readoutLines = (run: CollisionRun, p: CollisionParams) => {
  const lines = [`**Before:** total momentum ${fixed(run.before.px, 2)} kg m s⁻¹ (to the right); $E_{k}$ = ${fixed(run.before.ek, 2)} J.`];
  if (!run.after) return [...lines, 'Press **Run**.'];

  const [a1, a2] = run.after;
  const total = Math.hypot(a1.px + a2.px, a1.py + a2.py);
  const change = run.afterEk - run.before.ek;
  lines.push(
    `**After:** $p_1$′ = ${fixed(sizeOf(a1), 2)} at ${angleOf(a1)}, $p_2$′ = ${fixed(sizeOf(a2), 2)} at ${angleOf(a2)} (angles from the starting direction).`,
    `Total after = ${fixed(total, 2)} kg m s⁻¹ ✓ conserved.`,
  );
  const energy = Math.abs(change) < 0.01 ? '**elastic** (kinetic energy conserved).' : change < 0 ? `**inelastic**, ${fixed(-change, 2)} J (${Math.round((-100 * change) / run.before.ek)}%) became heat and sound.` : `**explosion**: ${fixed(change, 2)} J of kinetic energy was added.`;
  lines.push(`$E_{k}$ after = ${fixed(run.afterEk, 2)} J: ${energy}`);
  if (p.mode === 'collide' && p.m1 === p.m2 && p.e > 0.99 && p.b > 0.01) {
    const between = (Math.abs(Math.atan2(a1.py, a1.px) - Math.atan2(a2.py, a2.px)) * 180) / Math.PI;
    lines.push(`Angle between the paths: ${fixed(between, 0)}°.`);
  }

  return lines;
};

const drawTable = (context: CanvasRenderingContext2D, run: CollisionRun, showVectors: boolean, showCentre: boolean, box: { ox: number; oy: number; tw: number; th: number; s: number }) => {
  const { ox, oy, tw, th, s } = box;
  const toX = (x: number) => ox + x * s;
  const toY = (y: number) => oy + (TABLE_HEIGHT - y) * s;
  context.fillStyle = '#0d1a2e';
  context.fillRect(ox, oy, tw, th);
  context.strokeStyle = '#3a4a6a';
  context.lineWidth = 2;
  context.strokeRect(ox, oy, tw, th);
  context.fillStyle = 'rgba(135,187,236,.12)';
  for (let i = 0.5; i < TABLE_WIDTH; i += 0.5) for (let j = 0.5; j < TABLE_HEIGHT; j += 0.5) context.fillRect(toX(i) - 1, toY(j) - 1, 2, 2);

  const momentumScale = (2.2 * s) / Math.max(run.before.px, 0.5);
  if (showCentre && run.trail.length > 1) {
    context.strokeStyle = palette.yellow;
    context.setLineDash([5, 5]);
    context.lineWidth = 1.6;
    context.beginPath();
    run.trail.forEach((q, i) => (i ? context.lineTo(toX(q.x), toY(q.y)) : context.moveTo(toX(q.x), toY(q.y))));
    context.stroke();
    context.setLineDash([]);
  }

  const single = !run.b;
  context.save();
  context.beginPath();
  context.rect(ox, oy, tw, th);
  context.clip();
  pucksOf(run).forEach((puck, index) => {
    const color = index === 0 ? palette.cyan : palette.orange;
    context.fillStyle = color;
    context.globalAlpha = 0.85;
    context.beginPath();
    context.arc(toX(puck.x), toY(puck.y), PUCK_RADIUS * s * (single ? 1.2 : 1), 0, TAU);
    context.fill();
    context.globalAlpha = 1;
    context.strokeStyle = '#0b1020';
    context.lineWidth = 2;
    context.stroke();
    plain(context, `${fixed(puck.m, 1)} kg`, toX(puck.x), toY(puck.y), '#0b1020', 11, 'center', 'middle');
    if (showVectors) arrow(context, toX(puck.x), toY(puck.y), toX(puck.x) + puck.m * puck.vx * momentumScale, toY(puck.y) - puck.m * puck.vy * momentumScale, index === 0 ? '#bfeeff' : '#ffd2ad', 2.4);
  });
  context.restore();

  if (showCentre) {
    const q = centreOfMass(run);
    const pucks = pucksOf(run);
    const px = pucks.reduce((t, puck) => t + puck.m * puck.vx, 0);
    const py = pucks.reduce((t, puck) => t + puck.m * puck.vy, 0);
    if (showVectors) arrow(context, toX(q.x), toY(q.y), toX(q.x) + px * momentumScale, toY(q.y) - py * momentumScale, palette.green, 3);
    context.strokeStyle = palette.yellow;
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(toX(q.x) - 7, toY(q.y));
    context.lineTo(toX(q.x) + 7, toY(q.y));
    context.moveTo(toX(q.x), toY(q.y) - 7);
    context.lineTo(toX(q.x), toY(q.y) + 7);
    context.stroke();
  }
  plain(context, `t = ${fixed(run.t, 2)} s`, ox + 8, oy + 16, palette.muted, 11);
};

const drawTriangle = (context: CanvasRenderingContext2D, run: CollisionRun, area: { x: number; y: number; width: number; height: number }) => {
  const { x, y, width, height } = area;
  panel(context, x, y, width, height);
  plain(context, 'Momentum vectors (nose to tail)', x + 10, y + 18, palette.ink, 12);
  const before = run.before.px;
  let scale = (width - 50) / Math.max(before, 0.5);
  if (run.after) {
    const ys = [0, -run.after[0].py, -run.after[0].py - run.after[1].py];
    const span = Math.max(...ys) - Math.min(...ys);
    if (span * scale > height * 0.55) scale = (height * 0.55) / span;
  }
  const bx = x + 25;
  const by = y + height * 0.5;
  arrow(context, bx, by, bx + before * scale, by, palette.green, 3.2);
  plain(context, `total before = ${fixed(before, 2)} kg m s⁻¹`, bx, by + 20, palette.green, 11);
  if (!run.after) {
    plain(context, 'Run the lab to see the "after" vectors.', bx, by - 40, palette.muted, 11);

    return;
  }

  const [a1, a2] = run.after;
  const x1 = bx + a1.px * scale;
  const y1 = by - a1.py * scale;
  arrow(context, bx, by, x1, y1, palette.cyan, 2.6);
  arrow(context, x1, y1, x1 + a2.px * scale, y1 - a2.py * scale, palette.orange, 2.6);
  plain(context, 'p₁′', (bx + x1) / 2 - 14, (by + y1) / 2 - 6, palette.cyan, 12);
  plain(context, 'p₂′', (x1 + x1 + a2.px * scale) / 2 + 6, (y1 + y1 - a2.py * scale) / 2 - 6, palette.orange, 12);
  plain(context, `p₁′ + p₂′ = ${fixed(Math.hypot(a1.px + a2.px, a1.py + a2.py), 2)} kg m s⁻¹`, bx, y + height - 14, palette.ink, 11);
};

export const CollisionSim = () => {
  const [p, setP] = useState(DEFAULTS);
  const [showVectors, setShowVectors] = useState(true);
  const [showCentre, setShowCentre] = useState(true);
  const run = useRef(newRun(DEFAULTS));
  const [, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);

  const change = (patch: Partial<CollisionParams>) => {
    const next = { ...p, ...patch };
    setP(next);
    run.current = newRun(next);
  };
  const toggleRun = () => {
    if (run.current.phase === 'done') run.current = newRun(p);
    run.current.phase = run.current.phase === 'run' ? 'pause' : 'run';
    refresh();
  };
  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const narrow = isNarrow(width);
    const tw = narrow ? width - 20 : width * 0.64 - 20;
    const s = tw / TABLE_WIDTH;
    const th = TABLE_HEIGHT * s;
    const oy = narrow ? 10 : (height - th) / 2;
    drawTable(context, run.current, showVectors, showCentre, { ox: 10, oy, tw, th, s });
    drawTriangle(context, run.current, narrow ? { x: 10, y: oy + th + 12, width: width - 20, height: height - th - 32 } : { x: width * 0.64 + 4, y: 10, width: width * 0.36 - 14, height: height - 20 });
  };

  const explosion = p.mode === 'explode';

  return (
    <div>
      <SimulationCanvas
        label="Top view of two pucks colliding on an air table, with momentum vectors and the centre of mass path"
        height={{ wide: 400, narrow: 520 }}
        onAdvance={(seconds) => advance(run.current, p, seconds)}
        onReadout={refresh}
        onDraw={draw}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SelectControl
          label="Mode"
          value={p.mode}
          options={[
            { value: 'collide', label: 'Collision' },
            { value: 'explode', label: 'Explosion' },
          ]}
          onChange={(mode) => change({ mode: mode as CollisionMode })}
        />
        <SliderControl label="Mass of puck 1, m₁" value={p.m1} text={`${fixed(p.m1, 1)} kg`} min={0.5} max={5} step={0.5} onChange={(m1) => change({ m1 })} />
        <SliderControl label="Mass of puck 2, m₂" value={p.m2} text={`${fixed(p.m2, 1)} kg`} min={0.5} max={5} step={0.5} onChange={(m2) => change({ m2 })} />
        <SliderControl label="Starting speed" value={p.v} text={`${fixed(p.v, 1)} m s⁻¹`} min={0} max={5} step={0.5} onChange={(v) => change({ v })} />
        {!explosion && <SliderControl label="Off-centre hit" value={p.b} text={`${Math.round(p.b * 100)}%`} min={0} max={0.95} step={0.05} onChange={(b) => change({ b })} />}
        {!explosion && <SliderControl label="Bounciness (1 = elastic, 0 = stick)" value={p.e} text={fixed(p.e, 2)} min={0} max={1} step={0.05} onChange={(e) => change({ e })} />}
        {explosion && <SliderControl label="Energy released by the explosion" value={p.K} text={`${p.K} J`} min={2} max={40} step={2} onChange={(K) => change({ K })} />}
        <ButtonRow>
          <ActionButton label={RUN_LABELS[run.current.phase]} onClick={toggleRun} />
          <ActionButton label="Reset" onClick={() => change({})} />
        </ButtonRow>
        <ToggleBox label="Show momentum vectors" checked={showVectors} onChange={setShowVectors} />
        <ToggleBox label="Show centre of mass" checked={showCentre} onChange={setShowCentre} />
        <MechReadout lines={readoutLines(run.current, p)} />
        <WorkingSteps steps={collisionWorking(run.current, p)} />
      </ControlBar>
    </div>
  );
};
