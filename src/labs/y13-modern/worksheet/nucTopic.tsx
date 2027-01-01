import { Arrow, Diagram, Label } from '../../../components/content/worksheet/Diagram';
import { oneQuestionEach, pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { fixed } from '../../../simulation/format';
import { texNumber } from '../../../simulation/texNumber';
import { JOULES_PER_MEV, MEV_PER_U } from '../sims/nuclides';
import { chargeTotal, massTotal, nucleonTotal, type Particle, REACTIONS, type Reaction, reactionEnergy } from '../sims/reactions';
import { nuclearTemplates } from './nuclearTemplates';

const MASS_PLACES = 6;

const ELEMENT_NAMES: Readonly<Record<string, string>> = { H: 'hydrogen', He: 'helium', Ra: 'radium', Rn: 'radon', U: 'uranium', Th: 'thorium' };

/** Hydrogen-2 and hydrogen-3 go by their own names in exam questions. */
const particleName = ({ kind, symbol, a }: Particle) => {
  if (kind === 'neutron') return 'neutron';
  if (symbol === 'H' && a === 2) return 'deuterium';
  if (symbol === 'H' && a === 3) return 'tritium';

  return `${ELEMENT_NAMES[symbol] ?? symbol}-${a}`;
};

const reactionNamed = (name: string): Reaction => {
  const reaction = REACTIONS.find((candidate) => candidate.name === name);
  if (!reaction) throw new Error(`find reaction "${name}" in REACTIONS`);

  return reaction;
};

const sumText = (particles: readonly Particle[], pickValue: (particle: Particle) => number) => `${particles.map(pickValue).join(' + ')}`;

const ALPHA_DECAYS = [reactionNamed('Alpha decay of radium-226'), reactionNamed('Alpha decay of uranium-238')] as const;

const DecayFigure = ({ parentName, daughterName }: { readonly parentName: string; readonly daughterName: string }) => (
  <Diagram width={400} height={230} label={`A ${parentName} nucleus decaying into a ${daughterName} nucleus and an alpha particle, which move apart in different directions.`}>
    <circle cx={90} cy={110} r={32} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={90} y={162}>
      {parentName}
    </Label>
    <Arrow from={[128, 98]} to={[250, 60]} />
    <circle cx={285} cy={55} r={28} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={285} y={102}>
      {daughterName}
    </Label>
    <Arrow from={[128, 122]} to={[250, 165]} />
    <circle cx={275} cy={175} r={14} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={275} y={207}>
      alpha particle
    </Label>
  </Diagram>
);

const alphaDecay: WorksheetTemplate = (random) => {
  const reaction = pick(ALPHA_DECAYS, random);
  const [parent] = reaction.before;
  const [daughter, alpha] = reaction.after;
  if (!parent || !daughter || !alpha) throw new Error(`read the particles of "${reaction.name}"`);

  const parentName = particleName(parent);
  const daughterName = particleName(daughter);
  const massBefore = massTotal(reaction.before);
  const massAfter = massTotal(reaction.after);
  const { massDefect, megaElectronvolts } = reactionEnergy(reaction);
  const joules = megaElectronvolts * JOULES_PER_MEV;
  const alphaShare = daughter.mass / (daughter.mass + alpha.mass);

  return {
    subject: 'Nuclear reactions',
    context: `A nucleus of ${parentName} decays by emitting an alpha particle, as shown. The atomic masses are: ${parentName} $${parent.mass}\\,\\text{u}$, ${daughterName} $${daughter.mass}\\,\\text{u}$, helium-4 $${alpha.mass}\\,\\text{u}$. $1\\,\\text{u} \\equiv ${MEV_PER_U}\\,\\text{MeV}$ and $1\\,\\text{MeV} = ${texNumber(JOULES_PER_MEV, 3)}\\,\\text{J}$.`,
    figure: <DecayFigure parentName={parentName} daughterName={daughterName} />,
    parts: [
      {
        question: `Write down the nucleon number and proton number of the ${daughterName} nucleus, and show that the decay is balanced.`,
        model: `An alpha particle is a helium-4 nucleus, with nucleon number $${alpha.a}$ and proton number $${alpha.z}$. Nucleons: $${parent.a} = ${daughter.a} + ${alpha.a}$. Protons: $${parent.z} = ${daughter.z} + ${alpha.z}$. So the daughter nucleus has $A = ${daughter.a}$ and $Z = ${daughter.z}$`,
        lines: 4,
      },
      {
        question: 'Calculate the mass defect and the energy released in this decay, in MeV and in joules.',
        model: `$\\Delta m = ${parent.mass} - (${daughter.mass} + ${alpha.mass}) = ${fixed(massBefore, MASS_PLACES)} - ${fixed(massAfter, MASS_PLACES)} = ${texNumber(massDefect, 3)}\\,\\text{u}$. Then $E = ${texNumber(massDefect, 3)} \\times ${MEV_PER_U} = ${texNumber(megaElectronvolts, 3)}\\,\\text{MeV}$. In joules: $${texNumber(megaElectronvolts, 3)} \\times ${texNumber(JOULES_PER_MEV, 3)} = ${texNumber(joules, 3)}\\,\\text{J}$`,
        lines: 5,
      },
      {
        question: 'Explain why energy is released in this decay, and why the alpha particle carries away most of it.',
        model: `The products have **less total mass** than the original nucleus, and the mass decrease is released as energy, $E = \\Delta m c^2$, as **kinetic energy** of the products. The nucleus was at rest, so **momentum is conserved**: the two products move apart with **equal and opposite momentum**. For the same momentum, $E_k = \\dfrac{p^2}{2m}$ is **larger for the lighter particle**, so the light alpha particle gets the larger share, about $${fixed(alphaShare * 100, 1)}\\%$ of the energy.`,
        lines: 6,
      },
    ],
    points: [
      { level: 'A', text: `Daughter nucleus: $A = ${daughter.a}$, $Z = ${daughter.z}$.` },
      { level: 'A', text: `Mass defect $= ${texNumber(massDefect, 3)}\\,\\text{u}$.` },
      { level: 'M', text: `Energy released $= ${texNumber(megaElectronvolts, 3)}\\,\\text{MeV} = ${texNumber(joules, 3)}\\,\\text{J}$.` },
      { level: 'M', text: 'The products have less mass than the original nucleus, and the mass decrease is released as kinetic energy.' },
      { level: 'E', text: 'Complete answer: momentum is conserved, so the products have equal and opposite momentum, and the lighter alpha particle gets more of the kinetic energy.' },
    ],
  };
};

const FUSIONS = [reactionNamed('Deuterium–tritium fusion'), reactionNamed('Deuterium–deuterium fusion')] as const;

const FusionFigure = ({ firstName, secondName, heavyName, neutronName }: Record<'firstName' | 'secondName' | 'heavyName' | 'neutronName', string>) => (
  <Diagram width={440} height={230} label={`Two nuclei, ${firstName} and ${secondName}, moving together and fusing, then separating as a ${heavyName} nucleus and a ${neutronName}.`}>
    <circle cx={60} cy={60} r={18} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={60} y={28}>
      {firstName}
    </Label>
    <Arrow from={[80, 68]} to={[160, 104]} />
    <circle cx={60} cy={160} r={18} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={60} y={194}>
      {secondName}
    </Label>
    <Arrow from={[80, 152]} to={[160, 116]} />
    <Arrow from={[180, 106]} to={[292, 62]} />
    <circle cx={320} cy={50} r={24} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={352} y={54} anchor="start">
      {heavyName}
    </Label>
    <Arrow from={[180, 114]} to={[300, 158]} />
    <circle cx={320} cy={165} r={14} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={342} y={169} anchor="start">
      {neutronName}
    </Label>
  </Diagram>
);

const fusionEnergy: WorksheetTemplate = (random) => {
  const reaction = pick(FUSIONS, random);
  const { before, after } = reaction;
  const [first, second] = before;
  const [heavy, neutron] = after;
  if (!first || !second || !heavy || !neutron) throw new Error(`read the particles of "${reaction.name}"`);

  const { massDefect, megaElectronvolts } = reactionEnergy(reaction);
  const joules = megaElectronvolts * JOULES_PER_MEV;
  const names = { firstName: particleName(first), secondName: particleName(second), heavyName: particleName(heavy), neutronName: particleName(neutron) };

  return {
    subject: 'Nuclear reactions',
    context: `A ${names.firstName} nucleus fuses with a ${names.secondName} nucleus to make a ${names.heavyName} nucleus and a neutron, as shown. The atomic masses are: ${names.firstName} $${first.mass}\\,\\text{u}$, ${names.secondName} $${second.mass}\\,\\text{u}$, ${names.heavyName} $${heavy.mass}\\,\\text{u}$, neutron $${neutron.mass}\\,\\text{u}$. $1\\,\\text{u} \\equiv ${MEV_PER_U}\\,\\text{MeV}$ and $1\\,\\text{MeV} = ${texNumber(JOULES_PER_MEV, 3)}\\,\\text{J}$.`,
    figure: <FusionFigure {...names} />,
    parts: [
      {
        question: 'Show that the nucleon number and the charge are the same before and after the reaction.',
        model: `Nucleon number: before $${sumText(before, ({ a }) => a)} = ${nucleonTotal(before)}$, after $${sumText(after, ({ a }) => a)} = ${nucleonTotal(after)}$. Charge, in units of $e$: before $${sumText(before, ({ z }) => z)} = ${chargeTotal(before)}$, after $${sumText(after, ({ z }) => z)} = ${chargeTotal(after)}$. Both are conserved`,
        lines: 4,
      },
      {
        question: 'Calculate the energy released by one fusion, in MeV and in joules.',
        model: `$\\Delta m = (${first.mass} + ${second.mass}) - (${heavy.mass} + ${neutron.mass}) = ${fixed(massTotal(before), MASS_PLACES)} - ${fixed(massTotal(after), MASS_PLACES)} = ${texNumber(massDefect, 3)}\\,\\text{u}$. Then $E = ${texNumber(massDefect, 3)} \\times ${MEV_PER_U} = ${texNumber(megaElectronvolts, 3)}\\,\\text{MeV}$. In joules: $${texNumber(megaElectronvolts, 3)} \\times ${texNumber(JOULES_PER_MEV, 3)} = ${texNumber(joules, 3)}\\,\\text{J}$`,
        lines: 5,
      },
      {
        question: 'Explain why fusion needs a very high temperature to start, even though it releases energy.',
        model: 'Both nuclei are **positively charged**, so they **repel** each other with an electrostatic force. The nuclei must be brought very close together, within the short range of the **strong nuclear force**, before they can fuse. This needs a **very high kinetic energy**, so a very high temperature. Once they fuse, the product has a **higher binding energy per nucleon** and **less mass**, and the mass decrease is released as energy, $E = \\Delta m c^2$, which is more than the energy put in to overcome the repulsion.',
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Nucleon number $${nucleonTotal(before)}$ and charge $${chargeTotal(before)}\\,e$ are conserved.` },
      { level: 'A', text: `Mass defect $= ${texNumber(massDefect, 3)}\\,\\text{u}$.` },
      { level: 'M', text: `Energy released $= ${texNumber(megaElectronvolts, 3)}\\,\\text{MeV} = ${texNumber(joules, 3)}\\,\\text{J}$.` },
      { level: 'M', text: 'The nuclei repel each other, so they need a high kinetic energy to get close enough for the strong force to act.' },
      { level: 'E', text: 'Complete answer: the product is more tightly bound and has less mass, so the mass decrease is released as energy, more than was needed to overcome the repulsion.' },
    ],
  };
};

export const nucTopicTemplates = [...nuclearTemplates, alphaDecay, fusionEnergy] as const;

export const nucTopicQuestions = oneQuestionEach(nucTopicTemplates);
