import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, SliderControl } from '../../../simulation/controls';
import { clear, line, path, plotFrame, type Point } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { drawGrip } from '../../../simulation/grip';
import { palette } from '../../../simulation/palette';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { ActionButton, ButtonRow, MechReadout } from './MechControls';
import { bar, isNarrow, plain, TAU } from './mechCommon';
import { pointerPoint } from './canvasPointer';
import { advancePendulum, angleAt, BOB_MASS, energyAt, HISTORY_PERIODS, MAX_ANGLE, newPendulumRun, omegaOf, pendulumWorking, periodOf, WORLDS, type PendulumRun, type PendulumSetup, type World } from './pendulum';

const LEGEND = [
  { color: palette.violet, label: 'Bob and its displacement trace' },
  { color: palette.green, label: 'Potential energy, $E_p$' },
  { color: palette.cyan, label: 'Kinetic energy, $E_k$' },
];
const DEFAULTS: PendulumSetup = { length: 1, world: 'earth', release: 0.2, damping: 0 };
const WORLD_OPTIONS = (Object.keys(WORLDS) as World[]).map((world): readonly [World, string] => [world, `${WORLDS[world].label} (g = ${WORLDS[world].g})`]);
const GRAB_PX = 26;
const BOB_RADIUS = 13;
const PIVOT_Y = 22;
const GUIDE = '#3a4868';

type Layout = { readonly pivot: Point; readonly arm: number };

const readoutLines = (setup: PendulumSetup, run: PendulumRun) => {
  const T = periodOf(setup);
  const envelope = Math.abs(setup.release) * Math.exp(-setup.damping * 0.4 * omegaOf(setup) * run.t);
  const energy = energyAt(setup, run.t);
  const measured = run.measuredPeriod === undefined ? 'waiting for two upward crossings of equilibrium' : `**${fixed(run.measuredPeriod, 3)} s**`;

  return [
    `$T = 2\\pi\\sqrt{l/g}$ = **${fixed(T, 3)} s** on ${WORLDS[setup.world].label}; $\\omega$ = ${fixed(omegaOf(setup), 2)} rad s⁻¹. Period timed by the sim from successive crossings: ${measured}.`,
    `Amplitude now ${fixed(setup.length * envelope * 100, 1)} cm. Total distance travelled after ${fixed(run.t, 1)} s: **${fixed(run.distance, 2)} m**.`,
    `$E_p$ = ${fixed(energy.potential * 1000, 1)} mJ, $E_k$ = ${fixed(energy.kinetic * 1000, 1)} mJ (bob ${fixed(BOB_MASS, 1)} kg). ${setup.damping > 0 ? 'Damping turns the total into heat, yet the timed period does not change.' : 'The total stays constant.'}`,
  ];
};

const draw = ({ context, width, height }: CanvasFrame, setup: PendulumSetup, run: PendulumRun, layoutRef: { current: Layout | undefined }) => {
  clear(context, width, height);
  const narrow = isNarrow(width);
  const { length, release } = setup;
  const T = periodOf(setup);
  const angle = run.held ? release : angleAt(setup, run.t);
  const arm = Math.min(narrow ? 140 : 180, 40 + length * 70);
  const pivot: Point = [narrow ? width / 2 : width * 0.19, PIVOT_Y];
  const bob: Point = [pivot[0] + arm * Math.sin(angle), pivot[1] + arm * Math.cos(angle)];
  layoutRef.current = { pivot, arm };

  line(context, pivot[0] - 36, pivot[1], pivot[0] + 36, pivot[1], '#6c7894', 4);
  line(context, pivot[0], pivot[1], pivot[0], pivot[1] + arm + 20, GUIDE, 1, [4, 4]);
  for (const sign of [1, -1]) line(context, pivot[0], pivot[1], pivot[0] + sign * Math.sin(release) * (arm + 20) * 1, pivot[1] + Math.cos(release) * (arm + 20), GUIDE, 1, [2, 5]);
  line(context, ...pivot, ...bob, '#9aa6bd', 2);
  context.fillStyle = palette.violet;
  context.beginPath();
  context.arc(...bob, BOB_RADIUS, 0, TAU);
  context.fill();
  plain(context, `${fixed((angle * 180) / Math.PI, 1)}°`, pivot[0] + 10, pivot[1] + 34, palette.muted, 10);
  if (run.held) {
    drawGrip(context, ...bob);
    plain(context, 'drag the bob, then let go', pivot[0], pivot[1] + arm + 44, palette.orange, 10, 'center');
  }

  // Displacement-time trace.
  const gx = narrow ? 52 : width * 0.38 + 50;
  const gw = width - gx - 14;
  const gy = narrow ? 290 : 24;
  const gh = narrow ? 140 : 190;
  const reach = Math.max(length * Math.abs(release), 0.02) * 1.15;
  const t1 = Math.max(HISTORY_PERIODS * T, run.t);
  const trace = plotFrame(context, { x: gx, y: gy, width: gw, height: gh }, { xMin: t1 - HISTORY_PERIODS * T, xMax: t1, yMin: -reach, yMax: reach }, { y: '​x (m)', x: '​time', formatY: (v) => fixed(v, 2) });
  path(context, run.hist.map(([t, x]): Point => [t, x]), trace.toX, trace.toY, palette.violet, 2.4);
  const x = length * angle;
  const [dx, dy] = [trace.toX(run.t), trace.toY(x)];
  context.fillStyle = palette.yellow;
  context.beginPath();
  context.arc(run.held ? trace.toX(t1) : dx, run.held ? trace.toY(x) : dy, 5, 0, TAU);
  context.fill();

  // Energy bars against the energy at release.
  const total = 0.5 * BOB_MASS * WORLDS[setup.world].g * length * release * release;
  const energy = run.held ? { potential: total, kinetic: 0 } : energyAt(setup, run.t);
  const by = narrow ? 470 : gy + gh + 56;
  const bh = narrow ? 70 : 100;
  const bx = narrow ? 52 : gx;
  bar(context, bx, by, 34, bh, energy.potential / total, palette.green, 'E_p');
  bar(context, bx + 64, by, 34, bh, energy.kinetic / total, palette.cyan, 'E_k');
  bar(context, bx + 128, by, 34, bh, (energy.potential + energy.kinetic) / total, palette.muted, 'total');
  plain(context, 'bars are a fraction of the energy at release', bx + 180, by + bh / 2, palette.muted, 10);
};

export const PendulumSim = () => {
  const [setup, setSetup] = useState(DEFAULTS);
  const [paused, setPaused] = useState(false);
  const [, setTick] = useState(0);
  const run = useRef(newPendulumRun());
  const layout = useRef<Layout>(undefined);
  const dragging = useRef(false);

  const change = (next: PendulumSetup) => {
    setSetup(next);
    run.current = newPendulumRun();
  };
  const bobPosition = (): Point | undefined => {
    const geometry = layout.current;
    if (!geometry) return undefined;

    const angle = run.current.held ? setup.release : angleAt(setup, run.current.t);

    return [geometry.pivot[0] + geometry.arm * Math.sin(angle), geometry.pivot[1] + geometry.arm * Math.cos(angle)];
  };
  const grab = (event: PointerEvent<HTMLCanvasElement>) => {
    const bob = bobPosition();
    if (!bob) return;

    const [px, py] = pointerPoint(event);
    if (Math.hypot(px - bob[0], py - bob[1]) > GRAB_PX) return;

    dragging.current = true;
    run.current = newPendulumRun();
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const dragTo = (event: PointerEvent<HTMLCanvasElement>) => {
    const geometry = layout.current;
    if (!geometry) return;

    const [px, py] = pointerPoint(event);
    const angle = Math.atan2(px - geometry.pivot[0], py - geometry.pivot[1]);
    setSetup({ ...setup, release: Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, Math.round(angle * 100) / 100)) });
  };
  const letGo = () => {
    if (!dragging.current) return;

    dragging.current = false;
    run.current.held = false;
  };

  return (
    <div>
      <SimulationCanvas
        label="A pendulum bob you drag out and release, with its displacement against time trace, energy bars and a stopwatch for the period"
        height={{ wide: 420, narrow: 600 }}
        isPaused={paused}
        onAdvance={(seconds) => advancePendulum(run.current, setup, seconds)}
        onReadout={() => setTick((n) => n + 1)}
        onDraw={(frame) => draw(frame, setup, run.current, layout)}
        onPointerDown={grab}
        onPointerMove={(event) => dragging.current && dragTo(event)}
        onPointerUp={letGo}
        onPointerCancel={letGo}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SegmentedControl label="Where the pendulum is" value={setup.world} options={WORLD_OPTIONS} onChange={(world) => change({ ...setup, world })} />
        <SliderControl label="Length, l" value={setup.length} text={`${fixed(setup.length, 2)} m`} min={0.2} max={2} step={0.05} onChange={(length) => change({ ...setup, length })} />
        <SliderControl label="Release angle (or drag the bob)" value={(setup.release * 180) / Math.PI} text={`${fixed((setup.release * 180) / Math.PI, 0)}°`} min={-20} max={20} step={1} onChange={(degrees) => change({ ...setup, release: (degrees * Math.PI) / 180 })} />
        <SliderControl label="Damping" value={setup.damping} text={setup.damping === 0 ? 'none' : fixed(setup.damping, 2)} min={0} max={1} step={0.05} onChange={(damping) => change({ ...setup, damping })} />
        <ButtonRow>
          <ActionButton label="Let go" onClick={() => (run.current.held = false)} />
          <ActionButton label={paused ? 'Play' : 'Pause'} onClick={() => setPaused(!paused)} />
          <ActionButton label="Reset" onClick={() => change(setup)} />
        </ButtonRow>
        <MechReadout lines={readoutLines(setup, run.current)} />
        <WorkingSteps steps={pendulumWorking(setup, run.current)} />
      </ControlBar>
    </div>
  );
};
