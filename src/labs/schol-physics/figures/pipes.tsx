import { Arrow, curve, Dimension, Sketch, Tag } from '../papers/diagrams/drawing';
import { Axes, createGraph, numberTicks, plotPath } from './graph';

const SOUND_SPEED = 343;
const END_CORRECTION_FACTOR = 0.6;
const PIPE_RADIUS_M = 0.04;
const END_CORRECTION_M = END_CORRECTION_FACTOR * PIPE_RADIUS_M;
const MS_PER_S = 1000;

/** 1/f in milliseconds against the pipe length L in metres, for the first harmonic of a pipe open at both ends. */
export const reciprocalFrequencyMs = (lengthM: number) => ((2 * (lengthM + 2 * END_CORRECTION_M)) / SOUND_SPEED) * MS_PER_S;

/** The same line when the end correction is ignored: it passes through the origin. */
export const idealReciprocalFrequencyMs = (lengthM: number) => ((2 * lengthM) / SOUND_SPEED) * MS_PER_S;

/** The length at which the open-pipe line meets the L axis. */
export const lengthIntercept = -2 * END_CORRECTION_M;

const PIPE_LEFT = 60;
const PIPE_RIGHT = 300;
const ANTINODE_SHIFT = 12;
const PIPE_HEIGHT = 30;
const OPEN_TOP = 40;
const CLOSED_TOP = 160;

/** One pipe wall pair from `PIPE_LEFT` to `PIPE_RIGHT`. */
const PipeWalls = ({ top }: { readonly top: number }) => (
  <g className="c1 thin">
    <line x1={PIPE_LEFT} y1={top} x2={PIPE_RIGHT} y2={top} />
    <line x1={PIPE_LEFT} y1={top + PIPE_HEIGHT} x2={PIPE_RIGHT} y2={top + PIPE_HEIGHT} />
  </g>
);

/** A dashed vertical line where the antinode really sits. */
const AntinodeLine = ({ x, top }: { readonly x: number; readonly top: number }) => <line x1={x} y1={top - 12} x2={x} y2={top + PIPE_HEIGHT + 12} className="guide" />;

/** The two pipes of the page, with L, the radius and the end correction marked. */
export const PipeSituation = () => (
  <Sketch caption="A pipe open at both ends (top) and a pipe closed at one end (bottom). The antinode sits a distance $kr$ outside each open end, so the effective length $L'$ is longer than $L$." viewBox="0 0 400 270">
    <Tag x={200} y={24}>
      open at both ends
    </Tag>
    <PipeWalls top={OPEN_TOP} />
    <AntinodeLine x={PIPE_LEFT - ANTINODE_SHIFT} top={OPEN_TOP} />
    <AntinodeLine x={PIPE_RIGHT + ANTINODE_SHIFT} top={OPEN_TOP} />
    <Dimension from={[PIPE_LEFT, 92]} to={[PIPE_RIGHT, 92]} label="L" />
    <Dimension from={[PIPE_LEFT - ANTINODE_SHIFT, 114]} to={[PIPE_RIGHT + ANTINODE_SHIFT, 114]} label="L'" labelOffset={[0, 14]} />
    <Dimension from={[340, OPEN_TOP]} to={[340, OPEN_TOP + PIPE_HEIGHT]} label="2r" labelOffset={[16, 4]} />
    <Arrow from={[PIPE_LEFT - 34, 30]} to={[PIPE_LEFT - ANTINODE_SHIFT, 30]} label="kr" labelOffset={[-22, -12]} />

    <Tag x={200} y={148}>
      closed at one end
    </Tag>
    <PipeWalls top={CLOSED_TOP} />
    <line x1={PIPE_LEFT} y1={CLOSED_TOP} x2={PIPE_LEFT} y2={CLOSED_TOP + PIPE_HEIGHT} className="c1" strokeWidth={5} />
    <AntinodeLine x={PIPE_RIGHT + ANTINODE_SHIFT} top={CLOSED_TOP} />
    <Dimension from={[PIPE_LEFT, 212]} to={[PIPE_RIGHT, 212]} label="L" />
    <Dimension from={[PIPE_LEFT, 234]} to={[PIPE_RIGHT + ANTINODE_SHIFT, 234]} label="L'" labelOffset={[0, 18]} />
    <Arrow from={[PIPE_RIGHT + 40, 150]} to={[PIPE_RIGHT + ANTINODE_SHIFT, 150]} label="kr" labelOffset={[10, -12]} />
  </Sketch>
);

type Resonance = { readonly kind: 'open' | 'closed'; readonly number: number; readonly name: string; readonly y: number };

const RESONANCES: readonly Resonance[] = [
  { kind: 'open', number: 1, name: 'open, n = 1', y: 42 },
  { kind: 'open', number: 2, name: 'open, n = 2', y: 112 },
  { kind: 'closed', number: 1, name: 'closed, first', y: 182 },
  { kind: 'closed', number: 3, name: 'closed, third', y: 252 },
];
const AMPLITUDE = 18;

/** Displacement envelope along the pipe, u from 0 (left end) to 1 (right end). */
export const displacementShape = (kind: Resonance['kind'], number: number, u: number) => (kind === 'open' ? Math.cos(number * Math.PI * u) : Math.sin((number * Math.PI * u) / 2));

/** Positions u of the displacement nodes and antinodes. */
export const standingWavePositions = (kind: Resonance['kind'], number: number) => {
  const positions = (count: number, offset: number, step: number) => Array.from({ length: count }, (_, index) => (step * index + offset) / number);

  return kind === 'open'
    ? { nodes: positions(number, 0.5, 1), antinodes: positions(number + 1, 0, 1) }
    : { nodes: positions((number + 1) / 2, 0, 2), antinodes: positions((number + 1) / 2, 1, 2) };
};

/** Standing waves in the pipes, drawn as displacement envelopes with N and A. */
export const PipeStandingWaves = () => (
  <Sketch caption="Displacement standing waves: $A$ is a displacement antinode (free air), $N$ a displacement node. A closed end is always a node, an open end an antinode. Pressure nodes and antinodes are the other way round." viewBox="0 0 400 290">
    {RESONANCES.map(({ kind, number, name, y }) => {
      const width = PIPE_RIGHT - PIPE_LEFT;
      const { nodes, antinodes } = standingWavePositions(kind, number);
      const xAt = (u: number) => PIPE_LEFT + u * width;
      const envelope = (sign: number) => curve(PIPE_LEFT, PIPE_RIGHT, (x) => y - sign * AMPLITUDE * displacementShape(kind, number, (x - PIPE_LEFT) / width));

      return (
        <g key={name}>
          <path d={envelope(1)} className="c1 thin" />
          <path d={envelope(-1)} className="c1 thin" />
          {nodes.map((u) => (
            <Tag key={`n${u}`} x={xAt(u)} y={y + 16} tone={2}>
              N
            </Tag>
          ))}
          {antinodes.map((u) => (
            <Tag key={`a${u}`} x={xAt(u)} y={y - AMPLITUDE - 6} tone={4}>
              A
            </Tag>
          ))}
          <Tag x={318} y={y + 4} anchor="start">
            {name}
          </Tag>
        </g>
      );
    })}
  </Sketch>
);

const LINE_GRAPH = createGraph(
  { min: -0.1, max: 0.35, label: 'L (m)', ticks: numberTicks([0.1, 0.2, 0.3]) },
  { min: 0, max: 2.2, label: '1/f (ms)', ticks: numberTicks([1, 2]) },
  { left: 70, right: 330, top: 30, bottom: 175 },
);
const LINE_END_M = 0.33;

/** The straight-line graph of 1/f against L, with its intercepts. */
export const PipeEndCorrectionGraph = () => (
  <Sketch caption="$1/f$ against $L$ for the first harmonic of an open pipe (illustrative: $r = 0.040\ \mathrm{m}$, $k = 0.6$, $v = 343\ \mathrm{m/s}$). The line has gradient $2/v$ and meets the $1/f$ axis at $4kr/v$; extended back it meets the $L$ axis at $-2kr$." viewBox="0 0 400 225">
    <Axes graph={LINE_GRAPH} crossAt={[0, 0]} />
    <path d={plotPath(LINE_GRAPH, idealReciprocalFrequencyMs, 0, LINE_END_M)} className="guide" />
    <path d={plotPath(LINE_GRAPH, reciprocalFrequencyMs, lengthIntercept, LINE_END_M)} className="c1 thin" />
    <circle cx={LINE_GRAPH.x(0)} cy={LINE_GRAPH.y(reciprocalFrequencyMs(0))} r={3.5} className="f2" />
    <circle cx={LINE_GRAPH.x(lengthIntercept)} cy={LINE_GRAPH.y(0)} r={3.5} className="f2" />
    <Tag x={LINE_GRAPH.x(0) - 8} y={LINE_GRAPH.y(reciprocalFrequencyMs(0)) - 8} anchor="end">
      intercept 4kr/v
    </Tag>
    <Tag x={LINE_GRAPH.x(lengthIntercept) - 6} y={LINE_GRAPH.box.bottom - 8} anchor="end">
      -2kr
    </Tag>
    <Tag x={LINE_GRAPH.x(0.2) - 6} y={LINE_GRAPH.y(reciprocalFrequencyMs(0.2)) - 16} anchor="end">
      gradient 2/v
    </Tag>
    <Tag x={LINE_GRAPH.x(0.2)} y={LINE_GRAPH.y(idealReciprocalFrequencyMs(0.2)) + 24} anchor="start">
      line if k = 0
    </Tag>
  </Sketch>
);
