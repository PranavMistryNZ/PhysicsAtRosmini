import { Arrow, Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { oneQuestionEach, pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { radiansOf, designSpeed } from '../sims/bank';
import { G0 } from '../sims/mechCommon';
import { EARTH, GRAV, orbitOf } from '../sims/orbit';
import { circularTemplates } from './circularTemplates';

const BEND_RADII_M = [60, 80, 100, 120] as const;
const BANK_ANGLES_DEG = [10, 12, 15, 18] as const;
const BANK_CAR_MASSES_KG = [1000, 1200, 1500] as const;

const ROAD_START = { x: 80, y: 260 } as const;
const ROAD_LENGTH_PX = 500;
const CAR_X_PX = 360;
const CAR_HALF_WIDTH_PX = 30;
const CAR_HEIGHT_PX = 22;
const NORMAL_ARROW_PX = 80;
const WEIGHT_ARROW_PX = 70;
const CENTRE_ARROW_PX = 90;
const LEVEL_LINE_PX = 160;
const ANGLE_LABEL_X_PX = 110;

const BankFigure = ({ degrees }: { readonly degrees: number }) => {
  const angle = radiansOf(degrees);
  const [sin, cos, tan] = [Math.sin(angle), Math.cos(angle), Math.tan(angle)];
  const roadY = (x: number) => ROAD_START.y - (x - ROAD_START.x) * tan;
  const carBase = { x: CAR_X_PX, y: roadY(CAR_X_PX) };
  const carCentre = { x: carBase.x - (CAR_HEIGHT_PX / 2) * sin, y: carBase.y - (CAR_HEIGHT_PX / 2) * cos };

  return (
    <Diagram width={640} height={300} label="A car on a banked road that rises to the right at an angle theta to the horizontal, seen from behind. The centre of the curve is to the left. Arrows show the normal force N perpendicular to the road, the weight mg straight down, and a dashed arrow pointing left towards the centre of the curve.">
      <line x1={ROAD_START.x} y1={ROAD_START.y} x2={ROAD_START.x + ROAD_LENGTH_PX} y2={roadY(ROAD_START.x + ROAD_LENGTH_PX)} stroke="currentColor" strokeWidth={2} />
      <line x1={ROAD_START.x} y1={ROAD_START.y} x2={ROAD_START.x + LEVEL_LINE_PX} y2={ROAD_START.y} stroke="currentColor" strokeWidth={1} strokeDasharray="5 4" />
      <Label x={ROAD_START.x + ANGLE_LABEL_X_PX} y={ROAD_START.y - 4} anchor="start">
        θ
      </Label>
      <g transform={`translate(${carBase.x} ${carBase.y}) rotate(${-degrees})`}>
        <rect x={-CAR_HALF_WIDTH_PX} y={-CAR_HEIGHT_PX} width={2 * CAR_HALF_WIDTH_PX} height={CAR_HEIGHT_PX} fill="none" stroke="currentColor" strokeWidth={1.8} />
      </g>
      <Arrow from={[carCentre.x, carCentre.y]} to={[carCentre.x - NORMAL_ARROW_PX * sin, carCentre.y - NORMAL_ARROW_PX * cos]} />
      <Label x={carCentre.x - NORMAL_ARROW_PX * sin - 10} y={carCentre.y - NORMAL_ARROW_PX * cos} anchor="end">
        N
      </Label>
      <Arrow from={[carCentre.x, carCentre.y]} to={[carCentre.x, carCentre.y + WEIGHT_ARROW_PX]} />
      <Label x={carCentre.x + 10} y={carCentre.y + WEIGHT_ARROW_PX} anchor="start">
        mg
      </Label>
      <line x1={carCentre.x} y1={carCentre.y} x2={carCentre.x - CENTRE_ARROW_PX} y2={carCentre.y} stroke="currentColor" strokeWidth={1} strokeDasharray="5 4" />
      <Label x={carCentre.x - CENTRE_ARROW_PX - 8} y={carCentre.y + 4} anchor="end">
        towards the centre
      </Label>
    </Diagram>
  );
};

const bankedBend: WorksheetTemplate = (random) => {
  const radius = pick(BEND_RADII_M, random);
  const degrees = pick(BANK_ANGLES_DEG, random);
  const mass = pick(BANK_CAR_MASSES_KG, random);
  const angle = radiansOf(degrees);
  const speed = designSpeed(radius, degrees);
  const weight = mass * G0;
  const normal = weight / Math.cos(angle);
  const centripetal = normal * Math.sin(angle);

  return {
    subject: 'Circular motion',
    context: `A road bend is a horizontal circle of radius $${radius}\\,\\text{m}$. The road is banked at $${degrees}^{\\circ}$ to the horizontal. A car of mass $${mass}\\,\\text{kg}$ drives round the bend at the speed at which no sideways friction is needed. Take $g = ${G0}\\,\\text{m s}^{-2}$.`,
    figure: <BankFigure degrees={degrees} />,
    parts: [
      {
        question: 'Calculate the speed at which the car needs no friction from the road.',
        model: `$N\\cos\\theta = mg$ and $N\\sin\\theta = \\dfrac{mv^{2}}{r}$. Dividing, $\\tan\\theta = \\dfrac{v^{2}}{rg}$, so $v = \\sqrt{rg\\tan\\theta} = \\sqrt{${radius} \\times ${G0} \\times \\tan ${degrees}^{\\circ}} = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$`,
        lines: 5,
      },
      {
        question: 'Calculate the normal force on the car from the road, and the size of the centripetal force.',
        model: `$N = \\dfrac{mg}{\\cos\\theta} = \\dfrac{${mass} \\times ${G0}}{\\cos ${degrees}^{\\circ}} = ${texNumber(normal, 3)}\\,\\text{N}$. The centripetal force is $N\\sin\\theta = ${texNumber(normal, 3)} \\times \\sin ${degrees}^{\\circ} = ${texNumber(centripetal, 3)}\\,\\text{N}$`,
        lines: 5,
      },
      {
        question: 'Explain which force provides the centripetal force on the car, and what the road must provide if the car goes round faster than this speed.',
        model: `The normal force is **perpendicular to the banked road**, so it tilts **towards the centre** of the bend. Its **vertical component** $N\\cos\\theta$ balances the weight $mg$, and its **horizontal component** $N\\sin\\theta$ is the only horizontal force, so it provides the **centripetal force**. At a higher speed $\\dfrac{mv^{2}}{r}$ is **larger** than $N\\sin\\theta$ can supply, so the car tends to slide **up the slope**, away from the centre. The road must then provide **friction acting down the slope**, whose horizontal component points towards the centre and makes up the extra centripetal force.`,
        lines: 9,
      },
    ],
    points: [
      { level: 'A', text: `Speed $v = \\sqrt{rg\\tan\\theta} = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'A', text: `Normal force $N = mg/\\cos\\theta = ${texNumber(normal, 3)}\\,\\text{N}$.` },
      { level: 'M', text: `Centripetal force $N\\sin\\theta = ${texNumber(centripetal, 3)}\\,\\text{N}$, the horizontal component of $N$.` },
      { level: 'M', text: 'The vertical component $N\\cos\\theta$ balances the weight, so there is no vertical acceleration.' },
      { level: 'E', text: 'Complete link: a faster car needs more centripetal force than $N\\sin\\theta$, so it tends to slide up the slope and friction down the slope supplies the extra.' },
    ],
  };
};

const ORBIT_HEIGHTS_KM = [400, 800, 1200, 2000] as const;
const SATELLITE_MASSES_KG = [500, 800, 1500] as const;

const METRES_PER_KILOMETRE = 1000;
const EARTH_CENTRE = { x: 320, y: 170 } as const;
const EARTH_RADIUS_PX = 70;
const ORBIT_RADIUS_PX = 130;
const SATELLITE_SIZE_PX = 12;
const FORCE_ARROW_PX = 58;

const OrbitFigure = () => {
  const satelliteY = EARTH_CENTRE.y - ORBIT_RADIUS_PX;
  const radiusEnd = { x: EARTH_CENTRE.x + ORBIT_RADIUS_PX * Math.SQRT1_2, y: EARTH_CENTRE.y + ORBIT_RADIUS_PX * Math.SQRT1_2 };

  return (
    <Diagram width={640} height={320} label="A satellite in a circular orbit around the Earth. The orbit is a dashed circle. An arrow from the satellite points towards the centre of the Earth and is labelled Fg. The orbital radius r is marked from the centre of the Earth to the orbit.">
      <circle cx={EARTH_CENTRE.x} cy={EARTH_CENTRE.y} r={EARTH_RADIUS_PX} fill="none" stroke="currentColor" strokeWidth={2} />
      <circle cx={EARTH_CENTRE.x} cy={EARTH_CENTRE.y} r={ORBIT_RADIUS_PX} fill="none" stroke="currentColor" strokeWidth={1} strokeDasharray="5 4" />
      <circle cx={EARTH_CENTRE.x} cy={EARTH_CENTRE.y} r={3} fill="currentColor" />
      <Label x={EARTH_CENTRE.x} y={EARTH_CENTRE.y + 38}>
        Earth
      </Label>
      <rect x={EARTH_CENTRE.x - SATELLITE_SIZE_PX / 2} y={satelliteY - SATELLITE_SIZE_PX / 2} width={SATELLITE_SIZE_PX} height={SATELLITE_SIZE_PX} fill="currentColor" />
      <Label x={EARTH_CENTRE.x} y={satelliteY - SATELLITE_SIZE_PX - 4}>
        satellite
      </Label>
      <Arrow from={[EARTH_CENTRE.x, satelliteY + SATELLITE_SIZE_PX]} to={[EARTH_CENTRE.x, satelliteY + SATELLITE_SIZE_PX + FORCE_ARROW_PX]} />
      <Label x={EARTH_CENTRE.x + 10} y={satelliteY + 50} anchor="start">
        Fg
      </Label>
      <Measure from={[EARTH_CENTRE.x, EARTH_CENTRE.y]} to={[radiusEnd.x, radiusEnd.y]} label="" />
      <Label x={radiusEnd.x + 10} y={radiusEnd.y + 6} anchor="start">
        r
      </Label>
    </Diagram>
  );
};

const earthSatellite: WorksheetTemplate = (random) => {
  const heightKm = pick(ORBIT_HEIGHTS_KM, random);
  const satelliteMass = pick(SATELLITE_MASSES_KG, random);
  const { r: radius, v: speed, T: period, g: fieldStrength } = orbitOf(heightKm * METRES_PER_KILOMETRE);
  const earthGm = GRAV * EARTH.M;
  const gravity = satelliteMass * fieldStrength;
  const periodMinutes = period / 60;

  return {
    subject: 'Circular motion',
    context: `A satellite of mass $${satelliteMass}\\,\\text{kg}$ orbits the Earth in a circular orbit $${heightKm}\\,\\text{km}$ above the surface. The radius of the Earth is $${texNumber(EARTH.R, 3)}\\,\\text{m}$, the mass of the Earth is $${texNumber(EARTH.M, 3)}\\,\\text{kg}$ and $G = ${texNumber(GRAV, 3)}\\,\\text{N m}^{2}\\text{kg}^{-2}$.`,
    figure: <OrbitFigure />,
    parts: [
      {
        question: 'Calculate the orbital radius and the speed of the satellite.',
        model: `$r = R_E + h = ${texNumber(EARTH.R, 3)} + ${texNumber(heightKm * METRES_PER_KILOMETRE, 3)} = ${texNumber(radius, 3)}\\,\\text{m}$. Gravity provides the centripetal force: $\\dfrac{GMm}{r^{2}} = \\dfrac{mv^{2}}{r}$, so $v = \\sqrt{\\dfrac{GM}{r}} = \\sqrt{\\dfrac{${texNumber(earthGm, 3)}}{${texNumber(radius, 3)}}} = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$`,
        lines: 5,
      },
      {
        question: 'Calculate the period of the orbit, in minutes.',
        model: `$T = \\dfrac{2\\pi r}{v} = \\dfrac{2\\pi \\times ${texNumber(radius, 3)}}{${texNumber(speed, 3)}} = ${texNumber(period, 3)}\\,\\text{s} = ${texNumber(periodMinutes, 3)}\\,\\text{minutes}$`,
        lines: 4,
      },
      {
        question: 'A second satellite with twice the mass orbits at the same height. Explain why its speed is the same, and what happens to the period if the orbit is raised to a greater radius.',
        model: `The gravitational force on the satellite is $F_g = \\dfrac{GMm}{r^{2}} = ${texNumber(gravity, 3)}\\,\\text{N}$ and it provides the centripetal force $\\dfrac{mv^{2}}{r}$. The satellite's mass $m$ appears on **both sides**, so it **cancels** and $v = \\sqrt{GM/r}$ depends only on the **Earth's mass and the orbital radius**: a satellite of twice the mass has the **same speed**. At a **greater radius** $v$ is **smaller**, and the satellite also has a **longer path** $2\\pi r$ to cover, so $T = 2\\pi r / v$ **increases** (from $T^{2} \\propto r^{3}$).`,
        lines: 9,
      },
    ],
    points: [
      { level: 'A', text: `Orbital radius $r = ${texNumber(radius, 3)}\\,\\text{m}$ and speed $v = \\sqrt{GM/r} = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'A', text: `Period $T = 2\\pi r / v = ${texNumber(period, 3)}\\,\\text{s}$ $(${texNumber(periodMinutes, 3)}\\,\\text{minutes})$.` },
      { level: 'M', text: 'Gravity is the centripetal force: $GMm/r^{2} = mv^{2}/r$.' },
      { level: 'M', text: 'The satellite mass cancels, so a heavier satellite has the same speed at the same radius.' },
      { level: 'E', text: 'Complete link: a greater radius gives a smaller speed and a longer path, so the period increases, as in $T^{2} \\propto r^{3}$.' },
    ],
  };
};

export const circTopicTemplates = [...circularTemplates, bankedBend, earthSatellite] as const;

export const circTopicQuestions = oneQuestionEach(circTopicTemplates);
