import { Arrow, Diagram, Label } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { bindingPerNucleonUpTo, stableZ } from '../sims/liquidDrop';

const PROTON_MASS_U = 1.00728;
const NEUTRON_MASS_U = 1.00867;
const MEV_PER_U = 931.5;

type Nuclide = { readonly name: string; readonly protons: number; readonly nucleons: number; readonly nucleusMassU: number };

/** Masses of the bare nuclei, as a question would give them. */
const NUCLIDES: readonly [Nuclide, ...Nuclide[]] = [
  { name: 'helium-4', protons: 2, nucleons: 4, nucleusMassU: 4.00151 },
  { name: 'lithium-7', protons: 3, nucleons: 7, nucleusMassU: 7.01436 },
  { name: 'beryllium-9', protons: 4, nucleons: 9, nucleusMassU: 9.00998 },
  { name: 'carbon-12', protons: 6, nucleons: 12, nucleusMassU: 11.99671 },
  { name: 'oxygen-16', protons: 8, nucleons: 16, nucleusMassU: 15.99052 },
];

const AXES_LEFT = 50;
const AXES_BOTTOM = 220;
const PX_PER_NUCLEON = 1.25;
const PX_PER_MEV = 20;
const CURVE_STEP = 6;
const CURVE_END = 238;

const curveX = (nucleons: number) => AXES_LEFT + nucleons * PX_PER_NUCLEON;
const curveY = (perNucleonMeV: number) => AXES_BOTTOM - perNucleonMeV * PX_PER_MEV;

/** The curve of binding energy per nucleon, drawn from the liquid drop model the lab already has. */
const CURVE_POINTS = Array.from({ length: Math.floor((CURVE_END - CURVE_STEP) / CURVE_STEP) + 1 }, (_, index) => {
  const nucleons = CURVE_STEP + index * CURVE_STEP;

  return `${curveX(nucleons)},${curveY(bindingPerNucleonUpTo(nucleons, Math.round(stableZ(nucleons)), 'asymmetry'))}`;
}).join(' ');

const BindingCurveFigure = ({ name, nucleons, perNucleon }: { readonly name: string; readonly nucleons: number; readonly perNucleon: number }) => (
  <Diagram width={400} height={260} label={`A graph of binding energy per nucleon against nucleon number. The curve rises steeply for light nuclei, peaks near iron at a nucleon number of about 56, then falls slowly. The nucleus ${name} is marked on the rising part of the curve.`}>
    <Arrow from={[AXES_LEFT, AXES_BOTTOM]} to={[AXES_LEFT, 20]} />
    <Arrow from={[AXES_LEFT, AXES_BOTTOM]} to={[380, AXES_BOTTOM]} />
    <Label x={AXES_LEFT + 6} y={18} anchor="start">
      binding energy per nucleon
    </Label>
    <Label x={380} y={AXES_BOTTOM + 30} anchor="end">
      nucleon number, A
    </Label>
    <polyline points={CURVE_POINTS} fill="none" stroke="currentColor" strokeWidth={1.8} />
    <circle cx={curveX(nucleons)} cy={curveY(perNucleon)} r={4.5} fill="currentColor" />
    <Label x={curveX(nucleons) + 10} y={curveY(perNucleon) + 18} anchor="start">
      {name}
    </Label>
  </Diagram>
);

const bindingEnergy: WorksheetTemplate = (random) => {
  const { name, protons, nucleons, nucleusMassU } = pick(NUCLIDES, random);
  const neutrons = nucleons - protons;
  const separateMassU = protons * PROTON_MASS_U + neutrons * NEUTRON_MASS_U;
  const defectU = separateMassU - nucleusMassU;
  const bindingMeV = defectU * MEV_PER_U;
  const perNucleonMeV = bindingMeV / nucleons;

  return {
    subject: 'Nuclear reactions',
    context: `The mass of a ${name} nucleus is $${nucleusMassU}\\,\\text{u}$. The mass of a proton is $${PROTON_MASS_U}\\,\\text{u}$ and the mass of a neutron is $${NEUTRON_MASS_U}\\,\\text{u}$. $1\\,\\text{u} \\equiv ${MEV_PER_U}\\,\\text{MeV}$. The graph shows how the binding energy per nucleon changes with nucleon number, with ${name} marked.`,
    figure: <BindingCurveFigure name={name} nucleons={nucleons} perNucleon={perNucleonMeV} />,
    parts: [
      {
        question: `Calculate the mass defect of the ${name} nucleus.`,
        model: `$\\Delta m = Zm_p + Nm_n - m_{\\text{nucleus}} = ${protons} \\times ${PROTON_MASS_U} + ${neutrons} \\times ${NEUTRON_MASS_U} - ${nucleusMassU} = ${texNumber(defectU, 3)}\\,\\text{u}$`,
        lines: 3,
      },
      {
        question: 'Calculate the binding energy of the nucleus in MeV, and its binding energy per nucleon.',
        model: `$E_b = ${texNumber(defectU, 3)} \\times ${MEV_PER_U} = ${texNumber(bindingMeV, 3)}\\,\\text{MeV}$. Per nucleon: $\\dfrac{${texNumber(bindingMeV, 3)}}{${nucleons}} = ${texNumber(perNucleonMeV, 3)}\\,\\text{MeV}$`,
        lines: 4,
      },
      {
        question: `Use the graph to explain whether energy is released when two ${name} nuclei fuse to form a single, heavier nucleus.`,
        model: `${name} is on the **rising** part of the curve, so a heavier nucleus made by fusion has a **higher binding energy per nucleon**: it is more tightly bound. The total binding energy of the product is greater than that of the two nuclei, so the product has **less mass** than the two separate nuclei. This mass decrease is released as energy, $E = \\Delta m c^2$, so **energy is released**.`,
        lines: 6,
      },
    ],
    points: [
      { level: 'A', text: `Mass defect $= ${texNumber(defectU, 3)}\\,\\text{u}$.` },
      { level: 'A', text: `Binding energy $= ${texNumber(bindingMeV, 3)}\\,\\text{MeV}$.` },
      { level: 'M', text: `Binding energy per nucleon $= ${texNumber(perNucleonMeV, 3)}\\,\\text{MeV}$.` },
      { level: 'M', text: 'The product of fusion is higher on the curve, so it has a higher binding energy per nucleon and is more tightly bound.' },
      { level: 'E', text: 'Complete answer: the product has a greater total binding energy and so less mass, and the mass decrease is released as energy, $E = \\Delta m c^2$.' },
    ],
  };
};

export const nuclearTemplates = [bindingEnergy] as const;
