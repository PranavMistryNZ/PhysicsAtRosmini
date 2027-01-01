import { Arrow, Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { G0 } from '../sims/mechCommon';
import { coneMotion, coneRadians } from '../sims/cone';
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

const BOB_MASSES_KG = [0.2, 0.3, 0.4, 0.5] as const;
const STRING_LENGTHS_M = [0.8, 1, 1.2, 1.5] as const;
const STRING_ANGLES_DEG = [20, 25, 30, 35, 40] as const;

const PIVOT = { x: 320, y: 30 } as const;
const STRING_PX = 220;
const TENSION_ARROW_PX = 70;
const WEIGHT_ARROW_PX = 60;
const ORBIT_SQUASH_PX = 14;

const ConeFigure = ({ degrees }: { readonly degrees: number }) => {
  const angle = coneRadians(degrees);
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
  const bob = { x: PIVOT.x + STRING_PX * sin, y: PIVOT.y + STRING_PX * cos };

  return (
    <Diagram width={640} height={340} label="A conical pendulum: a small mass on a string of length L hangs from a fixed point and moves in a horizontal circle of radius r. The string makes an angle theta with the vertical dashed line. Arrows show the tension T along the string and the weight mg pointing down.">
      <line x1={PIVOT.x} y1={PIVOT.y} x2={PIVOT.x} y2={bob.y + 20} stroke="currentColor" strokeWidth={1} strokeDasharray="5 4" />
      <line x1={PIVOT.x} y1={PIVOT.y} x2={bob.x} y2={bob.y} stroke="currentColor" strokeWidth={1.6} />
      <ellipse cx={PIVOT.x} cy={bob.y} rx={STRING_PX * sin} ry={ORBIT_SQUASH_PX} fill="none" stroke="currentColor" strokeWidth={1} strokeDasharray="5 4" />
      <circle cx={bob.x} cy={bob.y} r={9} fill="currentColor" />
      <Arrow from={[bob.x, bob.y]} to={[bob.x - TENSION_ARROW_PX * sin, bob.y - TENSION_ARROW_PX * cos]} />
      <Label x={bob.x - TENSION_ARROW_PX * sin - 10} y={bob.y - TENSION_ARROW_PX * cos} anchor="end">
        T
      </Label>
      <Arrow from={[bob.x, bob.y]} to={[bob.x, bob.y + WEIGHT_ARROW_PX]} />
      <Label x={bob.x + 10} y={bob.y + WEIGHT_ARROW_PX} anchor="start">
        mg
      </Label>
      <Label x={PIVOT.x + 16} y={PIVOT.y + 55} anchor="start">
        θ
      </Label>
      <Label x={PIVOT.x + (STRING_PX * sin) / 2 + 10} y={PIVOT.y + (STRING_PX * cos) / 2} anchor="start">
        L
      </Label>
      <Measure from={[PIVOT.x, bob.y + 40]} to={[bob.x, bob.y + 40]} label="r" side="below" />
    </Diagram>
  );
};

const conicalPendulum: WorksheetTemplate = (random) => {
  const mass = pick(BOB_MASSES_KG, random);
  const length = pick(STRING_LENGTHS_M, random);
  const degrees = pick(STRING_ANGLES_DEG, random);
  const { radius, period, speed, tension, net } = coneMotion({ length, degrees, m: mass });
  const weight = mass * G0;

  return {
    subject: 'Circular motion',
    context: `A small mass of $${texNumber(mass)}\\,\\text{kg}$ hangs on a light string of length $${texNumber(length)}\\,\\text{m}$. The mass is swung round in a horizontal circle so that the string makes an angle of $${degrees}^{\\circ}$ to the vertical, as shown. Take $g = ${G0}\\,\\text{m s}^{-2}$.`,
    figure: <ConeFigure degrees={degrees} />,
    parts: [
      {
        question: 'Calculate the tension in the string.',
        model: `The mass has no vertical acceleration, so $T\\cos\\theta = mg$ and $T = \\dfrac{mg}{\\cos\\theta} = \\dfrac{${texNumber(weight, 3)}}{\\cos ${degrees}^{\\circ}} = ${texNumber(tension, 3)}\\,\\text{N}$`,
        lines: 4,
      },
      {
        question: 'Calculate the speed of the mass and the time it takes for one circle.',
        model: `$r = L\\sin\\theta = ${texNumber(length)} \\times \\sin ${degrees}^{\\circ} = ${texNumber(radius, 3)}\\,\\text{m}$. The centripetal force is $T\\sin\\theta = ${texNumber(net, 3)}\\,\\text{N}$, so $v = \\sqrt{\\dfrac{F r}{m}} = \\sqrt{\\dfrac{${texNumber(net, 3)} \\times ${texNumber(radius, 3)}}{${texNumber(mass)}}} = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$. The period is $\\dfrac{2\\pi r}{v} = ${texNumber(period, 3)}\\,\\text{s}$`,
        lines: 6,
      },
      {
        question: 'Explain which force provides the centripetal force, and why the string can never be exactly horizontal however fast the mass is swung.',
        model: `The centripetal force is the **horizontal component** of the tension, $T\\sin\\theta$, directed towards the centre of the circle. The **vertical component** $T\\cos\\theta$ must balance the weight $mg$, because the mass does not accelerate vertically. If the string were horizontal, $\\cos\\theta = 0$ and there would be **no upward component**, so nothing could balance the weight. As the speed rises, $\\theta$ increases and $T$ grows, but $T\\cos\\theta = mg$ can only be met with the string below the horizontal.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Tension $T = mg / \\cos\\theta = ${texNumber(tension, 3)}\\,\\text{N}$.` },
      { level: 'A', text: `Speed $v = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$ from $r = L\\sin\\theta$ and $T\\sin\\theta = mv^{2}/r$.` },
      { level: 'M', text: `Period $= 2\\pi r / v = ${texNumber(period, 3)}\\,\\text{s}$.` },
      { level: 'M', text: 'The horizontal component $T\\sin\\theta$ is the centripetal force; the vertical component balances $mg$.' },
      { level: 'E', text: 'Complete link: $T\\cos\\theta = mg$ needs a vertical component, so $\\theta$ cannot reach $90^{\\circ}$ at any finite speed.' },
    ],
  };
};

export const circularTemplates = [carOverRise, conicalPendulum] as const;
