import { Arrow, Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { oneQuestionEach, pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { nuclideTeX, symbolOf } from '../decayEquations';
import { atomTemplates } from './atomTemplates';

type Ion = { readonly protons: number; readonly mass: number; readonly charge: number };

const IONS: readonly [Ion, ...Ion[]] = [
  { protons: 11, mass: 23, charge: 1 },
  { protons: 12, mass: 24, charge: 2 },
  { protons: 13, mass: 27, charge: 3 },
  { protons: 17, mass: 35, charge: -1 },
  { protons: 8, mass: 16, charge: -2 },
];

const ATOM_CENTRE_X = 140;
const ATOM_CENTRE_Y = 110;
const NUCLEUS_RADIUS_PX = 26;
const ORBIT_RADIUS_PX = 80;
const ELECTRON_RADIUS_PX = 4;
const LABEL_START_X = 346;
const LEADER_START_X = 340;

const IonFigure = ({ protons, mass, charge }: Ion) => {
  const electrons = protons - charge;
  const leaderAngle = -Math.PI / 5;
  const leaderRadius = ORBIT_RADIUS_PX + 10;
  const leaderTip: [number, number] = [ATOM_CENTRE_X + leaderRadius * Math.cos(leaderAngle), ATOM_CENTRE_Y + leaderRadius * Math.sin(leaderAngle)];

  return (
    <Diagram width={520} height={220} label={`An ion with ${protons} protons and ${mass - protons} neutrons in its nucleus, and ${electrons} electrons around the nucleus.`}>
      <circle cx={ATOM_CENTRE_X} cy={ATOM_CENTRE_Y} r={NUCLEUS_RADIUS_PX} fill="none" stroke="currentColor" strokeWidth={1.6} />
      <circle cx={ATOM_CENTRE_X} cy={ATOM_CENTRE_Y} r={ORBIT_RADIUS_PX} fill="none" stroke="currentColor" strokeWidth={1} strokeDasharray="4 4" />
      {Array.from({ length: electrons }, (_, index) => {
        // Half a step off the horizontal, so the nucleus leader passes between two electrons.
        const angle = (2 * Math.PI * (index + 0.5)) / electrons;

        return <circle key={`electron-${angle}`} cx={ATOM_CENTRE_X + ORBIT_RADIUS_PX * Math.cos(angle)} cy={ATOM_CENTRE_Y + ORBIT_RADIUS_PX * Math.sin(angle)} r={ELECTRON_RADIUS_PX} fill="currentColor" />;
      })}
      <Arrow from={[LEADER_START_X, ATOM_CENTRE_Y]} to={[ATOM_CENTRE_X + NUCLEUS_RADIUS_PX + 3, ATOM_CENTRE_Y]} />
      <Label x={LABEL_START_X} y={ATOM_CENTRE_Y + 5} anchor="start">
        nucleus
      </Label>
      <Arrow from={[LEADER_START_X, 50]} to={leaderTip} />
      <Label x={LABEL_START_X} y={54} anchor="start">
        electrons
      </Label>
    </Diagram>
  );
};

const ion: WorksheetTemplate = (random) => {
  const { protons, mass, charge } = pick(IONS, random);
  const symbol = symbolOf(protons);
  const neutrons = mass - protons;
  const electrons = protons - charge;
  const size = Math.abs(charge);
  const chargeTeX = `${size === 1 ? '' : size}${charge > 0 ? '+' : '-'}`;
  const ionTeX = `${nuclideTeX(mass, protons, symbol)}^{${chargeTeX}}`;
  const change = charge > 0 ? 'lost' : 'gained';
  const moreOf = charge > 0 ? 'protons' : 'electrons';

  return {
    subject: 'Atomic structure',
    context: `The diagram shows an ion of $${ionTeX}$. The nucleus is drawn in the centre, with the electrons around it.`,
    figure: <IonFigure protons={protons} mass={mass} charge={charge} />,
    parts: [
      {
        question: `State the number of protons, neutrons and electrons in the ion $${ionTeX}$.`,
        model: `Protons $= ${protons}$. Neutrons $= ${mass} - ${protons} = ${neutrons}$. Electrons $= ${protons} - (${charge}) = ${electrons}$, because the charge is the number of protons minus the number of electrons.`,
        lines: 3,
      },
      {
        question: `Explain why the ion has an overall charge of $${chargeTeX}$.`,
        model: `A neutral atom has equal numbers of protons and electrons. This atom has **${change} ${size} ${size === 1 ? 'electron' : 'electrons'}**, so there are **more ${moreOf}** than ${charge > 0 ? 'electrons' : 'protons'}. The protons ($+$) and electrons ($-$) no longer cancel, leaving a net charge of $${chargeTeX}$.`,
        lines: 4,
      },
      {
        question: 'Explain fully why forming the ion does not change which element it is, and why it is the electrons, not the nucleus, that are gained or lost in chemical reactions.',
        model: `The element is set by the **number of protons** in the nucleus ($${protons}$), and forming the ion does not change it, so the ion is still ${symbol}. The nucleus is a tiny, tightly held centre with the protons and neutrons bound together, so it is not changed by a chemical reaction. The **outer electrons** are furthest from the nucleus and held most weakly, so they can be removed or added when atoms react. This changes the **charge** of the atom but not its mass number, because electrons have almost no mass compared with protons and neutrons.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Protons $= ${protons}$ and neutrons $= ${neutrons}$.` },
      { level: 'A', text: `Electrons $= ${electrons}$.` },
      { level: 'M', text: `The atom has ${change} ${size} ${size === 1 ? 'electron' : 'electrons'}, so the numbers of protons and electrons are no longer equal.` },
      { level: 'M', text: `Net charge is protons minus electrons, $${chargeTeX}$.` },
      { level: 'E', text: 'The number of protons sets the element and is unchanged; only the loosely held outer electrons move, which changes the charge but not the mass number.' },
    ],
  };
};

const ATOM_DIAMETERS_M = [1e-10, 2e-10, 3e-10] as const;
const NUCLEUS_DIAMETERS_M = [1e-15, 2e-15, 5e-15, 1e-14] as const;
const BEAD_DIAMETERS_MM = [2, 5, 10] as const;
const MM_PER_M = 1000;

const SCALE_CENTRE_X = 170;
const SCALE_CENTRE_Y = 110;
const SCALE_ATOM_RADIUS_PX = 90;

const ScaleFigure = () => (
  <Diagram width={520} height={230} label="A large circle for an atom with a very small dot at its centre for the nucleus. A distance r is marked from the centre to the edge of the atom. The drawing is not to scale.">
    <circle cx={SCALE_CENTRE_X} cy={SCALE_CENTRE_Y} r={SCALE_ATOM_RADIUS_PX} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <circle cx={SCALE_CENTRE_X} cy={SCALE_CENTRE_Y} r={3} fill="currentColor" />
    <Measure from={[SCALE_CENTRE_X + 6, SCALE_CENTRE_Y]} to={[SCALE_CENTRE_X + SCALE_ATOM_RADIUS_PX - 2, SCALE_CENTRE_Y]} label="r" />
    <Arrow from={[335, 44]} to={[SCALE_CENTRE_X + 6, SCALE_CENTRE_Y - 6]} />
    <Label x={340} y={48} anchor="start">
      nucleus
    </Label>
    <Label x={SCALE_CENTRE_X} y={220}>
      atom
    </Label>
    <Label x={340} y={150} anchor="start">
      not to scale
    </Label>
  </Diagram>
);

const atomScale: WorksheetTemplate = (random) => {
  const atomDiameterM = pick(ATOM_DIAMETERS_M, random);
  const nucleusDiameterM = pick(NUCLEUS_DIAMETERS_M, random);
  const beadMm = pick(BEAD_DIAMETERS_MM, random);
  const ratio = atomDiameterM / nucleusDiameterM;
  const modelAtomM = (ratio * beadMm) / MM_PER_M;
  const atomTeX = `${texNumber(atomDiameterM, 3)}\\,\\text{m}`;
  const nucleusTeX = `${texNumber(nucleusDiameterM, 3)}\\,\\text{m}`;

  return {
    subject: 'Atomic structure',
    context: `An atom has a diameter of $${atomTeX}$. Its nucleus has a diameter of $${nucleusTeX}$. The diagram shows the atom and its nucleus, but it is not drawn to scale.`,
    figure: <ScaleFigure />,
    parts: [
      {
        question: 'Calculate how many times wider the atom is than its nucleus.',
        model: `$\\dfrac{${atomTeX}}{${nucleusTeX}} = ${texNumber(ratio, 3)}$ times wider`,
        lines: 3,
      },
      {
        question: `In a scale model the nucleus is a bead of diameter $${beadMm}\\,\\text{mm}$. Calculate the diameter of the model atom, in metres.`,
        model: `The model atom is the same number of times wider than the bead. Diameter $= ${texNumber(ratio, 3)} \\times ${beadMm}\\,\\text{mm} = ${texNumber(ratio * beadMm, 3)}\\,\\text{mm} = ${texNumber(modelAtomM, 3)}\\,\\text{m}$`,
        lines: 4,
      },
      {
        question: 'Explain fully what these sizes show about the structure of the atom, and how this explains why only very few alpha particles are turned back in Rutherford\'s experiment.',
        model: 'The nucleus is a **tiny fraction** of the size of the atom, so **most of the atom is empty space**. The electrons have very little mass, so **nearly all of the mass is in the nucleus**, which is also **positively charged**. An alpha particle is only turned back if it passes **very close** to a nucleus. Because the nucleus is so small compared with the atom, **very few** alpha particles pass close enough; almost all go through the empty space and are not deflected.',
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Divides the atom's diameter by the nucleus's diameter.` },
      { level: 'A', text: `Atom is $${texNumber(ratio, 3)}$ times wider than the nucleus; model atom $= ${texNumber(modelAtomM, 3)}\\,\\text{m}$.` },
      { level: 'M', text: 'The nucleus is tiny compared with the atom, so most of the atom is empty space.' },
      { level: 'M', text: 'Nearly all of the mass is in the small, positive nucleus.' },
      { level: 'E', text: 'Only alpha particles passing very close to a nucleus are turned back, and the nucleus is so small that very few do, so most go straight through.' },
    ],
  };
};

export const atomTopicTemplates = [...atomTemplates, ion, atomScale] as const;

export const atomTopicQuestions = oneQuestionEach(atomTopicTemplates);
