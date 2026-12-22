import { Arrow, Sketch, Sym, Tag } from '../papers/diagrams/drawing';
import { Axes, GRAPH_VIEWBOX, KeyPoint, graphScale, pathOf, sampleCurve } from './mechanicsGraph';

/** Neutron velocity after a head-on elastic collision, as a fraction of its speed before, for a target n times heavier. */
export const neutronVelocityFraction = (n: number) => (1 - n) / (1 + n);

/** Target velocity after the collision as a fraction of the neutron's speed before. */
export const targetVelocityFraction = (n: number) => 2 / (1 + n);

/** Fraction of its kinetic energy the neutron keeps. */
export const energyKept = (n: number) => neutronVelocityFraction(n) ** 2;

const NEUTRON_RADIUS = 12;
const TARGET_RADIUS = 22;
const BEFORE_Y = 55;
const AFTER_Y = 145;

export const CollideSituation = () => (
  <Sketch
    caption="Figure: a neutron of mass m and speed v hits a stationary nucleus of mass nm head-on. Before: only the neutron moves. After: the neutron has velocity v1 and the nucleus v2, with the direction of the first motion taken as positive. For n greater than 1 the neutron rebounds, so v1 is negative."
    viewBox="0 0 400 190"
  >
    <Tag x={12} y={20} anchor="start" bold>
      before
    </Tag>
    <Tag x={12} y={110} anchor="start" bold>
      after
    </Tag>
    <Arrow from={[310, 20]} to={[370, 20]} label="positive" labelOffset={[-30, 16]} />

    <circle cx={80} cy={BEFORE_Y} r={NEUTRON_RADIUS} className="f1" />
    <Arrow from={[98, BEFORE_Y]} to={[160, BEFORE_Y]} tone={2} label="v" labelOffset={[4, -8]} />
    <Tag x={80} y={BEFORE_Y + 30}>
      m
    </Tag>
    <circle cx={260} cy={BEFORE_Y} r={TARGET_RADIUS} className="f4" />
    <Tag x={260} y={BEFORE_Y + 40}>
      nm, at rest
    </Tag>

    <circle cx={160} cy={AFTER_Y} r={NEUTRON_RADIUS} className="f1" />
    <Arrow from={[142, AFTER_Y]} to={[84, AFTER_Y]} tone={2} label={<Sym main="v" sub="1" />} labelOffset={[0, -8]} />
    <Tag x={160} y={AFTER_Y + 30}>
      m
    </Tag>
    <circle cx={260} cy={AFTER_Y} r={TARGET_RADIUS} className="f4" />
    <Arrow from={[286, AFTER_Y]} to={[350, AFTER_Y]} tone={2} label={<Sym main="v" sub="2" />} labelOffset={[0, -8]} />
    <Tag x={260} y={AFTER_Y + 40}>
      nm
    </Tag>
  </Sketch>
);

const speedGraph = graphScale(0, 10, -1.1, 2.1);
const SPEED_X_TICKS = [0, 2, 4, 6, 8, 10].map((value) => ({ value, label: String(value) }));

export const CollideSpeedGraph = () => {
  const scale = speedGraph;

  return (
    <Sketch
      caption="Figure: the speeds after the collision as fractions of v, against n, the mass of the target in units of the neutron mass. The target always moves forward. The neutron stops at n = 1 and rebounds for n above 1, tending to a bounce at speed v for a very heavy target."
      viewBox={GRAPH_VIEWBOX}
    >
      <Axes
        scale={scale}
        axisAt={0}
        xLabel="n = target mass / neutron mass"
        yLabel="velocity / v"
        xTicks={SPEED_X_TICKS}
        yTicks={[-1, 0, 1, 2].map((value) => ({ value, label: String(value) }))}
      />
      <line x1={scale.x(0)} y1={scale.y(-1)} x2={scale.x(10)} y2={scale.y(-1)} className="guide" />
      <line x1={scale.x(1)} y1={scale.y(2.1)} x2={scale.x(1)} y2={scale.y(-1)} className="guide" />
      <path d={pathOf(sampleCurve(targetVelocityFraction, 0, 10), scale)} className="c4" />
      <path d={pathOf(sampleCurve(neutronVelocityFraction, 0, 10), scale)} className="c2" />
      <circle cx={scale.x(1)} cy={scale.y(0)} r={4} className="f2" />
      <circle cx={scale.x(1)} cy={scale.y(1)} r={4} className="f4" />
      <Tag x={scale.x(2.4)} y={scale.y(0.95)} tone={4} anchor="start">
        <Sym main="v" sub="2" /> / v
      </Tag>
      <Tag x={scale.x(4)} y={scale.y(-0.6) - 8} tone={2}>
        <Sym main="v" sub="1" /> / v
      </Tag>
      <Tag x={scale.x(1) + 6} y={scale.y(1.95)} anchor="start">
        n = 1
      </Tag>
      <Tag x={scale.x(10)} y={scale.y(-1) - 6} anchor="end">
        <Sym main="v" sub="1" /> tends to -v
      </Tag>
    </Sketch>
  );
};

const energyGraph = graphScale(0, 20, 0, 1.1);
const CARBON = 12;

export const CollideEnergyGraph = () => {
  const scale = energyGraph;

  return (
    <Sketch
      caption="Figure: the fraction of kinetic energy the neutron keeps in one head-on collision, ((n - 1) / (n + 1)) squared, against n. It is zero for hydrogen-like targets (n = 1) and 0.716 for carbon (n = 12), so a heavy target is a poor moderator."
      viewBox={GRAPH_VIEWBOX}
    >
      <Axes
        scale={scale}
        xLabel="n = target mass / neutron mass"
        yLabel="kinetic energy kept"
        xTicks={[0, 5, 10, 15, 20].map((value) => ({ value, label: String(value) }))}
        yTicks={[
          { value: 0.5, label: '0.5' },
          { value: 1, label: '1' },
        ]}
      />
      <path d={pathOf(sampleCurve(energyKept, 0, 20), scale)} className="c1" />
      <KeyPoint scale={scale} x={CARBON} y={energyKept(CARBON)} />
      <Tag x={scale.x(CARBON) - 8} y={scale.y(energyKept(CARBON)) - 10} anchor="end" tone={2}>
        carbon: 0.716
      </Tag>
    </Sketch>
  );
};
