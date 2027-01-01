import { Arrow, Dimension, Rotation, Sketch, Sym, Tag, curve } from './drawing';

const GROUND_Y = 190;
const LAUNCH_X = 50;
const RANGE_PX = 300;
const PEAK_PX = 100;
const LAUNCH_RAD = (55 * Math.PI) / 180;

const trajectoryY = (x: number) => {
  const t = (x - LAUNCH_X) / RANGE_PX;

  return GROUND_Y - 4 * PEAK_PX * t * (1 - t);
};

type ProjectileProps = { readonly hasDrag: boolean };

const Projectile = ({ hasDrag }: ProjectileProps) => {
  const peakX = LAUNCH_X + RANGE_PX / 2;

  return (
    <g>
      <line x1={LAUNCH_X - 20} y1={GROUND_Y} x2={LAUNCH_X + RANGE_PX + 30} y2={GROUND_Y} className="c1" />
      <path d={curve(LAUNCH_X, LAUNCH_X + RANGE_PX, trajectoryY)} className="c4 thin dash" fill="none" />
      <Arrow from={[LAUNCH_X, GROUND_Y]} to={[LAUNCH_X + 60 * Math.cos(LAUNCH_RAD), GROUND_Y - 60 * Math.sin(LAUNCH_RAD)]} tone={4} label="v" labelOffset={[-8, -8]} />
      <path d={`M${LAUNCH_X + 36},${GROUND_Y} A36,36 0 0 0 ${LAUNCH_X + 36 * Math.cos(LAUNCH_RAD)},${GROUND_Y - 36 * Math.sin(LAUNCH_RAD)}`} className="ax" />
      <Tag x={LAUNCH_X + 46} y={GROUND_Y - 8} anchor="start">
        θ
      </Tag>
      <Dimension from={[LAUNCH_X, GROUND_Y + 24]} to={[LAUNCH_X + RANGE_PX, GROUND_Y + 24]} label="d" labelOffset={[0, 16]} />
      <circle cx={peakX} cy={trajectoryY(peakX)} r={6} className="f4" />
      <Arrow from={[peakX, trajectoryY(peakX)]} to={[peakX, trajectoryY(peakX) + 44]} tone={2} label="mg" labelOffset={[6, 6]} />
      {hasDrag ? <Arrow from={[peakX, trajectoryY(peakX)]} to={[peakX - 52, trajectoryY(peakX)]} tone={5} label="drag" labelOffset={[0, -8]} anchor="middle" /> : null}
    </g>
  );
};

export const Q2021_3aDiagram = () => (
  <Sketch
    caption="A ball is launched at speed $v$ and angle $\theta$ above the horizontal and lands a horizontal distance $d$ away at the same height. With no air resistance only the weight $mg$ acts, so the horizontal velocity stays constant and the vertical motion has acceleration $g$ downward."
    viewBox="0 0 420 240"
  >
    <Projectile hasDrag={false} />
  </Sketch>
);

export const Q2021_3bDiagram = () => (
  <Sketch
    caption="The same launch with air resistance. A drag force acts opposite to the velocity, here shown at the top of the flight pointing backwards (horizontal), as well as the weight $mg$. The range $d$ is now shorter."
    viewBox="0 0 420 240"
  >
    <Projectile hasDrag />
  </Sketch>
);

const SLOPE_RAD = (22 * Math.PI) / 180;
const SLOPE_COS = Math.cos(SLOPE_RAD);
const SLOPE_SIN = Math.sin(SLOPE_RAD);
const BOTTOM: readonly [number, number] = [50, 200];
const SLOPE_LENGTH_PX = 320;
const BALL_RADIUS_PX = 18;

export const Q2021_3dDiagram = () => {
  const [bottomX, bottomY] = BOTTOM;
  const topX = bottomX + SLOPE_LENGTH_PX * SLOPE_COS;
  const topY = bottomY - SLOPE_LENGTH_PX * SLOPE_SIN;
  const along = 220;
  const contactX = bottomX + along * SLOPE_COS;
  const contactY = bottomY - along * SLOPE_SIN;
  const centreX = contactX - BALL_RADIUS_PX * SLOPE_SIN;
  const centreY = contactY - BALL_RADIUS_PX * SLOPE_COS;

  return (
    <Sketch
      caption="A ball of mass $m$ and radius $R$ rolls without slipping up a slope. It starts at the bottom with speed $v_i$ and has speed $v$ when it has risen a height $h$. The forces are the weight $mg$, the normal force $N$ and static friction $f$ acting up the slope at the contact point. It spins with angular speed $\omega$, $v = \omega R$."
      viewBox="0 0 420 250"
    >
      <path d={`M${bottomX},${bottomY} L${topX},${topY} V${bottomY} Z`} className="c1" fillOpacity={0.1} />
      <line x1={bottomX} y1={bottomY} x2={topX} y2={bottomY} className="guide" />
      <Tag x={bottomX + 50} y={bottomY - 6}>
        θ
      </Tag>
      <Dimension from={[contactX + 20, bottomY]} to={[contactX + 20, contactY]} label="h" labelOffset={[10, 6]} />
      <circle cx={centreX} cy={centreY} r={BALL_RADIUS_PX} className="f4" fillOpacity={0.5} />
      <Rotation centre={[centreX, centreY]} radius={BALL_RADIUS_PX - 7} startDegrees={200} endDegrees={340} tone={4} />
      <Tag x={centreX} y={centreY + 4} tone={4}>
        ω
      </Tag>
      <Arrow from={[centreX, centreY]} to={[centreX, centreY + 58]} tone={2} label="mg" labelOffset={[6, 6]} />
      <Arrow from={[contactX, contactY]} to={[contactX - 56 * SLOPE_SIN, contactY - 56 * SLOPE_COS]} tone={3} label="N" labelOffset={[-6, -4]} anchor="end" />
      <Arrow from={[contactX, contactY]} to={[contactX + 50 * SLOPE_COS, contactY - 50 * SLOPE_SIN]} tone={5} label="f" labelOffset={[8, 14]} />
      <Arrow from={[centreX + 24 * SLOPE_COS - 12 * SLOPE_SIN, centreY - 24 * SLOPE_SIN - 12 * SLOPE_COS]} to={[centreX + 70 * SLOPE_COS - 12 * SLOPE_SIN, centreY - 70 * SLOPE_SIN - 12 * SLOPE_COS]} tone={1} label="v" labelOffset={[4, -6]} />
      <Arrow from={[bottomX, bottomY - 14]} to={[bottomX + 44 * SLOPE_COS, bottomY - 14 - 44 * SLOPE_SIN]} tone={1} label={<Sym main="v" sub="i" />} labelOffset={[4, -6]} />
      <circle cx={bottomX} cy={bottomY - 14} r={3} className="f1" />
    </Sketch>
  );
};
