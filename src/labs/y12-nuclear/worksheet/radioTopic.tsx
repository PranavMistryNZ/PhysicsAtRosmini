import { Arrow, Diagram, Label } from '../../../components/content/worksheet/Diagram';
import { oneQuestionEach, pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { fmt } from '../../../simulation/format';
import { texNumber } from '../../../simulation/texNumber';
import { C14_HALF_LIFE_YEARS, LIVING_ACTIVITY_BQ_PER_G } from '../carbonDating';
import { amountLeft } from '../physics';
import { decayTemplates } from './decayTemplates';

type RadiationCase = {
  readonly radiation: string;
  readonly example: string;
  /** Share of the unshielded count that still reaches the counter through paper, aluminium and lead. */
  readonly paperPercent: number;
  readonly aluminiumPercent: number;
  readonly leadPercent: number;
  readonly identify: string;
  readonly explanation: string;
};

const RADIATION_CASES: readonly [RadiationCase, ...RadiationCase[]] = [
  {
    radiation: 'alpha',
    example: 'polonium-210',
    paperPercent: 0,
    aluminiumPercent: 0,
    leadPercent: 0,
    identify: 'The count rate falls to **zero** with just a sheet of paper, so the radiation is very easily absorbed: it is **alpha** radiation.',
    explanation: 'An alpha particle is **large, heavy and has a charge of +2**, so it **ionises** the atoms it passes very strongly and gives up its energy over a very short distance. It loses all of its energy in a few centimetres of air, so even a sheet of paper stops it.',
  },
  {
    radiation: 'beta',
    example: 'strontium-90',
    paperPercent: 95,
    aluminiumPercent: 0,
    leadPercent: 0,
    identify: 'Almost all of the radiation passes through paper, but the count rate falls to **zero** with aluminium, so it is **beta** radiation.',
    explanation: 'A beta particle is a **fast electron**, far lighter than an alpha particle and with a charge of only $-1$. It **ionises** less strongly, so it loses energy more slowly and travels further: through paper and metres of air. It is still charged, so it steadily loses its energy by ionisation and is stopped by a few millimetres of aluminium.',
  },
  {
    radiation: 'gamma',
    example: 'cobalt-60',
    paperPercent: 100,
    aluminiumPercent: 90,
    leadPercent: 30,
    identify: 'Paper and aluminium absorb very little, and even thick lead only **reduces** the count rate, so it is the most penetrating: **gamma** radiation.',
    explanation: 'Gamma rays are **electromagnetic waves with no mass and no charge**, so they **ionise** only rarely as they pass through matter. Each ray has only a small chance of being absorbed in each layer, so they travel a long way, and only a thick layer of a dense material such as lead reduces the count rate. It is reduced, not stopped.',
  },
];

const NO_ABSORBER_COUNTS = [400, 600, 800, 1000] as const;
const ALUMINIUM_MM = 10;
const LEAD_MM = 20;
const PERCENT = 100;

const SOURCE_X = 20;
const SOURCE_WIDTH = 70;
const SLOT_X = 216;
const SLOT_WIDTH = 12;
const COUNTER_X = 340;
const COUNTER_WIDTH = 120;
const BEAM_Y = 90;

const AbsorberFigure = () => (
  <Diagram width={520} height={170} label="A radioactive source, an absorber that can be paper, aluminium or lead, and a Geiger counter in a line. Radiation travels from the source, through the absorber, to the counter.">
    <rect x={SOURCE_X} y={BEAM_Y - 22} width={SOURCE_WIDTH} height={44} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={SOURCE_X + SOURCE_WIDTH / 2} y={BEAM_Y - 32}>
      source
    </Label>
    <Arrow from={[SOURCE_X + SOURCE_WIDTH, BEAM_Y]} to={[SLOT_X - 6, BEAM_Y]} />
    <rect x={SLOT_X} y={BEAM_Y - 40} width={SLOT_WIDTH} height={80} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={SLOT_X + SLOT_WIDTH / 2} y={BEAM_Y - 50}>
      absorber
    </Label>
    <Arrow from={[SLOT_X + SLOT_WIDTH + 6, BEAM_Y]} to={[COUNTER_X - 4, BEAM_Y]} />
    <rect x={COUNTER_X} y={BEAM_Y - 30} width={COUNTER_WIDTH} height={60} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={COUNTER_X + COUNTER_WIDTH / 2} y={BEAM_Y + 52}>
      Geiger counter
    </Label>
  </Diagram>
);

const absorberTest: WorksheetTemplate = (random) => {
  const { radiation, example, paperPercent, aluminiumPercent, leadPercent, identify, explanation } = pick(RADIATION_CASES, random);
  const unshielded = pick(NO_ABSORBER_COUNTS, random);
  const through = (percent: number) => (unshielded * percent) / PERCENT;
  const leadCount = through(leadPercent);
  const absorbedPercent = ((unshielded - leadCount) / unshielded) * PERCENT;

  return {
    subject: 'Radioactive decay',
    context: `A student places a source that emits one type of radiation (alpha, beta or gamma) in front of a Geiger counter, and puts different absorbers between them. After the background count is subtracted, the count rate in counts per minute is $${unshielded}$ with no absorber, $${through(paperPercent)}$ with paper, $${through(aluminiumPercent)}$ with $${ALUMINIUM_MM}\\,\\text{mm}$ of aluminium and $${leadCount}$ with $${LEAD_MM}\\,\\text{mm}$ of lead.`,
    figure: <AbsorberFigure />,
    parts: [
      {
        question: 'Identify the type of radiation the source emits. Use the count rates to support your answer.',
        model: `${identify} (A source such as ${example} gives this pattern.)`,
        lines: 4,
      },
      {
        question: `Calculate the percentage of the radiation that is absorbed by the $${LEAD_MM}\\,\\text{mm}$ of lead.`,
        model: `Absorbed $= ${unshielded} - ${leadCount} = ${unshielded - leadCount}$ counts per minute. Percentage $= \\dfrac{${unshielded - leadCount}}{${unshielded}} \\times 100 = ${texNumber(absorbedPercent, 3)}\\%$`,
        lines: 4,
      },
      {
        question: `Explain fully why ${radiation} radiation has this penetrating power, using ionisation.`,
        model: explanation,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Uses the count rates: ${radiation} radiation fits the pattern.` },
      { level: 'A', text: `Absorbed by the lead $= ${texNumber(absorbedPercent, 3)}\\%$.` },
      { level: 'M', text: 'Compares the count rates with each absorber to decide which radiation is present.' },
      { level: 'M', text: `Percentage absorbed $= \\dfrac{${unshielded - leadCount}}{${unshielded}} \\times 100$.` },
      { level: 'E', text: `Links the mass, charge and ionising power of ${radiation} radiation to how far it travels before it loses its energy.` },
    ],
  };
};

const SAMPLE_NAMES = ['wooden bowl', 'charcoal fragment', 'bone fragment', 'cloth scrap'] as const;
const HALF_LIVES_PASSED = [1, 2, 3, 4] as const;

const AXIS_X = 80;
const AXIS_Y = 230;
const AXIS_HEIGHT_PX = 150;
const BAR_WIDTH = 80;
const LIVING_BAR_X = 130;
const SAMPLE_BAR_X = 270;
const ACTIVITY_FIGURES = 3;

type BarsProps = { readonly name: string; readonly sampleActivity: number };

const ActivityBars = ({ name, sampleActivity }: BarsProps) => {
  const sampleHeight = (AXIS_HEIGHT_PX * sampleActivity) / LIVING_ACTIVITY_BQ_PER_G;
  const activityText = fmt(sampleActivity, ACTIVITY_FIGURES);

  return (
    <Diagram width={440} height={270} label={`A bar chart of carbon-14 activity per gram of carbon. The living tree bar is ${LIVING_ACTIVITY_BQ_PER_G} becquerels per gram and the ${name} bar is ${activityText} becquerels per gram.`}>
      <Arrow from={[AXIS_X, AXIS_Y]} to={[AXIS_X, AXIS_Y - AXIS_HEIGHT_PX - 30]} />
      <Arrow from={[AXIS_X, AXIS_Y]} to={[AXIS_X + 340, AXIS_Y]} />
      <Label x={AXIS_X} y={30} anchor="start">
        carbon-14 activity (Bq per gram of carbon)
      </Label>
      <rect x={LIVING_BAR_X} y={AXIS_Y - AXIS_HEIGHT_PX} width={BAR_WIDTH} height={AXIS_HEIGHT_PX} fill="none" stroke="currentColor" strokeWidth={1.6} />
      <Label x={LIVING_BAR_X + BAR_WIDTH / 2} y={AXIS_Y - AXIS_HEIGHT_PX - 8}>
        {LIVING_ACTIVITY_BQ_PER_G}
      </Label>
      <Label x={LIVING_BAR_X + BAR_WIDTH / 2} y={AXIS_Y + 20}>
        living tree
      </Label>
      <rect x={SAMPLE_BAR_X} y={AXIS_Y - sampleHeight} width={BAR_WIDTH} height={sampleHeight} fill="none" stroke="currentColor" strokeWidth={1.6} />
      <Label x={SAMPLE_BAR_X + BAR_WIDTH / 2} y={AXIS_Y - sampleHeight - 8}>
        {activityText}
      </Label>
      <Label x={SAMPLE_BAR_X + BAR_WIDTH / 2} y={AXIS_Y + 20}>
        {name}
      </Label>
    </Diagram>
  );
};

const carbonAge: WorksheetTemplate = (random) => {
  const name = pick(SAMPLE_NAMES, random);
  const halfLives = pick(HALF_LIVES_PASSED, random);
  const ageYears = halfLives * C14_HALF_LIFE_YEARS;
  const sampleActivity = amountLeft(LIVING_ACTIVITY_BQ_PER_G, ageYears, C14_HALF_LIFE_YEARS);
  const fraction = sampleActivity / LIVING_ACTIVITY_BQ_PER_G;
  const activityText = fmt(sampleActivity, ACTIVITY_FIGURES);

  return {
    subject: 'Radioactive decay',
    context: `A ${name} is found at a dig site. Living things have a carbon-14 activity of $${LIVING_ACTIVITY_BQ_PER_G}$ becquerels per gram of carbon. The ${name} has a carbon-14 activity of $${activityText}$ becquerels per gram of carbon. The half-life of carbon-14 is $${C14_HALF_LIFE_YEARS}$ years.`,
    figure: <ActivityBars name={name} sampleActivity={sampleActivity} />,    parts: [
      {
        question: `Calculate how many half-lives of carbon-14 have passed since the tree that made the ${name} died.`,
        model: `Fraction left $= \\dfrac{${activityText}}{${LIVING_ACTIVITY_BQ_PER_G}} \\approx ${texNumber(fraction, 3)} =\\left(\\dfrac{1}{2}\\right)^{${halfLives}}$, so $${halfLives}$ half-lives have passed.`,
        lines: 4,
      },
      {
        question: `Calculate the age of the ${name}.`,
        model: `Age $= ${halfLives} \\times ${C14_HALF_LIFE_YEARS} = ${ageYears}$ years`,
        lines: 3,
      },
      {
        question: 'Explain fully why a living tree has a constant carbon-14 activity but the activity of the wood falls after the tree dies, and why carbon-14 cannot date a fossil that is millions of years old.',
        model: 'A living tree **takes in carbon dioxide** from the air all its life, which contains a small, steady share of radioactive carbon-14, so the carbon-14 that **decays** is replaced and its activity stays constant. When the tree dies it **stops taking in carbon**, so no new carbon-14 is added, and the carbon-14 already there keeps **decaying with a half-life**, so the activity **halves** every half-life. After many half-lives (millions of years is thousands of half-lives) there is **almost no carbon-14 left**, so the activity is lost in the background count and cannot be measured.',
        lines: 9,
      },
    ],
    points: [
      { level: 'A', text: `Fraction left $= ${texNumber(fraction, 3)}$.` },
      { level: 'A', text: `Age $= ${ageYears}$ years.` },
      { level: 'M', text: `Works out that the activity has halved $${halfLives}$ times.` },
      { level: 'M', text: `Age is the number of half-lives, $${halfLives}$, times $${C14_HALF_LIFE_YEARS}$ years.` },
      { level: 'E', text: 'Living things keep replacing carbon-14; after death none is added and it halves each half-life, so after very many half-lives too little is left to measure.' },
    ],
  };
};

export const radioTopicTemplates = [...decayTemplates, absorberTest, carbonAge] as const;

export const radioTopicQuestions = oneQuestionEach(radioTopicTemplates);
