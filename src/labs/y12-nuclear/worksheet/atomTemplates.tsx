import { Arrow, Diagram, Label } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { nuclideTeX, symbolOf } from '../decayEquations';

const ALPHAS_FIRED = [2000, 5000, 8000, 10000] as const;
const UNDEFLECTED_PERCENTS = [95, 96, 98, 99] as const;

const FOIL_X = 260;
const BEAM_TOP_Y = 60;
const BEAM_BOTTOM_Y = 200;
const NUCLEUS_Y = 130;

const FoilFigure = () => (
  <Diagram width={520} height={260} label="Alpha particles fired from a source at a thin gold foil. Most pass straight through, a few are deflected through small angles, and a very few bounce almost straight back from a tiny dense nucleus.">
    <rect x={20} y={NUCLEUS_Y - 14} width={36} height={28} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={38} y={NUCLEUS_Y - 22}>
      source
    </Label>
    <rect x={FOIL_X - 4} y={30} width={8} height={200} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={FOIL_X} y={250}>
      thin gold foil
    </Label>
    <circle cx={FOIL_X} cy={NUCLEUS_Y} r={4} fill="currentColor" />
    <Arrow from={[56, BEAM_TOP_Y]} to={[500, BEAM_TOP_Y]} />
    <Arrow from={[56, BEAM_BOTTOM_Y]} to={[500, BEAM_BOTTOM_Y]} />
    <polyline points={`56,${NUCLEUS_Y - 14} ${FOIL_X - 6},${NUCLEUS_Y - 14} 380,${NUCLEUS_Y - 60}`} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Arrow from={[FOIL_X - 6, NUCLEUS_Y - 14]} to={[380, NUCLEUS_Y - 60]} />
    <polyline points={`56,${NUCLEUS_Y} ${FOIL_X - 8},${NUCLEUS_Y}`} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Arrow from={[FOIL_X - 8, NUCLEUS_Y]} to={[110, NUCLEUS_Y + 40]} />
    <Label x={FOIL_X + 10} y={NUCLEUS_Y + 18} anchor="start">
      nucleus
    </Label>
  </Diagram>
);

const goldFoil: WorksheetTemplate = (random) => {
  const fired = pick(ALPHAS_FIRED, random);
  const undeflectedPercent = pick(UNDEFLECTED_PERCENTS, random);
  const undeflected = (fired * undeflectedPercent) / 100;

  return {
    subject: 'Atomic structure',
    context: `In a Rutherford scattering experiment, $${fired}$ alpha particles are fired at a very thin gold foil. The diagram shows the paths taken. $${undeflectedPercent}\\%$ of the alpha particles pass straight through the foil, a few are deflected through small angles, and a very few bounce almost straight back.`,
    figure: <FoilFigure />,
    parts: [
      {
        question: 'Calculate how many of the alpha particles pass straight through the foil.',
        model: `$${undeflectedPercent}\\% \\text{ of } ${fired} = \\dfrac{${undeflectedPercent}}{100} \\times ${fired} = ${texNumber(undeflected, 4)}$ alpha particles`,
        lines: 3,
      },
      {
        question: 'Explain what the alpha particles that pass straight through tell us about the structure of the atom.',
        model: 'Almost all of the alpha particles are **not deflected**, so most of the atom is **empty space**. There is nothing in their way for most of the path.',
        lines: 4,
      },
      {
        question: 'Explain fully what the very few alpha particles that bounce straight back show about the atom, and why the plum pudding model cannot explain this.',
        model: 'Alpha particles are **positively charged**. To bounce back, an alpha particle must be **strongly repelled** by a **concentrated positive charge** that also holds nearly all of the atom\'s mass, so a very small, dense **nucleus**. Only the very few alpha particles that pass **very close** to a nucleus are turned back; the rest pass through the empty space. In the plum pudding model the positive charge is spread out through the whole atom, so no force on an alpha particle would be large enough to reverse it.',
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Uses $${undeflectedPercent}\\%$ of $${fired}$.` },
      { level: 'A', text: `Number through the foil $= ${texNumber(undeflected, 4)}$.` },
      { level: 'M', text: 'Most alpha particles pass straight through, so most of the atom is empty space.' },
      { level: 'M', text: 'A few alpha particles bounce back, so there is a small, dense, positively charged nucleus.' },
      { level: 'E', text: 'Alpha particles are positive, so only those passing very close to the concentrated charge are repelled back; a spread-out positive charge (plum pudding) could not turn them round.' },
    ],
  };
};

type Element = { readonly protons: number; readonly lighterMass: number; readonly heavierMass: number };

const ELEMENTS: readonly [Element, ...Element[]] = [
  { protons: 3, lighterMass: 6, heavierMass: 7 },
  { protons: 6, lighterMass: 12, heavierMass: 14 },
  { protons: 8, lighterMass: 16, heavierMass: 18 },
  { protons: 12, lighterMass: 24, heavierMass: 26 },
  { protons: 17, lighterMass: 35, heavierMass: 37 },
];

const NUCLEUS_Y_CENTRE = 110;
const NUCLEUS_RADIUS = 46;

const IsotopeFigure = ({ protons, lighterMass, heavierMass }: Element) => {
  const symbol = symbolOf(protons);

  return (
    <Diagram width={520} height={220} label={`Two nuclei of the same element. The first has ${protons} protons and ${lighterMass - protons} neutrons, and the second has ${protons} protons and ${heavierMass - protons} neutrons.`}>
      <circle cx={130} cy={NUCLEUS_Y_CENTRE} r={NUCLEUS_RADIUS} fill="none" stroke="currentColor" strokeWidth={1.6} />
      <Label x={130} y={NUCLEUS_Y_CENTRE - 8}>{`${protons} protons`}</Label>
      <Label x={130} y={NUCLEUS_Y_CENTRE + 12}>{`${lighterMass - protons} neutrons`}</Label>
      <Label x={130} y={NUCLEUS_Y_CENTRE + 76}>{`${symbol}-${lighterMass}`}</Label>
      <circle cx={390} cy={NUCLEUS_Y_CENTRE} r={NUCLEUS_RADIUS} fill="none" stroke="currentColor" strokeWidth={1.6} />
      <Label x={390} y={NUCLEUS_Y_CENTRE - 8}>{`${protons} protons`}</Label>
      <Label x={390} y={NUCLEUS_Y_CENTRE + 12}>{`${heavierMass - protons} neutrons`}</Label>
      <Label x={390} y={NUCLEUS_Y_CENTRE + 76}>{`${symbol}-${heavierMass}`}</Label>
    </Diagram>
  );
};

const isotopes: WorksheetTemplate = (random) => {
  const element = pick(ELEMENTS, random);
  const { protons, lighterMass, heavierMass } = element;
  const symbol = symbolOf(protons);
  const lighter = nuclideTeX(lighterMass, protons, symbol);
  const heavier = nuclideTeX(heavierMass, protons, symbol);

  return {
    subject: 'Atomic structure',
    context: `The diagram shows the nuclei of two isotopes of the same element, $${lighter}$ and $${heavier}$.`,
    figure: <IsotopeFigure {...element} />,
    parts: [
      {
        question: `State the number of protons, neutrons and electrons in a neutral atom of $${heavier}$.`,
        model: `Protons $= ${protons}$. Neutrons $= ${heavierMass} - ${protons} = ${heavierMass - protons}$. A neutral atom has as many electrons as protons, so electrons $= ${protons}$.`,
        lines: 3,
      },
      {
        question: 'Explain what makes these two nuclei isotopes of the same element.',
        model: `Both nuclei have the **same number of protons** ($${protons}$), so they are the same element. They have a **different number of neutrons** ($${lighterMass - protons}$ and $${heavierMass - protons}$), so a different mass number.`,
        lines: 4,
      },
      {
        question: 'Explain fully why the two isotopes behave the same way in chemical reactions, but one atom has more mass than the other.',
        model: `Chemical behaviour depends on the **electrons**. A neutral atom of each isotope has $${protons}$ electrons, because they have the same number of protons, so they have the same electron arrangement and react in the same way. The heavier isotope has **more neutrons** in its nucleus. Neutrons have mass (about the same as a proton), so the nucleus, which holds nearly all of the atom's mass, is heavier. Neutrons have no charge, so the extra neutrons do not change the electrons.`,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Protons and electrons $= ${protons}$.` },
      { level: 'A', text: `Neutrons $= ${heavierMass - protons}$.` },
      { level: 'M', text: 'The same number of protons, so the same element.' },
      { level: 'M', text: 'A different number of neutrons, so a different mass number.' },
      { level: 'E', text: 'The same number of electrons gives the same chemistry; extra neutrons add mass but no charge.' },
    ],
  };
};

export const atomTemplates = [goldFoil, isotopes] as const;
