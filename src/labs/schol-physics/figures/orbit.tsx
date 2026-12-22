import { Arrow, Dimension, Sketch, Sym, Tag } from '../papers/diagrams/drawing';
import { Axes, GRAPH_VIEWBOX, KeyPoint, graphScale, pathOf, sampleCurve } from './mechanicsGraph';

const GM = 3.986e14;
const SECONDS_PER_HOUR = 3600;
const EARTH_RADIUS = 6.37e6;
const DEGREES = Math.PI / 180;

/** Period in hours of a circular orbit at radius `metres` from the centre of the Earth. */
export const orbitPeriodHours = (metres: number) => (2 * Math.PI * Math.sqrt(metres ** 3 / GM)) / SECONDS_PER_HOUR;

const CENTRE = [130, 115] as const;
const EARTH_DRAW = 40;
const ORBIT_DRAW = 100;
const SATELLITE_ANGLE = -35 * DEGREES;
const outX = Math.cos(SATELLITE_ANGLE);
const outY = Math.sin(SATELLITE_ANGLE);
const satellite = [CENTRE[0] + ORBIT_DRAW * outX, CENTRE[1] + ORBIT_DRAW * outY] as const;

export const OrbitSituation = () => (
  <Sketch
    caption="Figure: a satellite of mass m circles the Earth (mass M, radius R_E) at radius r from the centre. Gravity F points to the centre and is the only force; the velocity v is along the tangent. The radius r is measured from the centre, not from the surface."
    viewBox="0 0 300 230"
  >
    <circle cx={CENTRE[0]} cy={CENTRE[1]} r={ORBIT_DRAW} className="ring" />
    <circle cx={CENTRE[0]} cy={CENTRE[1]} r={EARTH_DRAW} className="c4 thin" style={{ fill: 'currentColor', fillOpacity: 0.1 }} />
    <Tag x={CENTRE[0] + 10} y={CENTRE[1] + 30}>
      M
    </Tag>
    <Arrow from={CENTRE} to={[CENTRE[0] - EARTH_DRAW, CENTRE[1]]} />
    <Tag x={CENTRE[0] - 22} y={CENTRE[1] - 6}>
      <Sym main="R" sub="E" />
    </Tag>
    <line x1={CENTRE[0]} y1={CENTRE[1]} x2={satellite[0]} y2={satellite[1]} className="guide" />
    <Tag x={CENTRE[0] + 52} y={CENTRE[1] - 8} anchor="start">
      r
    </Tag>
    <circle cx={satellite[0]} cy={satellite[1]} r={5} className="f1" />
    <Tag x={satellite[0] + 10} y={satellite[1] + 4} anchor="start">
      m
    </Tag>
    <Arrow from={satellite} to={[satellite[0] + 50 * outY, satellite[1] - 50 * outX]} tone={2} label="v" labelOffset={[-10, -8]} />
    <Arrow from={satellite} to={[satellite[0] - 35 * outX, satellite[1] - 35 * outY]} tone={4} label="F" labelOffset={[-12, 14]} />
  </Sketch>
);

const GEO_RADIUS = 4.22e7;
const GEO_HEIGHT = GEO_RADIUS - EARTH_RADIUS;
const GEO_CENTRE_X = 60;
const GEO_Y = 60;
const GEO_EARTH_DRAW = 30;
const GEO_SATELLITE_X = GEO_CENTRE_X + (GEO_EARTH_DRAW * GEO_RADIUS) / EARTH_RADIUS;

export const OrbitGeostationary = () => (
  <Sketch
    caption={`Figure: the geostationary radius r = ${GEO_RADIUS.toExponential(2)} m is measured from the centre of the Earth. The height above the surface is h = r - R_E = ${GEO_HEIGHT.toExponential(2)} m. Drawn to scale.`}
    viewBox="0 0 300 160"
  >
    <circle cx={GEO_CENTRE_X} cy={GEO_Y} r={GEO_EARTH_DRAW} className="c4 thin" style={{ fill: 'currentColor', fillOpacity: 0.1 }} />
    <Tag x={GEO_CENTRE_X} y={GEO_Y + 4}>
      Earth
    </Tag>
    <circle cx={GEO_SATELLITE_X} cy={GEO_Y} r={5} className="f1" />
    <Tag x={GEO_SATELLITE_X} y={GEO_Y - 12} anchor="end">
      geostationary satellite
    </Tag>
    <line x1={GEO_CENTRE_X} y1={GEO_Y} x2={GEO_CENTRE_X} y2={145} className="guide" />
    <line x1={GEO_CENTRE_X + GEO_EARTH_DRAW} y1={GEO_Y} x2={GEO_CENTRE_X + GEO_EARTH_DRAW} y2={118} className="guide" />
    <line x1={GEO_SATELLITE_X} y1={GEO_Y} x2={GEO_SATELLITE_X} y2={145} className="guide" />
    <Dimension from={[GEO_CENTRE_X, 112]} to={[GEO_CENTRE_X + GEO_EARTH_DRAW, 112]} label={<Sym main="R" sub="E" />} labelOffset={[0, -6]} />
    <Dimension from={[GEO_CENTRE_X + GEO_EARTH_DRAW, 112]} to={[GEO_SATELLITE_X, 112]} label="h" labelOffset={[0, -6]} />
    <Dimension from={[GEO_CENTRE_X, 140]} to={[GEO_SATELLITE_X, 140]} label="r" labelOffset={[0, -6]} />
  </Sketch>
);

const periodGraph = graphScale(0, 5, 0, 35);
const LOW_RADIUS = 6.77e6;
const metresPerTenMillion = 1e7;
const periodOfUnits = (tenMillions: number) => orbitPeriodHours(tenMillions * metresPerTenMillion);
const LOW_UNITS = LOW_RADIUS / metresPerTenMillion;
const GEO_UNITS = GEO_RADIUS / metresPerTenMillion;

export const OrbitPeriodGraph = () => {
  const scale = periodGraph;

  return (
    <Sketch
      caption="Figure: orbital period against orbital radius from T = 2 pi sqrt(r cubed / GM). The curve rises faster than a straight line (T squared is proportional to r cubed). A 400 km orbit takes about an hour and a half; the geostationary radius gives 24 hours."
      viewBox={GRAPH_VIEWBOX}
    >
      <Axes
        scale={scale}
        xLabel="r (10⁷ m)"
        yLabel="T (hours)"
        xTicks={[0, 1, 2, 3, 4, 5].map((value) => ({ value, label: String(value) }))}
        yTicks={[0, 6, 12, 18, 24, 30].map((value) => ({ value, label: String(value) }))}
      />
      <path d={pathOf(sampleCurve(periodOfUnits, 0.05, 5), scale)} className="c1" />
      <KeyPoint scale={scale} x={LOW_UNITS} y={periodOfUnits(LOW_UNITS)} />
      <KeyPoint scale={scale} x={GEO_UNITS} y={periodOfUnits(GEO_UNITS)} />
      <line x1={scale.x(LOW_UNITS)} y1={scale.y(periodOfUnits(LOW_UNITS))} x2={scale.x(LOW_UNITS)} y2={scale.y(9)} className="guide" />
      <Tag x={scale.x(LOW_UNITS) + 6} y={scale.y(9) - 2} anchor="start" tone={2}>
        400 km: 1.5 h
      </Tag>
      <Tag x={scale.x(GEO_UNITS) - 8} y={scale.y(periodOfUnits(GEO_UNITS)) - 10} anchor="end" tone={2}>
        geostationary: 24 h
      </Tag>
    </Sketch>
  );
};

const CATCH_CENTRE = [120, 115] as const;
const CATCH_EARTH = 40;
const CATCH_ORBIT = 85;
const CATCH_ARC = 62;
const SPIN_ANGLE = -23 * DEGREES;
const at = (radius: number, angle: number) => [CATCH_CENTRE[0] + radius * Math.cos(angle), CATCH_CENTRE[1] + radius * Math.sin(angle)] as const;

export const OrbitCatchUp = () => {
  const [observerX, observerY] = at(CATCH_EARTH, SPIN_ANGLE);
  const [startX, startY] = at(CATCH_EARTH, 0);
  const [arcStartX, arcStartY] = at(CATCH_ARC, 0);
  const [arcEndX, arcEndY] = at(CATCH_ARC, SPIN_ANGLE);
  const [leaderX, leaderY] = at(CATCH_ARC, SPIN_ANGLE / 2);
  const [satelliteX, satelliteY] = at(CATCH_ORBIT, 0);

  return (
    <Sketch
      caption="Figure: seen from above the north pole, one satellite orbit later. The satellite is back at its starting angle, but the Earth has turned through the angle shown, so the observer is no longer under it. The satellite must go on further to catch up, which is why the time between passes is longer than the period."
      viewBox="0 0 320 230"
    >
      <circle cx={CATCH_CENTRE[0]} cy={CATCH_CENTRE[1]} r={CATCH_ORBIT} className="ring" />
      <circle cx={CATCH_CENTRE[0]} cy={CATCH_CENTRE[1]} r={CATCH_EARTH} className="c4 thin" style={{ fill: 'currentColor', fillOpacity: 0.1 }} />
      <line x1={CATCH_CENTRE[0]} y1={CATCH_CENTRE[1]} x2={satelliteX} y2={satelliteY} className="guide" />
      <circle cx={satelliteX} cy={satelliteY} r={5} className="f1" />
      <Tag x={satelliteX + 9} y={satelliteY + 18} anchor="start">
        satellite
      </Tag>
      <circle cx={startX} cy={startY} r={3.5} className="ring" />
      <Tag x={startX + 6} y={startY + 18} anchor="start">
        start
      </Tag>
      <circle cx={observerX} cy={observerY} r={4} className="f2" />
      <Tag x={observerX - 6} y={observerY - 30} tone={2}>
        observer now
      </Tag>
      <path d={`M${arcStartX},${arcStartY} A${CATCH_ARC},${CATCH_ARC} 0 0 0 ${arcEndX},${arcEndY}`} className="ax thin" />
      <line x1={leaderX} y1={leaderY} x2={228} y2={90} className="guide" />
      <Tag x={232} y={94} anchor="start">
        <Sym main="ω" sub="E" /> T
      </Tag>
    </Sketch>
  );
};
