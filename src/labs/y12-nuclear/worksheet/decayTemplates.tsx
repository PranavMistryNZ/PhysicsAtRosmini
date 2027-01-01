import { Arrow, Diagram, Label } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { daughterOf, nuclideTeX, symbolOf, type Isotope } from '../decayEquations';
import { amountLeft, GRAPH_HALF_LIVES } from '../physics';

const START_ACTIVITIES = [640, 1280, 1920, 2560] as const;
const HALF_LIVES_H = [4, 6, 8, 12] as const;
const HALF_LIVES_ELAPSED = [2, 3, 4] as const;
/** Each starting activity divides exactly by this power of two, so every graph label is a whole number. */
const SAFE_HALF_LIVES = 5;
const SAFE_LIMIT_SHARE = 1.5;

const ORIGIN_X = 70;
const ORIGIN_Y = 230;
const AXIS_WIDTH = 360;
const AXIS_HEIGHT = 200;
const CURVE_STEPS = 60;
const LABELLED_ACTIVITY_HALVINGS = 3;

const curvePoints = (halfLife: number) =>
  Array.from({ length: CURVE_STEPS + 1 }, (_, step) => {
    const halfLives = (GRAPH_HALF_LIVES * step) / CURVE_STEPS;

    return `${ORIGIN_X + (AXIS_WIDTH * step) / CURVE_STEPS},${ORIGIN_Y - AXIS_HEIGHT * amountLeft(1, halfLives * halfLife, halfLife)}`;
  }).join(' ');

type DecayGraphProps = { readonly startActivity: number; readonly halfLife: number };

const DecayGraph = ({ startActivity, halfLife }: DecayGraphProps) => (
  <Diagram width={500} height={290} label={`Graph of the activity of a radioactive sample against time in hours. The activity starts at ${startActivity} counts per minute and falls in a decay curve towards zero.`}>
    <Arrow from={[ORIGIN_X, ORIGIN_Y]} to={[ORIGIN_X + AXIS_WIDTH + 20, ORIGIN_Y]} />
    <Arrow from={[ORIGIN_X, ORIGIN_Y]} to={[ORIGIN_X, ORIGIN_Y - AXIS_HEIGHT - 20]} />
    <polyline points={curvePoints(halfLife)} fill="none" stroke="currentColor" strokeWidth={1.8} />
    {Array.from({ length: GRAPH_HALF_LIVES + 1 }, (_, index) => (
      <Label key={`time-${index}`} x={ORIGIN_X + (AXIS_WIDTH * index) / GRAPH_HALF_LIVES} y={ORIGIN_Y + 18}>
        {index * halfLife}
      </Label>
    ))}
    {Array.from({ length: LABELLED_ACTIVITY_HALVINGS + 1 }, (_, index) => (
      <Label key={`activity-${index}`} x={ORIGIN_X - 8} y={ORIGIN_Y - AXIS_HEIGHT / 2 ** index + 4} anchor="end">
        {startActivity / 2 ** index}
      </Label>
    ))}
    <Label x={ORIGIN_X + AXIS_WIDTH / 2} y={ORIGIN_Y + 40}>
      time (hours)
    </Label>
    <Label x={ORIGIN_X + 20} y={ORIGIN_Y - AXIS_HEIGHT - 26} anchor="start">
      activity (counts per minute)
    </Label>
  </Diagram>
);

const halfLifeGraph: WorksheetTemplate = (random) => {
  const startActivity = pick(START_ACTIVITIES, random);
  const halfLife = pick(HALF_LIVES_H, random);
  const halfLivesElapsed = pick(HALF_LIVES_ELAPSED, random);
  const time = halfLivesElapsed * halfLife;
  const activityAfter = amountLeft(startActivity, time, halfLife);
  const safeLimit = (startActivity / 2 ** SAFE_HALF_LIVES) * SAFE_LIMIT_SHARE;
  const safeTime = SAFE_HALF_LIVES * halfLife;
  const lastUnsafeActivity = amountLeft(startActivity, safeTime - halfLife, halfLife);

  return {
    subject: 'Radioactive decay',
    context: `A sample of a radioactive isotope is monitored. The graph shows how its activity changes with time. The sample is safe to handle once its activity has fallen below $${safeLimit}$ counts per minute.`,
    figure: <DecayGraph startActivity={startActivity} halfLife={halfLife} />,
    parts: [
      {
        question: 'Use the graph to find the half-life of the isotope.',
        model: `The activity falls from $${startActivity}$ to $${startActivity / 2}$ counts per minute, half of its starting value, after $${halfLife}$ hours. Half-life $= ${halfLife}\\,\\text{h}$.`,
        lines: 3,
      },
      {
        question: `Calculate the activity of the sample after $${time}$ hours.`,
        model: `Number of half-lives $= \\dfrac{${time}}{${halfLife}} = ${halfLivesElapsed}$. Activity $= ${startActivity} \\times \\left(\\dfrac{1}{2}\\right)^{${halfLivesElapsed}} = ${texNumber(activityAfter, 3)}$ counts per minute.`,
        lines: 4,
      },
      {
        question: 'Calculate how long it takes for the sample to be safe to handle. Explain why the activity never falls to exactly zero.',
        model: `After $${SAFE_HALF_LIVES - 1}$ half-lives the activity is $${texNumber(lastUnsafeActivity, 3)}$ counts per minute, which is still above $${safeLimit}$. After $${SAFE_HALF_LIVES}$ half-lives it is $${startActivity / 2 ** SAFE_HALF_LIVES}$, which is below the limit. Time $= ${SAFE_HALF_LIVES} \\times ${halfLife} = ${safeTime}\\,\\text{h}$. Each half-life **halves** whatever is left, so there is always some of the isotope remaining: decay is **random**, and the activity gets smaller and smaller but never reaches zero.`,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Half-life $= ${halfLife}\\,\\text{h}$, read from where the activity has halved.` },
      { level: 'A', text: `Activity after $${time}\\,\\text{h}$ $= ${texNumber(activityAfter, 3)}$ counts per minute.` },
      { level: 'M', text: `Uses $${halfLivesElapsed}$ half-lives: the activity halves each time.` },
      { level: 'M', text: `After $${SAFE_HALF_LIVES - 1}$ half-lives the activity is still above the limit, so $${SAFE_HALF_LIVES}$ are needed.` },
      { level: 'E', text: `Time $= ${safeTime}\\,\\text{h}$, and a full reason why the activity only halves and never reaches zero.` },
    ],
  };
};

/** Mass number and proton number. */
const ALPHA_PARENTS: readonly [readonly [number, number], ...(readonly [number, number])[]] = [
  [238, 92],
  [226, 88],
  [222, 86],
  [210, 84],
  [241, 95],
  [239, 94],
];

const BOX_WIDTH = 120;
const BOX_HEIGHT = 44;
const BOX_Y = 60;
const BOX_XS = [20, 200, 380] as const;

const nuclideName = ({ mass, protons }: Isotope) => `${symbolOf(protons)}-${mass}`;

const ChainFigure = ({ nuclides }: { readonly nuclides: readonly [Isotope, Isotope, Isotope] }) => (
  <Diagram width={520} height={130} label={`A decay chain: ${nuclideName(nuclides[0])} decays by alpha emission to ${nuclideName(nuclides[1])}, which decays by beta emission to an unknown nucleus.`}>
    {nuclides.map((nuclide, index) => (
      <g key={BOX_XS[index]}>
        <rect x={BOX_XS[index]} y={BOX_Y} width={BOX_WIDTH} height={BOX_HEIGHT} fill="none" stroke="currentColor" strokeWidth={1.6} />
        <Label x={(BOX_XS[index] ?? 0) + BOX_WIDTH / 2} y={BOX_Y + BOX_HEIGHT / 2 + 5}>
          {index === 2 ? 'X' : nuclideName(nuclide)}
        </Label>
      </g>
    ))}
    <Arrow from={[BOX_XS[0] + BOX_WIDTH, BOX_Y + BOX_HEIGHT / 2]} to={[BOX_XS[1], BOX_Y + BOX_HEIGHT / 2]} />
    <Label x={BOX_XS[0] + BOX_WIDTH + 30} y={BOX_Y + 6}>
      alpha
    </Label>
    <Arrow from={[BOX_XS[1] + BOX_WIDTH, BOX_Y + BOX_HEIGHT / 2]} to={[BOX_XS[2], BOX_Y + BOX_HEIGHT / 2]} />
    <Label x={BOX_XS[1] + BOX_WIDTH + 30} y={BOX_Y + 6}>
      beta
    </Label>
  </Diagram>
);

const decayChain: WorksheetTemplate = (random) => {
  const [mass, protons] = pick(ALPHA_PARENTS, random);
  const parent: Isotope = { mass, protons, decay: 'alpha' };
  const daughter = daughterOf(parent);
  const betaParent: Isotope = { ...daughter, decay: 'beta' };
  const final = daughterOf(betaParent);
  const parentTeX = nuclideTeX(parent.mass, parent.protons, symbolOf(parent.protons));
  const daughterTeX = nuclideTeX(daughter.mass, daughter.protons, symbolOf(daughter.protons));
  const finalTeX = nuclideTeX(final.mass, final.protons, symbolOf(final.protons));
  const alphaTeX = nuclideTeX(4, 2, 'He');
  const betaTeX = '{}^{\\;\\,0}_{-1}e';

  return {
    subject: 'Radioactive decay',
    context: `The nucleus $${parentTeX}$ decays by emitting an alpha particle. Its daughter nucleus then decays by emitting a beta particle to form a nucleus X, as shown in the diagram.`,
    figure: <ChainFigure nuclides={[parent, daughter, final]} />,
    parts: [
      {
        question: `Write the equation for the alpha decay of $${parentTeX}$.`,
        model: `Mass number: $${parent.mass} - 4 = ${daughter.mass}$. Proton number: $${parent.protons} - 2 = ${daughter.protons}$. $${parentTeX} \\rightarrow ${daughterTeX} + ${alphaTeX}$`,
        lines: 3,
      },
      {
        question: `Write the equation for the beta decay of $${daughterTeX}$, and name the nucleus X.`,
        model: `A beta particle has mass number $0$ and charge $-1$, so the mass number stays $${final.mass}$ and the proton number goes **up** by one: $${daughter.protons} + 1 = ${final.protons}$. $${daughterTeX} \\rightarrow ${finalTeX} + ${betaTeX}$. X is $${finalTeX}$, the element ${symbolOf(final.protons)}.`,
        lines: 4,
      },
      {
        question: 'Explain fully what happens in the nucleus in each of the two decays, and why the proton number changes differently.',
        model: `In **alpha decay** the nucleus ejects an alpha particle made of **2 protons and 2 neutrons**, so it loses 4 nucleons and the proton number falls by 2. In **beta decay** a **neutron changes into a proton** and a fast electron is emitted (the beta particle). The number of nucleons stays the same, so the mass number does not change, but there is one more proton, so the proton number goes up by 1. Charge is conserved in both: the total charge before equals the total charge after.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Alpha decay gives $${daughterTeX}$: mass number down by $4$, proton number down by $2$.` },
      { level: 'A', text: `Beta decay gives X $= ${finalTeX}$.` },
      { level: 'M', text: 'Mass numbers and proton numbers add up on both sides of each equation.' },
      { level: 'M', text: 'The beta particle is written with mass number $0$ and charge $-1$.' },
      { level: 'E', text: 'Alpha: 2 protons and 2 neutrons leave. Beta: a neutron becomes a proton and an electron is emitted, so the proton number rises by one with the mass number unchanged.' },
    ],
  };
};

export const decayTemplates = [halfLifeGraph, decayChain] as const;
