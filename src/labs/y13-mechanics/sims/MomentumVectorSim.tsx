import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, SelectControl, SliderControl } from '../../../simulation/controls';
import { fixed } from '../../../simulation/format';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { distanceToSegment, pointerPoint } from './canvasPointer';
import { ActionButton, ButtonRow, MechReadout } from './MechControls';
import {
  answerOf,
  checkDiagram,
  DEFAULT_CHANGE,
  DEFAULT_COLLISION,
  describeVec,
  directionText,
  lengthOf,
  momentumWorking,
  randomSetup,
  requiredArrows,
  solvedArrows,
  startingArrows,
  type DiagramCheck,
  type MomentumMode,
  type MomentumSetup,
  type Placed,
  type Vec,
} from './momentumVector';
import { drawMomentumGrid, screenOf, WORLD, worldOf, type Geometry } from './momentumVectorDraw';

type Arrows = readonly [Placed, Placed];
type Drag = { readonly index: 0 | 1; readonly part: 'head' | 'move'; readonly grab: Vec };

const MODES = [
  ['change', 'Change in momentum'],
  ['collision', '2D collision'],
] as const satisfies readonly (readonly [MomentumMode, string])[];
const DEFAULTS = { change: DEFAULT_CHANGE, collision: DEFAULT_COLLISION } as const;
const HIT_PIXELS = 16;
const BODY_PIXELS = 9;
const SNAP_PER_SQUARE = 2;
const DEFAULT_FORCE = 20;
const P_UNIT = 'kg m s⁻¹';
const V_UNIT = 'm s⁻¹';

const snap = (value: number) => Math.round(value * SNAP_PER_SQUARE) / SNAP_PER_SQUARE;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const headOf = ({ tail, vec }: Placed): Vec => [tail[0] + vec[0], tail[1] + vec[1]];

const statement = (setup: MomentumSetup) => {
  const { mass, massB, pi, pf } = setup;
  if (setup.mode === 'change') {
    return [
      `A ${mass} kg object changes velocity from ${describeVec(pi, V_UNIT, mass)} to ${describeVec(pf, V_UNIT, mass)}.`,
      `So $p_i = mv$ = ${describeVec(pi, P_UNIT)} and $p_f$ = ${describeVec(pf, P_UNIT)}. Build $\\Delta p = p_f + (-p_i)$ nose to tail, then press **Check**.`,
    ];
  }

  return [
    `Object A (${mass} kg, moving ${describeVec(pi, V_UNIT, mass)}) hits a still object B (${massB} kg). Afterwards A has $p_A'$ = ${describeVec(pf, P_UNIT)}.`,
    "Build the triangle $p_A' + p_B'$ = total momentum (green), starting at the dot, so that $p_B'$ closes it. Press **Check**.",
  ];
};

const arrowLines = (setup: MomentumSetup, arrows: Arrows) =>
  requiredArrows(setup).map(({ name }, index) => {
    const { vec } = arrows[index] ?? arrows[0];

    return `**$${name}$ arrow:** ${fixed(lengthOf(vec), 2)} ${P_UNIT}, ${lengthOf(vec) === 0 ? 'no direction yet' : directionText(vec)}. Components (${fixed(vec[0], 1)}, ${fixed(vec[1], 1)}).`;
  });

const answerLines = (setup: MomentumSetup, force: number) => {
  const answer = answerOf(setup);
  const size = lengthOf(answer);
  const name = setup.mode === 'change' ? '\\Delta p' : "p_B'";
  const lines = [`**Answer:** $${name}$ = ${fixed(size, 2)} ${P_UNIT}, ${directionText(answer)} (components ${fixed(answer[0], 1)}, ${fixed(answer[1], 1)}).`];
  lines.push(setup.mode === 'change' ? `With $F$ = ${force} N, $\\Delta t = \\Delta p/F$ = **${fixed(size / force, 2)} s**.` : `$v_B = p_B'/m_B$ = **${fixed(size / setup.massB, 2)} ${V_UNIT}**, ${directionText(answer)}.`);

  return lines;
};

const checkLines = (check: DiagramCheck | undefined) => {
  if (!check) return [];

  return check.isCorrect ? ['**Correct.** The arrows are nose to tail and the resultant matches the answer.'] : ['**Not yet.**', ...check.problems.map((problem) => `- ${problem}`)];
};

export const MomentumVectorSim = () => {
  const [mode, setMode] = useState<MomentumMode>('change');
  const [setup, setSetup] = useState<MomentumSetup>(DEFAULT_CHANGE);
  const [force, setForce] = useState(DEFAULT_FORCE);
  const [selected, setSelected] = useState(0);
  const [check, setCheck] = useState<DiagramCheck | undefined>();
  const [isRevealed, setIsRevealed] = useState(false);
  const arrows = useRef<Arrows>(startingArrows(DEFAULT_CHANGE));
  const geometry = useRef<Geometry>({ s: 1, ox: 0, oy: 0 });
  const drag = useRef<Drag | undefined>(undefined);
  const [, setTick] = useState(0);
  const refresh = () => setTick((count) => count + 1);

  const load = (next: MomentumSetup) => {
    setSetup(next);
    setMode(next.mode);
    arrows.current = startingArrows(next);
    drag.current = undefined;
    setCheck(undefined);
    setIsRevealed(false);
    setSelected(0);
  };
  const place = (index: 0 | 1, next: Placed) => {
    arrows.current = index === 0 ? [next, arrows.current[1]] : [arrows.current[0], next];
    setCheck(undefined);
    setIsRevealed(false);
    refresh();
  };
  const reveal = () => {
    arrows.current = solvedArrows(setup);
    setCheck(undefined);
    setIsRevealed(true);
  };
  const moveTo = (index: 0 | 1, tail: Vec) => {
    const { vec } = arrows.current[index];
    const clamped: Vec = [clamp(snap(tail[0]), WORLD.xMin - Math.min(0, vec[0]), WORLD.xMax - Math.max(0, vec[0])), clamp(snap(tail[1]), WORLD.yMin - Math.min(0, vec[1]), WORLD.yMax - Math.max(0, vec[1]))];
    place(index, { tail: clamped, vec });
  };
  const resizeTo = (index: 0 | 1, head: Vec) => {
    const { tail } = arrows.current[index];
    const snapped: Vec = [clamp(snap(head[0]), WORLD.xMin, WORLD.xMax), clamp(snap(head[1]), WORLD.yMin, WORLD.yMax)];
    place(index, { tail, vec: [snapped[0] - tail[0], snapped[1] - tail[1]] });
  };

  const startDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    const [px, py] = pointerPoint(event);
    const partAt = (index: 0 | 1): Drag['part'] | undefined => {
      const placed = arrows.current[index];
      const [tailX, tailY] = screenOf(geometry.current, placed.tail);
      const [headX, headY] = screenOf(geometry.current, headOf(placed));
      if (Math.hypot(px - headX, py - headY) <= HIT_PIXELS) return 'head';

      const onBody = Math.hypot(px - tailX, py - tailY) <= HIT_PIXELS || distanceToSegment(px, py, tailX, tailY, headX, headY) <= BODY_PIXELS;

      return onBody ? 'move' : undefined;
    };
    const index = partAt(1) === undefined ? 0 : 1;
    const part = partAt(index);
    if (!part) return;

    const found = { index, part } as const;

    const [wx, wy] = worldOf(geometry.current, [px, py]);
    const { tail } = arrows.current[found.index];
    drag.current = { ...found, grab: [wx - tail[0], wy - tail[1]] };
    setSelected(found.index);
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const moveDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    const active = drag.current;
    if (!active) return;

    const [wx, wy] = worldOf(geometry.current, pointerPoint(event));
    if (active.part === 'head') resizeTo(active.index, [wx, wy]);
    else moveTo(active.index, [wx - active.grab[0], wy - active.grab[1]]);
  };
  const endDrag = () => {
    drag.current = undefined;
  };

  const names = requiredArrows(setup).map(({ name }) => name);
  const current = arrows.current[selected === 1 ? 1 : 0];
  const slider = (label: string, value: number, update: (value: number) => Placed) => (
    <SliderControl label={label} value={value} text={fixed(value, 1)} min={-WORLD.xMax} max={WORLD.xMax} step={1 / SNAP_PER_SQUARE} onChange={(next) => place(selected === 1 ? 1 : 0, update(next))} />
  );

  return (
    <div>
      <SimulationCanvas
        label="A grid where the student drags momentum arrows nose to tail to build a vector diagram"
        height={{ wide: 480, narrow: 400 }}
        onDraw={({ context, width, height }: CanvasFrame) => {
          geometry.current = drawMomentumGrid(context, width, height, { setup, arrows: arrows.current, check, isRevealed });
        }}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      />
      <ControlBar>
        <SegmentedControl label="Kind of problem" value={mode} options={MODES} onChange={(next) => load(DEFAULTS[next])} />
        <SelectControl label="Arrow to adjust with the sliders" value={String(selected)} options={names.map((name, index) => ({ value: String(index), label: name }))} onChange={(value) => setSelected(Number(value))} />
        {slider('Tail x', current.tail[0], (tailX) => ({ ...current, tail: [tailX, current.tail[1]] }))}
        {slider('Tail y', current.tail[1], (tailY) => ({ ...current, tail: [current.tail[0], tailY] }))}
        {slider('Arrow x-part', current.vec[0], (x) => ({ ...current, vec: [x, current.vec[1]] }))}
        {slider('Arrow y-part', current.vec[1], (y) => ({ ...current, vec: [current.vec[0], y] }))}
        {setup.mode === 'change' && <SliderControl label="Average force on the object, F" value={force} text={`${force} N`} min={1} max={50} step={1} onChange={setForce} />}
        <ButtonRow>
          <ActionButton label="Check" onClick={() => setCheck(checkDiagram(setup, arrows.current))} />
          <ActionButton label="Show answer" onClick={reveal} />
          <ActionButton label="Reset arrows" onClick={() => load(setup)} />
          <ActionButton label="New random set-up" onClick={() => load(randomSetup(setup.mode, Math.random))} />
        </ButtonRow>
        <MechReadout lines={[...statement(setup), ...arrowLines(setup, arrows.current), ...checkLines(check), ...(isRevealed || check?.isCorrect ? answerLines(setup, force) : [])]} />
        <WorkingSteps steps={momentumWorking(setup, force)} />
      </ControlBar>
    </div>
  );
};
