import { Arrow, Diagram, Label } from '../../../components/content/worksheet/Diagram';
import { oneQuestionEach, pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { bindingPerNucleon, MAX_MASS_NUMBER } from '../bindingEnergy';
import { symbolOf } from '../decayEquations';
import { C_SQUARED, FUSION_ENERGY_J, FUSION_MASS_DEFECT_KG, JOULES_PER_MEV } from '../physics';
import { energyTemplates } from './energyTemplates';

type Nucleus = { readonly massNumber: number; readonly protons: number };

const NUCLEI: readonly [Nucleus, ...Nucleus[]] = [
  { massNumber: 4, protons: 2 },
  { massNumber: 16, protons: 8 },
  { massNumber: 56, protons: 26 },
  { massNumber: 235, protons: 92 },
];

const CURVE_ORIGIN_X = 70;
const CURVE_ORIGIN_Y = 230;
const CURVE_WIDTH_PX = 400;
const CURVE_HEIGHT_PX = 170;
const MAX_BINDING_MEV = 10;
const CURVE_STEP = 2;
const TICK_STEP = 60;
const SPEED_OF_LIGHT_TEX = '3.00 \\times 10^{8}\\,\\text{m s}^{-1}';

const curveX = (massNumber: number) => CURVE_ORIGIN_X + (CURVE_WIDTH_PX * massNumber) / MAX_MASS_NUMBER;
const curveY = (binding: number) => CURVE_ORIGIN_Y - (CURVE_HEIGHT_PX * binding) / MAX_BINDING_MEV;

const CURVE_POINTS = Array.from({ length: MAX_MASS_NUMBER / CURVE_STEP }, (_, step) => {
  const massNumber = (step + 1) * CURVE_STEP;

  return `${curveX(massNumber)},${curveY(bindingPerNucleon(massNumber))}`;
}).join(' ');

const TICK_MASS_NUMBERS = Array.from({ length: MAX_MASS_NUMBER / TICK_STEP + 1 }, (_, index) => index * TICK_STEP);

type CurveProps = { readonly nucleus: string; readonly massNumber: number; readonly binding: number };

const CurveFigure = ({ nucleus, massNumber, binding }: CurveProps) => (
  <Diagram width={520} height={290} label={`Graph of binding energy per nucleon in MeV against mass number. The curve rises steeply for the lightest nuclei, peaks at iron-56, then falls slowly for heavier nuclei. The nucleus ${nucleus} is marked with a ring.`}>
    <Arrow from={[CURVE_ORIGIN_X, CURVE_ORIGIN_Y]} to={[CURVE_ORIGIN_X + CURVE_WIDTH_PX + 20, CURVE_ORIGIN_Y]} />
    <Arrow from={[CURVE_ORIGIN_X, CURVE_ORIGIN_Y]} to={[CURVE_ORIGIN_X, CURVE_ORIGIN_Y - CURVE_HEIGHT_PX - 30]} />
    <polyline points={CURVE_POINTS} fill="none" stroke="currentColor" strokeWidth={1.8} />
    <circle cx={curveX(massNumber)} cy={curveY(binding)} r={6} fill="none" stroke="currentColor" strokeWidth={1.6} />
    {TICK_MASS_NUMBERS.map((tick) => (
      <Label key={`mass-${tick}`} x={curveX(tick)} y={CURVE_ORIGIN_Y + 18}>
        {tick}
      </Label>
    ))}
    {[0, MAX_BINDING_MEV / 2, MAX_BINDING_MEV].map((tick) => (
      <Label key={`binding-${tick}`} x={CURVE_ORIGIN_X - 8} y={curveY(tick) + 4} anchor="end">
        {tick}
      </Label>
    ))}
    <Label x={CURVE_ORIGIN_X + CURVE_WIDTH_PX / 2} y={CURVE_ORIGIN_Y + 42}>
      mass number
    </Label>
    <Label x={CURVE_ORIGIN_X} y={20} anchor="start">
      binding energy per nucleon (MeV)
    </Label>
    <circle cx={280} cy={195} r={6} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={292} y={200} anchor="start">
      {`= ${nucleus}`}
    </Label>
  </Diagram>
);

const bindingEnergy: WorksheetTemplate = (random) => {
  const { massNumber, protons } = pick(NUCLEI, random);
  const nucleus = `${symbolOf(protons)}-${massNumber}`;
  const binding = Number(bindingPerNucleon(massNumber).toFixed(2));
  const totalMeV = massNumber * binding;
  const totalJ = totalMeV * JOULES_PER_MEV;
  const massLostKg = totalJ / C_SQUARED;

  return {
    subject: 'Nuclear energy',
    context: `The graph shows the binding energy per nucleon of nuclei. The nucleus ${nucleus} has a binding energy per nucleon of $${binding}\\,\\text{MeV}$. $1\\,\\text{MeV} = ${texNumber(JOULES_PER_MEV, 4)}\\,\\text{J}$ and $c = ${SPEED_OF_LIGHT_TEX}$.`,
    figure: <CurveFigure nucleus={nucleus} massNumber={massNumber} binding={binding} />,
    parts: [
      {
        question: `Calculate the total energy needed to pull apart all of the nucleons in one ${nucleus} nucleus.`,
        model: `Total $= ${massNumber} \\times ${binding} = ${texNumber(totalMeV, 3)}\\,\\text{MeV}$`,
        lines: 3,
      },
      {
        question: `Calculate the mass lost, in kg, when the separate nucleons join to form one ${nucleus} nucleus.`,
        model: `$E = ${texNumber(totalMeV, 3)} \\times ${texNumber(JOULES_PER_MEV, 4)} = ${texNumber(totalJ, 3)}\\,\\text{J}$. $\\Delta m = \\dfrac{E}{c^{2}} = \\dfrac{${texNumber(totalJ, 3)}}{(3.00 \\times 10^{8})^{2}} = ${texNumber(massLostKg, 3)}\\,\\text{kg}$`,
        lines: 5,
      },
      {
        question: 'Explain fully, using the shape of the graph, why energy is released both when a very heavy nucleus splits and when very light nuclei join.',
        model: 'A **higher binding energy per nucleon** means the nucleons are held more tightly, so the nucleus is more stable and has **less mass per nucleon**. The curve **peaks near iron-56**. A very heavy nucleus such as uranium-235 is **below** the peak, so when it splits (**fission**) the fragments have a higher binding energy per nucleon. Very light nuclei are also **below** the peak, so when they join (**fusion**) the product has a higher binding energy per nucleon. Either way the products are more tightly bound, the total mass falls, and the **mass lost is released as energy** ($E = mc^{2}$).',
        lines: 9,
      },
    ],
    points: [
      { level: 'A', text: `Total binding energy $= ${massNumber} \\times ${binding}$.` },
      { level: 'A', text: `Total $= ${texNumber(totalMeV, 3)}\\,\\text{MeV}$.` },
      { level: 'M', text: 'Converts MeV to joules, then divides by $c^{2}$.' },
      { level: 'M', text: `Mass lost $= ${texNumber(massLostKg, 3)}\\,\\text{kg}$.` },
      { level: 'E', text: 'Both fission and fusion move nuclei towards the peak at iron, where binding energy per nucleon is greatest, so mass is lost and released as energy.' },
    ],
  };
};

/** Masses in units of 10^-27 kg: deuteron, triton, helium-4 nucleus and neutron. */
const FUSION_BEFORE_E27 = [3.34358, 5.00736] as const;
const FUSION_AFTER_E27 = [6.64466, 1.67493] as const;
const FUSION_POWERS_MW = [100, 300, 500, 1000] as const;
const WATTS_PER_MEGAWATT = 1e6;

const FUSION_Y = 100;

const FusionFigure = () => (
  <Diagram width={540} height={200} label="A deuterium nucleus and a tritium nucleus move towards each other and fuse. They form a helium-4 nucleus and a neutron, which move apart. The total mass after is less than the total mass before.">
    <circle cx={40} cy={FUSION_Y} r={14} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={40} y={FUSION_Y - 26}>
      H-2
    </Label>
    <Arrow from={[62, FUSION_Y]} to={[104, FUSION_Y]} />
    <circle cx={220} cy={FUSION_Y} r={18} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={220} y={FUSION_Y - 30}>
      H-3
    </Label>
    <Arrow from={[196, FUSION_Y]} to={[156, FUSION_Y]} />
    <Arrow from={[262, FUSION_Y]} to={[322, FUSION_Y]} />
    <circle cx={380} cy={FUSION_Y} r={22} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={380} y={FUSION_Y - 34}>
      He-4
    </Label>
    <circle cx={500} cy={FUSION_Y - 40} r={6} fill="currentColor" />
    <Label x={500} y={FUSION_Y - 56}>
      n
    </Label>
    <Arrow from={[408, FUSION_Y - 10]} to={[480, FUSION_Y - 36]} />
    <Label x={270} y={180}>
      mass after is less than mass before
    </Label>
  </Diagram>
);

const fusionReaction: WorksheetTemplate = (random) => {
  const powerMw = pick(FUSION_POWERS_MW, random);
  const [deuteron, triton] = FUSION_BEFORE_E27;
  const [helium, neutron] = FUSION_AFTER_E27;
  const before = deuteron + triton;
  const after = helium + neutron;
  const reactionsPerSecond = (powerMw * WATTS_PER_MEGAWATT) / FUSION_ENERGY_J;

  return {
    subject: 'Nuclear energy',
    context: `In a fusion reactor a deuterium nucleus (H-2) and a tritium nucleus (H-3) join to form a helium-4 nucleus and a neutron. The masses, in units of $10^{-27}\\,\\text{kg}$, are deuterium nucleus $${deuteron}$, tritium nucleus $${triton}$, helium-4 nucleus $${helium}$ and neutron $${neutron}$. The fusion power of the reactor is $${powerMw}\\,\\text{MW}$. $c = ${SPEED_OF_LIGHT_TEX}$.`,
    figure: <FusionFigure />,
    parts: [
      {
        question: 'Calculate the mass lost in one fusion reaction.',
        model: `Before $= ${deuteron} + ${triton} = ${before.toFixed(5)}$. After $= ${helium} + ${neutron} = ${after.toFixed(5)}$. Mass lost $= ${(before - after).toFixed(5)} \\times 10^{-27} = ${texNumber(FUSION_MASS_DEFECT_KG, 4)}\\,\\text{kg}$`,
        lines: 4,
      },
      {
        question: 'Calculate the energy released in one fusion reaction, and the number of reactions that happen each second in the reactor.',
        model: `$E = \\Delta m\\,c^{2} = ${texNumber(FUSION_MASS_DEFECT_KG, 4)} \\times (3.00 \\times 10^{8})^{2} = ${texNumber(FUSION_ENERGY_J, 3)}\\,\\text{J}$. Reactions per second $= \\dfrac{${powerMw} \\times 10^{6}}{${texNumber(FUSION_ENERGY_J, 3)}} = ${texNumber(reactionsPerSecond, 3)}$`,
        lines: 5,
      },
      {
        question: 'Explain fully where the energy released in fusion comes from, and why the fuel must be heated to a very high temperature for fusion to happen.',
        model: 'The total mass of the helium-4 nucleus and the neutron is **less** than the total mass of the deuterium and tritium nuclei. The missing mass is **converted to energy** ($E = mc^{2}$) and appears as **kinetic energy** of the products. Both nuclei are **positively charged**, so they **repel** each other. To fuse they must get close enough for the **strong nuclear force** to act, which needs them to move very fast and so the fuel must be at a **very high temperature** (millions of degrees) to give the nuclei enough kinetic energy to overcome the repulsion.',
        lines: 9,
      },
    ],
    points: [
      { level: 'A', text: `Mass before $= ${before.toFixed(5)}$ and mass after $= ${after.toFixed(5)}$ (in $10^{-27}\\,\\text{kg}$).` },
      { level: 'A', text: `Mass lost $= ${texNumber(FUSION_MASS_DEFECT_KG, 4)}\\,\\text{kg}$.` },
      { level: 'M', text: `Energy per reaction $= ${texNumber(FUSION_ENERGY_J, 3)}\\,\\text{J}$ from $E = mc^{2}$.` },
      { level: 'M', text: `Reactions per second $= ${texNumber(reactionsPerSecond, 3)}$, the power divided by the energy per reaction.` },
      { level: 'E', text: 'Mass lost is converted to energy; the nuclei repel because both are positive, so they need very high speed (temperature) to get close enough to fuse.' },
    ],
  };
};

export const energyTopicTemplates = [...energyTemplates, bindingEnergy, fusionReaction] as const;

export const energyTopicQuestions = oneQuestionEach(energyTopicTemplates);
