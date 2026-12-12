import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, SliderControl } from '../../../simulation/controls';
import { arrow, box3d, clear, coil, line, path, plotFrame, type Point } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { drawGrip } from '../../../simulation/grip';
import { palette } from '../../../simulation/palette';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { ActionButton, ButtonRow, MechReadout } from './MechControls';
import { isNarrow, plain, TAU } from './mechCommon';
import { pointerPoint } from './canvasPointer';
import { PredictField } from './PredictField';
import { checkPrediction, directionWord, hangingEnergy, hangingStretch, MAX_RELEASE, motionOf, sideWord, springLabWorking, type Arrangement, type Moment, type Motion, type SpringSetup, type StartKind, type Verdict } from './shmSpring';
import { advanceSpringRun, FLIGHT_SECONDS, newSpringRun, shownMoment, startRun, WINDOW_PERIODS, type SpringRun } from './shmSpringRun';

const LEGEND = [
  { color: palette.violet, label: 'Block and its displacement, y' },
  { color: palette.yellow, label: 'Velocity, v (arrow) and the point on the circle' },
  { color: palette.red, label: 'Acceleration, a (arrow)' },
  { color: palette.orange, label: 'Bullet' },
];
const DEFAULTS: SpringSetup = { k1: 20, arrangement: 'single', blockMass: 0.48, vertical: false, start: 'drag', release: 0.1, bulletMass: 0.02, bulletSpeed: 15 };
const ARRANGEMENTS: readonly (readonly [Arrangement, string])[] = [
  ['single', 'One spring'],
  ['parallel', 'Two in parallel'],
  ['series', 'Two in series'],
];
const STARTS: readonly (readonly [StartKind, string])[] = [
  ['drag', 'Drag and let go'],
  ['bullet', 'Fire a bullet'],
];
const ORIENTATIONS: readonly (readonly ['flat' | 'hanging', string])[] = [
  ['flat', 'Horizontal, no friction'],
  ['hanging', 'Hanging'],
];
const GRAB_PX = 30;
/** Gap between turns of a spring at equilibrium. */
const TURN_PITCH = 14;
const MIN_TURNS = 5;
const BLOCK_LONG = 40;
const BLOCK_SHORT = 34;
const ARROW_PX = 44;
const LINK = 'rgba(255,215,106,.75)';
const GUIDE = '#3a4868';
const BULLET_LENGTH = 16;
const BULLET_RUN_UP = 90;
const FREEZE_RANGE = { min: 0.1, max: 4, step: 0.05 };
const GUESS_FIELDS = { y: 'y (cm)', v: 'v (m s⁻¹)', a: 'a (m s⁻²)' } as const;

type Guess = { readonly y: string; readonly v: string; readonly a: string };
type Layout = { readonly vertical: boolean; readonly origin: Point; readonly sc: number; readonly blockAt: (y: number) => Point };

/** Maps a distance along the motion axis (positive towards the wall or support) and a sideways offset to the canvas. */
const mapper = (vertical: boolean, origin: Point) => (along: number, side: number): Point => (vertical ? [origin[0] + side, origin[1] - along] : [origin[0] + along, origin[1] + side]);

const fieldKeys = Object.keys(GUESS_FIELDS) as (keyof Guess)[];

const numberOrNaN = (text: string) => (text.trim() === '' ? Number.NaN : Number(text));

/** The guess in SI units, or undefined until all three boxes hold a number. */
const parseGuess = (guess: Guess): Moment | undefined => {
  const [y, v, a] = [numberOrNaN(guess.y), numberOrNaN(guess.v), numberOrNaN(guess.a)];
  if ([y, v, a].some(Number.isNaN)) return undefined;

  return { y: y / 100, v, a };
};

const verdictText = (name: string, verdict: Verdict) => {
  if (verdict === 'right') return `${name}: **correct**.`;
  if (verdict === 'degrees') return `${name}: that is what a calculator in **degrees** gives, the classic error. Use radians.`;
  if (verdict === 'sign') return `${name}: the size is right but the **sign is wrong**. Check which way is positive.`;

  return `${name}: not close. Work it out again from $\\omega t$.`;
};

const readoutLines = (setup: SpringSetup, motion: Motion, run: SpringRun, freezeT: number, guess: Guess) => {
  const now = shownMoment(run, setup, motion);
  const { vertical } = setup;
  const lines = [
    `$k$ = ${fixed(motion.k, 1)} N m⁻¹, oscillating mass ${fixed(motion.mass, 3)} kg, so $T$ = **${fixed(motion.T, 3)} s** and $\\omega$ = **${fixed(motion.w, 2)} rad s⁻¹**. Amplitude $A$ = ${fixed(Math.abs(motion.amp) * 100, 1)} cm.`,
    `Now ($t$ = ${fixed(run.t, 2)} s): $y$ = ${fixed(now.y * 100, 1)} cm (${sideWord(now.y, vertical)}), $v$ = ${fixed(now.v, 2)} m s⁻¹ (${directionWord(now.v, vertical)}), $a$ = ${fixed(now.a, 1)} m s⁻² (${directionWord(now.a, vertical)}).`,
  ];
  if (vertical) {
    const stretch = hangingStretch(motion.mass, motion.k);
    lines.push(`Hanging: stretch at rest $mg/k$ = ${fixed(stretch * 100, 1)} cm. Total extension now ${fixed((stretch - now.y) * 100, 1)} cm, so $E_p$ = ${fixed(hangingEnergy(motion.mass, motion.k, now.y), 3)} J.`);
  }
  if (run.stage !== 'frozen') return lines;

  const parsed = parseGuess(guess);
  lines.push(`**Frozen at $t$ = ${fixed(freezeT, 2)} s.**`);
  if (!parsed) return [...lines, 'Enter y, v and a before the run to have them checked.'];

  const verdict = checkPrediction(motion, freezeT, parsed);

  return [...lines, verdictText('y', verdict.y), verdictText('v', verdict.v), verdictText('a', verdict.a)];
};

/** Turns are fixed by the length at equilibrium, so the spring keeps its turns and they spread out as it stretches. */
const drawSprings = (context: CanvasRenderingContext2D, at: ReturnType<typeof mapper>, from: number, to: number, restLength: number, setup: SpringSetup) => {
  const color = palette.cyan;
  const turns = Math.max(MIN_TURNS, Math.round(restLength / TURN_PITCH));
  if (setup.arrangement === 'parallel') {
    for (const side of [-9, 9]) coil(context, at(from, side), at(to, side), color, turns);

    return;
  }
  if (setup.arrangement === 'series') {
    const middle = (from + to) / 2;
    const half = Math.max(MIN_TURNS, Math.round(turns / 2));
    coil(context, at(from, 0), at(middle, 0), color, half);
    coil(context, at(middle, 0), at(to, 0), palette.orange, half);
    const [jx, jy] = at(middle, 0);
    context.fillStyle = '#8a96b0';
    context.beginPath();
    context.arc(jx, jy, 3, 0, TAU);
    context.fill();

    return;
  }
  coil(context, at(from, 0), at(to, 0), color, turns);
};

const blockRect = (context: CanvasRenderingContext2D, [cx, cy]: Point, vertical: boolean, color: string, filled: boolean) => {
  const [w, h] = vertical ? [BLOCK_SHORT, BLOCK_LONG] : [BLOCK_LONG, BLOCK_SHORT];
  if (filled) {
    box3d(context, cx, cy, w, h, color);

    return;
  }
  context.strokeStyle = color;
  context.lineWidth = 1.5;
  context.setLineDash([4, 3]);
  context.strokeRect(cx - w / 2, cy - h / 2, w, h);
  context.setLineDash([]);
};

const dotAt = (context: CanvasRenderingContext2D, [x, y]: Point, color: string, radius: number) => {
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, radius, 0, TAU);
  context.fill();
  context.strokeStyle = '#0b1020';
  context.lineWidth = 1.5;
  context.stroke();
};

const draw = ({ context, width, height }: CanvasFrame, setup: SpringSetup, run: SpringRun, freezeT: number, ghost: number | undefined, layoutRef: { current: Layout | undefined }) => {
  clear(context, width, height);
  const narrow = isNarrow(width);
  const { vertical } = setup;
  const motion = motionOf(setup);
  const now = shownMoment(run, setup, motion);
  const amp = Math.abs(motion.amp);
  const rCap = vertical ? (narrow ? 52 : 80) : narrow ? 70 : 110;
  const sc = rCap / Math.max(MAX_RELEASE, amp);
  const radius = Math.max(amp * sc, 8);
  const pageSeconds = WINDOW_PERIODS * motion.T;
  const t0 = run.page * pageSeconds;
  const phase = motion.w * run.t - (motion.form === 'sin' ? Math.PI / 2 : 0);
  const direction = motion.amp < 0 ? -1 : 1;

  // Top to bottom: equilibrium label, v and a arrows, block row with its hint below, circle, trace.
  const bandY = 96;
  const circleCy = bandY + 60 + rCap;
  const eqY = 14 + rCap + 66;
  const origin: Point = vertical ? [narrow ? 40 : 54, eqY] : [width * 0.46, bandY];
  const at = mapper(vertical, origin);
  const wallAlong = vertical ? eqY - 14 : width - 18 - origin[0];
  const blockAlong = now.y * sc;
  const blockCentre = at(blockAlong, 0);
  layoutRef.current = { vertical, origin, sc, blockAt: (y) => at(y * sc, 0) };

  const circleCentre: Point = vertical ? [(narrow ? 40 : 54) + 56 + rCap, eqY] : [origin[0], circleCy];
  const [ccx, ccy] = circleCentre;
  const pointAlong = direction * radius * Math.cos(phase);
  const pointSide = -radius * Math.sin(phase);
  const point: Point = vertical ? [ccx + pointSide, ccy - pointAlong] : [ccx + pointAlong, ccy + pointSide];

  // Support or wall, the equilibrium line carried through every panel, and the spring.
  if (vertical) {
    line(context, origin[0] - 30, 14, origin[0] + 30, 14, '#6c7894', 4);
    line(context, origin[0] - 40, eqY, width - 8, eqY, GUIDE, 1, [4, 4]);
    plain(context, 'equilibrium', width - 8, eqY - 6, palette.muted, 9, 'right');
  } else {
    const wallX = width - 18;
    line(context, wallX, bandY - 30, wallX, bandY + 30, '#6c7894', 5);
    line(context, 10, bandY + BLOCK_SHORT / 2, wallX, bandY + BLOCK_SHORT / 2, '#4a5878', 1.5);
    plain(context, 'smooth surface', 12, bandY + 32, palette.muted, 9);
    line(context, origin[0], bandY - 76, origin[0], height - 10, GUIDE, 1, [4, 4]);
    plain(context, 'equilibrium', origin[0] + 6, bandY - 68, palette.muted, 9);
  }
  drawSprings(context, at, wallAlong, blockAlong + BLOCK_LONG / 2, wallAlong - BLOCK_LONG / 2, setup);
  blockRect(context, blockCentre, vertical, palette.violet, true);

  // Bullet: in flight, then stuck in the block.
  if (setup.start === 'bullet') {
    const travel = Math.min(1, run.flight / FLIGHT_SECONDS);
    const hit = run.stage === 'running' || run.stage === 'frozen';
    const along = hit ? blockAlong - BLOCK_LONG / 2 + 4 : -(BLOCK_LONG / 2) - BULLET_RUN_UP * (1 - travel) - BULLET_LENGTH;
    if (hit || run.stage === 'flight' || run.stage === 'held') {
      const [bx, by] = at(along, 0);
      const [ex, ey] = at(along + BULLET_LENGTH, 0);
      line(context, bx, by, ex, ey, palette.orange, 5);
      if (!hit) plain(context, `bullet ${fixed(setup.bulletSpeed, 0)} m s⁻¹`, bx, by + (vertical ? 0 : -14), palette.orange, 10, vertical ? 'left' : 'center');
    }
  }

  // Predicted position ghost after a freeze.
  if (ghost !== undefined) {
    blockRect(context, at(Math.max(-2 * rCap, Math.min(2 * rCap, ghost * sc)), 0), vertical, palette.green, false);
    const [gx, gy] = at(ghost * sc, vertical ? 0 : 34);
    plain(context, 'your y', gx + (vertical ? 28 : 0), gy + 8, palette.green, 9, vertical ? 'left' : 'center');
  }

  // Velocity and acceleration arrows on the block.
  const [vScale, aScale] = [Math.max(amp * motion.w, 1e-9), Math.max(amp * motion.w * motion.w, 1e-9)];
  const arrows: [string, number, number, string][] = [
    ['v', (now.v / vScale) * ARROW_PX, 30, palette.yellow],
    ['a', (now.a / aScale) * ARROW_PX, 48, palette.red],
  ];
  for (const [name, length, side, color] of arrows) {
    const sideOffset = vertical ? side : -side;
    const [x1, y1] = at(blockAlong, sideOffset);
    const [x2, y2] = at(blockAlong + length, sideOffset);
    arrow(context, x1, y1, x2, y2, color, 2.2, 7);
    plain(context, name, vertical ? x1 + 8 : x1, vertical ? y1 + 4 : y1 - 6, color, 11, vertical ? 'left' : 'center');
  }

  // Reference circle.
  context.strokeStyle = '#3a4560';
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(ccx, ccy, radius, 0, TAU);
  context.stroke();
  line(context, ccx, ccy, point[0], point[1], palette.violet, 1.6);
  line(context, ...blockCentre, ...point, LINK, 1.4, [5, 4]);
  dotAt(context, point, palette.yellow, 5);
  plain(context, 'reference circle', ccx, ccy + rCap + 16, palette.muted, 10, 'center');
  plain(context, `ωt = ${fixed(motion.w * run.t, 2)} rad`, ccx, ccy + rCap + 30, palette.yellow, 10, 'center');

  // y-t trace: time runs down the page under a flat spring, along the page beside a hanging one.
  const reachPx = rCap * 1.1;
  const trace = run.hist;
  if (vertical) {
    const gx = ccx + rCap + 36;
    const gw = width - gx - 10;
    const half = reachPx;
    const graph = plotFrame(context, { x: gx, y: eqY - half, width: gw, height: 2 * half }, { xMin: t0, xMax: t0 + pageSeconds, yMin: -half / sc, yMax: half / sc }, { y: '​y (m)', x: '​time', formatY: (v) => fixed(v, 2) });
    path(context, trace.map(([t, y]): Point => [t, y]), graph.toX, graph.toY, palette.violet, 2.4);
    dotAt(context, [graph.toX(run.t), graph.toY(now.y)], palette.violet, 5);
    if (run.stage === 'frozen') line(context, graph.toX(run.t), eqY - half, graph.toX(run.t), eqY + half, palette.green, 1.2, [3, 4]);
    line(context, ...blockCentre, graph.toX(run.t), graph.toY(now.y), LINK, 1, [2, 6]);
  } else {
    const top = circleCy + rCap + 46;
    const bottom = height - 12;
    const toPaperY = (t: number) => top + ((t - t0) / pageSeconds) * (bottom - top);
    const toPaperX = (y: number) => origin[0] + y * sc;
    context.fillStyle = 'rgba(255,255,255,.03)';
    context.fillRect(origin[0] - reachPx, top, 2 * reachPx, bottom - top);
    for (const sign of [1, -1]) {
      line(context, toPaperX(sign * amp), top, toPaperX(sign * amp), bottom, GUIDE, 1, [2, 5]);
      plain(context, sign > 0 ? '+A' : '−A', toPaperX(sign * amp) + (sign > 0 ? 4 : -4), bottom - 4, palette.muted, 10, sign > 0 ? 'left' : 'right');
    }
    path(context, trace.map(([t, y]): Point => [y, t]), toPaperX, toPaperY, palette.violet, 2.4);
    plain(context, 'time ↓', origin[0] - reachPx + 4, top + 12, palette.muted, 10);
    dotAt(context, [toPaperX(now.y), toPaperY(run.t)], palette.violet, 5);
    if (run.stage === 'frozen') {
      line(context, origin[0] - reachPx, toPaperY(run.t), origin[0] + reachPx, toPaperY(run.t), palette.green, 1.2, [3, 4]);
      plain(context, `frozen at t = ${fixed(freezeT, 2)} s`, origin[0] + reachPx + 8, toPaperY(run.t) + 4, palette.green, 10);
    }
  }

  if (setup.start === 'drag' && run.stage === 'held') {
    drawGrip(context, ...blockCentre);
    plain(context, 'drag me out, then let go', blockCentre[0], blockCentre[1] + (vertical ? 36 : 46), palette.orange, 10, 'center');
  }
};

const withRelease = (setup: SpringSetup, release: number): SpringSetup => ({ ...setup, release });

export const ShmSpringLab = () => {
  const [setup, setSetup] = useState(DEFAULTS);
  const [freezeT, setFreezeT] = useState(1.3);
  const [guess, setGuess] = useState<Guess>({ y: '', v: '', a: '' });
  const [paused, setPaused] = useState(false);
  const [, setTick] = useState(0);
  const run = useRef(newSpringRun());
  const layout = useRef<Layout>(undefined);
  const dragging = useRef(false);
  const motion = motionOf(setup);
  const parsed = parseGuess(guess);
  const ghost = run.current.stage === 'frozen' ? parsed?.y : undefined;

  const change = (next: SpringSetup) => {
    setSetup(next);
    run.current = newSpringRun();
  };
  const dragTo = (event: PointerEvent<HTMLCanvasElement>) => {
    const geometry = layout.current;
    if (!geometry) return;

    const [px, py] = pointerPoint(event);
    const along = geometry.vertical ? geometry.origin[1] - py : px - geometry.origin[0];
    const release = Math.round((along / geometry.sc) * 100) / 100;
    setSetup(withRelease(setup, Math.max(-MAX_RELEASE, Math.min(MAX_RELEASE, release))));
  };
  const grab = (event: PointerEvent<HTMLCanvasElement>) => {
    const geometry = layout.current;
    if (!geometry || setup.start !== 'drag') return;

    const [px, py] = pointerPoint(event);
    const [bx, by] = geometry.blockAt(shownMoment(run.current, setup, motion).y);
    if (Math.hypot(px - bx, py - by) > GRAB_PX) return;

    dragging.current = true;
    run.current = newSpringRun();
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const letGo = () => {
    if (!dragging.current) return;

    dragging.current = false;
    startRun(run.current, setup);
  };
  const setGuessField = (key: keyof Guess, value: string) => setGuess({ ...guess, [key]: value });
  const pickRandomTime = () => setFreezeT(Math.round((0.3 + Math.random() * 2.7) * 20) / 20);

  return (
    <div>
      <SimulationCanvas
        label="A block on a spring that you drag out and release, or hit with a bullet, beside its reference circle and displacement against time trace, with velocity and acceleration arrows"
        height={setup.vertical ? { wide: 380, narrow: 330 } : { wide: 620, narrow: 540 }}
        isPaused={paused}
        onAdvance={(seconds) => advanceSpringRun(run.current, motion, seconds)}
        onReadout={() => setTick((n) => n + 1)}
        onDraw={(frame) => draw(frame, setup, run.current, freezeT, ghost, layout)}
        onPointerDown={grab}
        onPointerMove={(event) => dragging.current && dragTo(event)}
        onPointerUp={letGo}
        onPointerCancel={letGo}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SegmentedControl label="Spring arrangement" value={setup.arrangement} options={ARRANGEMENTS} onChange={(arrangement) => change({ ...setup, arrangement })} />
        <SegmentedControl label="Orientation" value={setup.vertical ? 'hanging' : 'flat'} options={ORIENTATIONS} onChange={(choice) => change({ ...setup, vertical: choice === 'hanging' })} />
        <SegmentedControl label="How the motion starts" value={setup.start} options={STARTS} onChange={(start) => change({ ...setup, start })} />
        <SliderControl label="Spring constant of each spring, k" value={setup.k1} text={`${fixed(setup.k1, 0)} N m⁻¹`} min={10} max={60} step={1} onChange={(k1) => change({ ...setup, k1 })} />
        <SliderControl label="Mass of the block, M" value={setup.blockMass} text={`${fixed(setup.blockMass, 2)} kg`} min={0.2} max={1} step={0.02} onChange={(blockMass) => change({ ...setup, blockMass })} />
        {setup.start === 'drag' ? (
          <SliderControl label="Release position, y (or drag the block)" value={setup.release * 100} text={`${fixed(setup.release * 100, 0)} cm`} min={-MAX_RELEASE * 100} max={MAX_RELEASE * 100} step={1} onChange={(cm) => change({ ...setup, release: cm / 100 })} />
        ) : (
          <>
            <SliderControl label="Bullet mass, m" value={setup.bulletMass * 1000} text={`${fixed(setup.bulletMass * 1000, 0)} g`} min={5} max={40} step={1} onChange={(g) => change({ ...setup, bulletMass: g / 1000 })} />
            <SliderControl label="Bullet speed, u" value={setup.bulletSpeed} text={`${fixed(setup.bulletSpeed, 0)} m s⁻¹`} min={5} max={30} step={1} onChange={(bulletSpeed) => change({ ...setup, bulletSpeed })} />
          </>
        )}
        <ButtonRow>
          <ActionButton label={setup.start === 'drag' ? 'Let go' : 'Fire the bullet'} onClick={() => startRun(run.current, setup)} />
          <ActionButton label={paused ? 'Play' : 'Pause'} onClick={() => setPaused(!paused)} />
          <ActionButton label="Reset" onClick={() => change(setup)} />
        </ButtonRow>
        <SliderControl label="Freeze at t" value={freezeT} text={`${fixed(freezeT, 2)} s`} {...FREEZE_RANGE} onChange={setFreezeT} />
        {fieldKeys.map((key) => (
          <PredictField key={key} label={`Predict ${GUESS_FIELDS[key]}`} value={guess[key]} onChange={(value) => setGuessField(key, value)} />
        ))}
        <ButtonRow>
          <ActionButton label="Run to t and freeze" onClick={() => startRun(run.current, setup, freezeT)} />
          <ActionButton label="Pick a random t" onClick={pickRandomTime} />
        </ButtonRow>
        <MechReadout lines={readoutLines(setup, motion, run.current, freezeT, guess)} />
        <WorkingSteps steps={springLabWorking(setup, freezeT)} />
      </ControlBar>
    </div>
  );
};
