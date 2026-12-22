import { Arrow, Dimension, Sketch, Tag } from '../papers/diagrams/drawing';
import { Axes, GRAPH_VIEWBOX, graphScale, pathOf, sampleCurve } from './mechanicsGraph';

const DEGREES = Math.PI / 180;

/** Speed at the bottom as a fraction of the frictionless slider's sqrt(2gh), for rotational inertia I = k m r^2. */
export const rollingSpeedFraction = (k: number) => 1 / Math.sqrt(1 + k);

const RAMP_TOP: [number, number] = [40, 40];
const RAMP_BOTTOM: [number, number] = [300, 150];
const rampAngle = Math.atan2(RAMP_BOTTOM[1] - RAMP_TOP[1], RAMP_BOTTOM[0] - RAMP_TOP[0]);
const BODY_RADIUS = 12;

type BodyKind = 'hoop' | 'disc' | 'sphere';

const BODIES: readonly { readonly kind: BodyKind; readonly along: number }[] = [
  { kind: 'hoop', along: 50 },
  { kind: 'disc', along: 100 },
  { kind: 'sphere', along: 150 },
];

export const RollingSituation = () => (
  <Sketch caption="Figure: a hoop, a solid disc and a solid sphere of equal mass and radius are released from rest at the top of a ramp of height h at angle theta, and roll without slipping." viewBox="0 0 340 190">
    <polygon points={`${RAMP_TOP[0]},${RAMP_TOP[1]} ${RAMP_TOP[0]},${RAMP_BOTTOM[1]} ${RAMP_BOTTOM[0]},${RAMP_BOTTOM[1]}`} className="ax" />
    {BODIES.map(({ kind, along }) => {
      const centreX = RAMP_TOP[0] + along * Math.cos(rampAngle) + BODY_RADIUS * Math.sin(rampAngle);
      const centreY = RAMP_TOP[1] + along * Math.sin(rampAngle) - BODY_RADIUS * Math.cos(rampAngle);

      return (
        <g key={kind}>
          <circle cx={centreX} cy={centreY} r={BODY_RADIUS} className="c1 thin" style={{ fill: kind === 'hoop' ? 'none' : 'currentColor', fillOpacity: kind === 'sphere' ? 0.45 : 0.15 }} />
          <Tag x={centreX + 4} y={centreY - 20} anchor="start">
            {kind}
          </Tag>
        </g>
      );
    })}
    <Dimension from={[22, RAMP_TOP[1]]} to={[22, RAMP_BOTTOM[1]]} label="h" labelOffset={[-8, 4]} />
    <path d={`M${RAMP_BOTTOM[0] - 40},${RAMP_BOTTOM[1]} A40,40 0 0 1 ${RAMP_BOTTOM[0] - 40 * Math.cos(rampAngle)},${RAMP_BOTTOM[1] - 40 * Math.sin(rampAngle)}`} className="ax thin" />
    <Tag x={RAMP_BOTTOM[0] - 58} y={RAMP_BOTTOM[1] - 6}>
      θ
    </Tag>
    <Tag x={RAMP_BOTTOM[0] - 130} y={RAMP_BOTTOM[1] + 22}>
      all start from rest
    </Tag>
  </Sketch>
);

const SLOPE_DEGREES = 25;
const downX = Math.cos(SLOPE_DEGREES * DEGREES);
const downY = Math.sin(SLOPE_DEGREES * DEGREES);
const BODY_CENTRE = [190, 100] as const;
const FORCE_LENGTH = 50;
const FORM_RADIUS = 22;
const contact = [BODY_CENTRE[0] - downY * FORM_RADIUS, BODY_CENTRE[1] + downX * FORM_RADIUS] as const;
const slopeEnd = [contact[0] + downX * 150, contact[1] + downY * 150] as const;
const slopeStart = [contact[0] - downX * 150, contact[1] - downY * 150] as const;

export const RollingForces = () => (
  <Sketch
    caption="Figure: forces on a rolling body on a slope at angle theta. Weight mg acts down. The normal force N is perpendicular to the slope and static friction f acts up the slope at the contact point. The dashed components of mg are mg sin(theta) along the slope and mg cos(theta) into it."
    viewBox="0 0 340 200"
  >
    <polygon points={`${slopeStart[0]},${slopeStart[1]} ${slopeEnd[0]},${slopeEnd[1]} ${slopeStart[0]},${slopeEnd[1]}`} className="ax" />
    <circle cx={BODY_CENTRE[0]} cy={BODY_CENTRE[1]} r={FORM_RADIUS} className="c1 thin" style={{ fill: 'currentColor', fillOpacity: 0.12 }} />
    <Arrow from={BODY_CENTRE} to={[BODY_CENTRE[0], BODY_CENTRE[1] + FORCE_LENGTH]} tone={2} label="mg" labelOffset={[8, 12]} />
    <Arrow
      from={BODY_CENTRE}
      to={[BODY_CENTRE[0] + downY * FORCE_LENGTH, BODY_CENTRE[1] - downX * FORCE_LENGTH]}
      tone={4}
      label="N"
      labelOffset={[6, -4]}
    />
    <Arrow from={contact} to={[contact[0] - downX * 45, contact[1] - downY * 45]} tone={5} label="f" labelOffset={[-6, -6]} anchor="end" />
    <Arrow
      from={BODY_CENTRE}
      to={[BODY_CENTRE[0] + downX * FORCE_LENGTH * downY, BODY_CENTRE[1] + downY * FORCE_LENGTH * downY]}
      tone={2}
      dashed
      label="mg sin θ"
      labelOffset={[8, 8]}
    />
    <Arrow
      from={BODY_CENTRE}
      to={[BODY_CENTRE[0] - downY * FORCE_LENGTH * downX, BODY_CENTRE[1] + downX * FORCE_LENGTH * downX]}
      tone={2}
      dashed
      label="mg cos θ"
      labelOffset={[-6, 14]}
      anchor="end"
    />
    <path d={`M${slopeEnd[0] - 40},${slopeEnd[1]} A40,40 0 0 1 ${slopeEnd[0] - 40 * downX},${slopeEnd[1] - 40 * downY}`} className="ax thin" />
    <Tag x={slopeEnd[0] - 56} y={slopeEnd[1] - 6}>
      θ
    </Tag>
  </Sketch>
);

const SHAPES = [
  { name: 'sphere', k: 0.4, isBelow: true, anchor: 'end' },
  { name: 'disc', k: 0.5, isBelow: false, anchor: 'start' },
  { name: 'shell', k: 2 / 3, isBelow: true, anchor: 'start' },
  { name: 'hoop', k: 1, isBelow: false, anchor: 'start' },
] as const;

const graph = graphScale(0, 1.2, 0, 1.1);
const LABEL_GAP = 4;
const LABEL_LOW = 170;
const LABEL_HIGH = 150;

export const RollingGraph = () => (
  <Sketch
    caption="Figure: speed at the bottom against k, where I = k m r squared, plotted from v = sqrt(2gh / (1 + k)) as a fraction of the sliding speed sqrt(2gh). k = 0 is a frictionless slider; the sphere, disc, thin shell and hoop are marked. A larger k is slower."
    viewBox={GRAPH_VIEWBOX}
  >
    <Axes
      scale={graph}
      xLabel="k = I / (m r²)"
      yLabel="v / √(2gh)"
      xTicks={[0, 0.2, 0.4, 0.6, 0.8, 1, 1.2].map((value) => ({ value, label: String(value) }))}
      yTicks={[
        { value: 0.5, label: '0.5' },
        { value: 1, label: '1' },
      ]}
    />
    <path d={pathOf(sampleCurve(rollingSpeedFraction, 0, 1.2), graph)} className="c1" />
    <circle cx={graph.x(0)} cy={graph.y(1)} r={4} className="f2" />
    <Tag x={graph.x(0) + 10} y={graph.y(1) - 8} anchor="start" tone={2}>
      slider (k = 0)
    </Tag>
    {SHAPES.map(({ name, k, isBelow, anchor }) => (
      <g key={name}>
        <line x1={graph.x(k)} y1={graph.y(rollingSpeedFraction(k))} x2={graph.x(k)} y2={190} className="guide" />
        <circle cx={graph.x(k)} cy={graph.y(rollingSpeedFraction(k))} r={4} className="f4" />
        <Tag x={graph.x(k) + (anchor === 'end' ? -LABEL_GAP : LABEL_GAP)} y={isBelow ? LABEL_LOW : LABEL_HIGH} anchor={anchor} tone={4}>
          {name}
        </Tag>
      </g>
    ))}
  </Sketch>
);
