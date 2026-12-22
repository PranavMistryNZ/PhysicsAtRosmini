import { Arrow, Dimension, Rotation, Sketch, Sym, Tag } from './drawing';

const EARTH_X = 210;
const EARTH_Y = 125;
const EARTH_RADIUS_PX = 50;
const ORBIT_RADIUS_PX = 100;

export const Q2016_3Diagram = () => {
  const satelliteX = EARTH_X + ORBIT_RADIUS_PX;

  return (
    <Sketch
      caption="Looking down on the north pole. A satellite of mass $m$ orbits the Earth (radius $R_E$) at height $h$, so the orbit radius is $r = R_E + h$. Gravity $F_g$ is the only force and points to the centre, and the velocity $v$ is tangent to the circular orbit. The Earth rotates in the same direction as the satellite."
      viewBox="0 0 420 250"
    >
      <circle cx={EARTH_X} cy={EARTH_Y} r={EARTH_RADIUS_PX} className="f4" fillOpacity={0.35} />
      <circle cx={EARTH_X} cy={EARTH_Y} r={ORBIT_RADIUS_PX} className="c1 thin dash" fill="none" />
      <Tag x={EARTH_X} y={EARTH_Y + 4}>
        Earth
      </Tag>
      <Rotation centre={[EARTH_X, EARTH_Y]} radius={EARTH_RADIUS_PX - 10} startDegrees={200} endDegrees={320} tone={4} />
      <Tag x={EARTH_X} y={EARTH_Y - EARTH_RADIUS_PX + 26} tone={4}>
        rotation
      </Tag>
      <Dimension from={[EARTH_X, EARTH_Y]} to={[EARTH_X - EARTH_RADIUS_PX * 0.7, EARTH_Y + EARTH_RADIUS_PX * 0.7]} label={<Sym main="R" sub="E" />} labelOffset={[10, 22]} />
      <Dimension from={[EARTH_X, EARTH_Y + 90]} to={[EARTH_X + ORBIT_RADIUS_PX, EARTH_Y + 90]} label="r" labelOffset={[0, 16]} />
      <circle cx={satelliteX} cy={EARTH_Y} r={6} className="f3b" />
      <Tag x={satelliteX + 10} y={EARTH_Y - 10} anchor="start" tone={3}>
        satellite m
      </Tag>
      <Arrow from={[satelliteX, EARTH_Y]} to={[satelliteX - 48, EARTH_Y]} tone={2} label={<Sym main="F" sub="g" />} labelOffset={[0, -10]} anchor="middle" />
      <Arrow from={[satelliteX, EARTH_Y]} to={[satelliteX, EARTH_Y + 56]} tone={4} label="v" labelOffset={[10, 6]} />
      <Dimension from={[satelliteX + 90, EARTH_Y - EARTH_RADIUS_PX]} to={[satelliteX + 90, EARTH_Y]} label="h" labelOffset={[10, 4]} />
    </Sketch>
  );
};

const VIEW_CENTRE_X = 150;
const VIEW_CENTRE_Y = 125;
const VIEW_RADIUS_PX = 80;
const SPAN_RAD = (50 * Math.PI) / 180;

export const Q2016_3dDiagram = () => {
  const observerX = VIEW_CENTRE_X + VIEW_RADIUS_PX;
  const satelliteY = VIEW_CENTRE_Y - VIEW_RADIUS_PX * Math.tan(SPAN_RAD);

  return (
    <Sketch
      caption="Observer $P$ on the Earth's surface can see the satellite only while it is above the horizon. The horizon line at $P$ is the tangent to the Earth, perpendicular to the radius $R_E$. At the limit the satellite is at orbit radius $r$ from the centre, and the angle at the centre between $P$ and the satellite is $\alpha$, with $\cos\alpha = R_E / r$."
      viewBox="0 0 420 250"
    >
      <circle cx={VIEW_CENTRE_X} cy={VIEW_CENTRE_Y} r={VIEW_RADIUS_PX} className="f4" fillOpacity={0.3} />
      <line x1={VIEW_CENTRE_X} y1={VIEW_CENTRE_Y} x2={observerX} y2={VIEW_CENTRE_Y} className="c1" />
      <circle cx={observerX} cy={VIEW_CENTRE_Y} r={4} className="f2" />
      <Tag x={observerX + 8} y={VIEW_CENTRE_Y + 16} anchor="start" tone={2}>
        P (observer)
      </Tag>
      <line x1={observerX} y1={VIEW_CENTRE_Y - 100} x2={observerX} y2={VIEW_CENTRE_Y + 100} className="c3 thin dash" />
      <Tag x={observerX + 8} y={VIEW_CENTRE_Y + 96} anchor="start" tone={3}>
        horizon
      </Tag>
      <line x1={VIEW_CENTRE_X} y1={VIEW_CENTRE_Y} x2={observerX} y2={satelliteY} className="c1" />
      <circle cx={observerX} cy={satelliteY} r={5} className="f5" />
      <Tag x={observerX + 10} y={satelliteY + 4} anchor="start" tone={5}>
        satellite (orbit radius r)
      </Tag>
      <Rotation centre={[VIEW_CENTRE_X, VIEW_CENTRE_Y]} radius={34} startDegrees={0} endDegrees={-50} />
      <Tag x={VIEW_CENTRE_X + 44} y={VIEW_CENTRE_Y - 12} anchor="start">
        α
      </Tag>
      <Tag x={VIEW_CENTRE_X + 36} y={VIEW_CENTRE_Y + 18} anchor="start">
        <Sym main="R" sub="E" />
      </Tag>
    </Sketch>
  );
};
