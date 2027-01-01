import { Arrow, Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { G0 } from '../sims/mechCommon';
import { middleForce } from '../sims/rise';

const CAR_MASSES_KG = [900, 1100, 1300, 1500] as const;
const RISE_RADII_M = [40, 50, 60, 80] as const;
const CAR_SPEEDS_M_PER_S = [10, 12, 14, 15] as const;

const CENTRE = { x: 320, y: 310 } as const;
const ROAD_RADIUS_PX = 200;
const ROAD_HALF_SPAN_PX = 140;
const CAR_HALF_WIDTH_PX = 35;
const TOP_Y = CENTRE.y - ROAD_RADIUS_PX;
const ROAD_END_Y = CENTRE.y - Math.sqrt(ROAD_RADIUS_PX ** 2 - ROAD_HALF_SPAN_PX ** 2);

const RiseFigure = () => (
  <Diagram width={640} height={340} label="A car at the top of a circular hump in the road. The centre of the circle is below the car, and the radius r is marked. Arrows show the weight mg pointing down and the support force N pointing up.">
    <path d={`M ${CENTRE.x - ROAD_HALF_SPAN_PX} ${ROAD_END_Y} A ${ROAD_RADIUS_PX} ${ROAD_RADIUS_PX} 0 0 1 ${CENTRE.x + ROAD_HALF_SPAN_PX} ${ROAD_END_Y}`} fill="none" stroke="currentColor" strokeWidth={2} />
    <rect x={CENTRE.x - CAR_HALF_WIDTH_PX} y={TOP_Y - 22} width={2 * CAR_HALF_WIDTH_PX} height={22} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Arrow from={[CENTRE.x + 20, TOP_Y - 22]} to={[CENTRE.x + 20, TOP_Y - 72]} />
    <Label x={CENTRE.x + 30} y={TOP_Y - 60} anchor="start">
      N
    </Label>
    <Arrow from={[CENTRE.x - 20, TOP_Y - 11]} to={[CENTRE.x - 20, TOP_Y + 50]} />
    <Label x={CENTRE.x - 30} y={TOP_Y + 40} anchor="end">
      mg
    </Label>
    <line x1={CENTRE.x} y1={TOP_Y} x2={CENTRE.x} y2={CENTRE.y} stroke="currentColor" strokeWidth={1} strokeDasharray="5 4" />
    <circle cx={CENTRE.x} cy={CENTRE.y} r={3} fill="currentColor" />
    <Measure from={[CENTRE.x + 90, TOP_Y + 2]} to={[CENTRE.x + 90, CENTRE.y]} label="r" side="right" />
    <Label x={CENTRE.x} y={CENTRE.y + 20}>
      centre of the circle
    </Label>
  </Diagram>
);

const carOverRise: WorksheetTemplate = (random) => {
  const mass = pick(CAR_MASSES_KG, random);
  const radius = pick(RISE_RADII_M, random);
  const speed = pick(CAR_SPEEDS_M_PER_S, random);
  const weight = mass * G0;
  const centripetal = (mass * speed * speed) / radius;
  const support = middleForce({ dip: false, v: speed, r: radius, m: mass });
  const maxSpeed = Math.sqrt(G0 * radius);

  return {
    subject: 'Circular motion',
    context: `A car of mass $${mass}\\,\\text{kg}$ drives at a constant speed of $${speed}\\,\\text{m s}^{-1}$ over the top of a hump in the road. At the top the road is part of a circle of radius $${radius}\\,\\text{m}$, as shown. Take $g = ${G0}\\,\\text{m s}^{-2}$.`,
    figure: <RiseFigure />,
    parts: [
      {
        question: 'Calculate the size of the centripetal force on the car at the top of the hump.',
        model: `$F_c = \\dfrac{mv^{2}}{r} = \\dfrac{${mass} \\times ${speed}^{2}}{${radius}} = ${texNumber(centripetal, 3)}\\,\\text{N}$`,
        lines: 3,
      },
      {
        question: 'Calculate the support force N from the road on the car at the top of the hump.',
        model: `$mg - N = \\dfrac{mv^{2}}{r}$, so $N = ${mass} \\times ${G0} - ${texNumber(centripetal, 3)} = ${texNumber(weight, 3)} - ${texNumber(centripetal, 3)} = ${texNumber(support, 3)}\\,\\text{N}$`,
        lines: 4,
      },
      {
        question: 'Explain why the passengers feel lighter at the top of the hump, and show by calculation the greatest speed at which the car can stay on the road there.',
        model: `The centre of the circle is **below** the car, so the **net force** must point **down**, towards the centre. The weight is the only downward force besides the support force, so $N$ must be **less than** $mg$: the road pushes up less, and the passengers feel lighter. As the speed rises, $\\dfrac{mv^{2}}{r}$ rises and $N$ falls. The car leaves the road when $N = 0$, so $mg = \\dfrac{mv^{2}}{r}$ and $v_{\\text{max}} = \\sqrt{gr} = \\sqrt{${G0} \\times ${radius}} = ${texNumber(maxSpeed, 3)}\\,\\text{m s}^{-1}$. The car's speed of $${speed}\\,\\text{m s}^{-1}$ is below this, so it stays on the road.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Centripetal force $= ${texNumber(centripetal, 3)}\\,\\text{N}$.` },
      { level: 'A', text: `Support force $N = ${texNumber(support, 3)}\\,\\text{N}$.` },
      { level: 'M', text: 'Net force is towards the centre (down), so $mg - N = mv^{2}/r$ and $N < mg$.' },
      { level: 'M', text: `The car leaves the road when $N = 0$, so $v_{\\text{max}} = \\sqrt{gr} = ${texNumber(maxSpeed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'E', text: 'Complete link: net force down gives less support, so the passengers feel lighter; faster means less support until $N = 0$, and the given speed is below $v_{\\text{max}}$.' },
    ],
  };
};

export const circularTemplates = [carOverRise] as const;
