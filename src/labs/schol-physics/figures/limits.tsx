import { Sketch, Tag } from '../papers/diagrams/drawing';
import { Axes, GRAPH_BOX, GRAPH_VIEWBOX, Level, Marker, Plot, plotPath, createGraph, type GraphAxis } from './graph';

const SPEED = 10;
const GRAVITY = 9.81;
const HEIGHT_METRES = 5;

/** Range of a projectile launched at `degrees` above the horizontal from `heightMetres` above the ground. */
export const projectileRange = (degrees: number, heightMetres: number) => {
  const radians = (degrees * Math.PI) / 180;
  const vertical = SPEED * Math.sin(radians);

  return ((SPEED * Math.cos(radians)) / GRAVITY) * (vertical + Math.sqrt(vertical ** 2 + 2 * GRAVITY * heightMetres));
};

/** Closest approach as a multiple of d0 for a target of mass M hit by a particle of mass m. */
export const recoilApproach = (massRatio: number) => (1 + massRatio) / massRatio;

const ANGLE_AXIS: GraphAxis = {
  min: 0,
  max: 90,
  label: 'α (degrees)',
  ticks: [0, 15, 30, 45, 60, 75, 90].map((value) => ({ value, label: String(value) })),
};
const RANGE_AXIS: GraphAxis = {
  min: 0,
  max: 16,
  label: 'R (m)',
  ticks: [0, 4, 8, 12, 16].map((value) => ({ value, label: String(value) })),
};
const MASS_AXIS: GraphAxis = {
  min: 0,
  max: 5,
  label: 'M / m',
  ticks: [0, 1, 2, 3, 4, 5].map((value) => ({ value, label: String(value) })),
};
const APPROACH_AXIS: GraphAxis = {
  min: 0,
  max: 6,
  label: 'd / d₀',
  ticks: [0, 1, 2, 3, 4, 5, 6].map((value) => ({ value, label: String(value) })),
};
const RANGE_GRAPH = createGraph(ANGLE_AXIS, RANGE_AXIS);
const APPROACH_GRAPH = createGraph(MASS_AXIS, APPROACH_AXIS);

export const LimitsRangeGraph = () => (
  <Sketch
    viewBox={GRAPH_VIEWBOX}
    caption="Range against launch angle for $v = 10\ \mathrm{m/s}$. Setting $h = 0$ recovers the flat ground curve, which peaks at 45 degrees. A launch from 5.0 m is longer at every angle, and at $\alpha = 0$ it is just the fall from rest vertically."
  >
    <Axes graph={RANGE_GRAPH} />
    <Plot d={plotPath(RANGE_GRAPH, (degrees) => projectileRange(degrees, HEIGHT_METRES))} tone={2} />
    <Plot d={plotPath(RANGE_GRAPH, (degrees) => projectileRange(degrees, 0))} />
    <Marker graph={RANGE_GRAPH} at={[45, projectileRange(45, 0)]} label="max at 45°" offset={[-8, 40]} anchor="end" />
    <Tag x={RANGE_GRAPH.x(66)} y={RANGE_GRAPH.y(2.5)} anchor="start">
      h = 0
    </Tag>
    <Tag x={RANGE_GRAPH.x(8)} y={RANGE_GRAPH.y(9.5)} tone={2} anchor="start">
      h = 5.0 m
    </Tag>
  </Sketch>
);

export const LimitsApproachGraph = () => (
  <Sketch
    viewBox={GRAPH_VIEWBOX}
    caption="Closest approach with recoil, $d = d_0(m + M)/M$, against $M/m$. For a heavy target $d$ tends to $d_0$. For a very light target $d$ grows without limit."
  >
    <Axes graph={APPROACH_GRAPH} />
    <Level graph={APPROACH_GRAPH} value={1} />
    <Tag x={GRAPH_BOX.right} y={APPROACH_GRAPH.y(1) + 16} anchor="end">
      M → ∞: d → d₀
    </Tag>
    <Plot d={plotPath(APPROACH_GRAPH, recoilApproach)} />
    <Tag x={APPROACH_GRAPH.x(0.5)} y={GRAPH_BOX.top + 6} anchor="start">
      M → 0: d → ∞
    </Tag>
    <Marker graph={APPROACH_GRAPH} at={[1, recoilApproach(1)]} label="M = m: d = 2d₀" offset={[10, -8]} />
  </Sketch>
);
