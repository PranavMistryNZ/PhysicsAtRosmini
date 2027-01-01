import { Arrow, Diagram, Label } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { ELEMENTARY_CHARGE } from '../sims/constants';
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

/** The dot sits on the drawn curve, which is the liquid drop model rather than measured values. */
const BindingCurveFigure = ({ name, protons, nucleons }: Pick<Nuclide, 'name' | 'protons' | 'nucleons'>) => {
  const dotY = curveY(bindingPerNucleonUpTo(nucleons, protons, 'asymmetry'));

  return (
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
    <circle cx={curveX(nucleons)} cy={dotY} r={4.5} fill="currentColor" />
    <Label x={curveX(nucleons) + 10} y={dotY + 18} anchor="start">
      {name}
    </Label>
  </Diagram>
  );
};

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
    figure: <BindingCurveFigure name={name} protons={protons} nucleons={nucleons} />,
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

type Fission = {
  readonly heavyName: string;
  readonly heavyMassU: number;
  readonly lightName: string;
  readonly lightMassU: number;
  readonly neutrons: number;
};

/** Atomic masses, as a question would give them. */
const FISSIONS: readonly [Fission, ...Fission[]] = [
  { heavyName: 'barium-141', heavyMassU: 140.91441, lightName: 'krypton-92', lightMassU: 91.92615, neutrons: 3 },
  { heavyName: 'xenon-140', heavyMassU: 139.92165, lightName: 'strontium-94', lightMassU: 93.91536, neutrons: 2 },
];

const URANIUM_MASS_U = 235.04393;
const JOULES_PER_MEV = ELEMENTARY_CHARGE * 1e6;

const FissionFigure = ({ heavyName, lightName, neutrons }: Pick<Fission, 'heavyName' | 'lightName' | 'neutrons'>) => (
  <Diagram width={460} height={240} label={`A neutron hitting a uranium-235 nucleus, which splits into ${heavyName} and ${lightName} and ${neutrons} new neutrons.`}>
    <Label x={30} y={114}>
      n
    </Label>
    <Arrow from={[45, 120]} to={[105, 120]} />
    <circle cx={140} cy={120} r={30} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={140} y={125}>
      U-235
    </Label>
    <Arrow from={[172, 100]} to={[285, 50]} />
    <circle cx={320} cy={45} r={26} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={320} y={84}>
      {heavyName}
    </Label>
    <Arrow from={[172, 140]} to={[285, 190]} />
    <circle cx={320} cy={190} r={22} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={320} y={232}>
      {lightName}
    </Label>
    <Arrow from={[172, 120]} to={[285, 120]} />
    <Label x={330} y={124} anchor="start">
      {`${neutrons} neutrons`}
    </Label>
  </Diagram>
);

const fissionEnergy: WorksheetTemplate = (random) => {
  const { heavyName, heavyMassU, lightName, lightMassU, neutrons } = pick(FISSIONS, random);
  const massBeforeU = URANIUM_MASS_U + NEUTRON_MASS_U;
  const massAfterU = heavyMassU + lightMassU + neutrons * NEUTRON_MASS_U;
  const defectU = massBeforeU - massAfterU;
  const energyMeV = defectU * MEV_PER_U;
  const energyJoules = energyMeV * JOULES_PER_MEV;

  return {
    subject: 'Nuclear reactions',
    context: `A uranium-235 nucleus absorbs a neutron and splits into ${heavyName}, ${lightName} and ${neutrons} neutrons, as shown. The atomic masses are: uranium-235 $${URANIUM_MASS_U}\\,\\text{u}$, ${heavyName} $${heavyMassU}\\,\\text{u}$, ${lightName} $${lightMassU}\\,\\text{u}$, neutron $${NEUTRON_MASS_U}\\,\\text{u}$. $1\\,\\text{u} \\equiv ${MEV_PER_U}\\,\\text{MeV}$ and $1\\,\\text{MeV} = ${texNumber(JOULES_PER_MEV, 3)}\\,\\text{J}$.`,
    figure: <FissionFigure heavyName={heavyName} lightName={lightName} neutrons={neutrons} />,
    parts: [
      {
        question: 'Calculate the mass defect for this reaction.',
        model: `Before: $${URANIUM_MASS_U} + ${NEUTRON_MASS_U} = ${texNumber(massBeforeU, 6)}\\,\\text{u}$. After: $${heavyMassU} + ${lightMassU} + ${neutrons} \\times ${NEUTRON_MASS_U} = ${texNumber(massAfterU, 6)}\\,\\text{u}$. So $\\Delta m = ${texNumber(defectU, 3)}\\,\\text{u}$`,
        lines: 4,
      },
      {
        question: 'Calculate the energy released by one fission, in MeV and in joules.',
        model: `$E = ${texNumber(defectU, 3)} \\times ${MEV_PER_U} = ${texNumber(energyMeV, 3)}\\,\\text{MeV}$. In joules: $${texNumber(energyMeV, 3)} \\times ${texNumber(JOULES_PER_MEV, 3)} = ${texNumber(energyJoules, 3)}\\,\\text{J}$`,
        lines: 4,
      },
      {
        question: 'Explain, in terms of binding energy per nucleon, why energy is released when uranium-235 splits.',
        model: 'Uranium-235 is **heavier than iron**, on the **falling** part of the binding energy per nucleon curve. The fission products are nearer the peak, so they have a **higher binding energy per nucleon**: they are more tightly bound. The total binding energy after the reaction is greater than before, so the products have **less mass** in total. This mass decrease is released as energy, $E = \\Delta m c^2$, mostly as kinetic energy of the products.',
        lines: 6,
      },
    ],
    points: [
      { level: 'A', text: `Mass defect $= ${texNumber(defectU, 3)}\\,\\text{u}$.` },
      { level: 'A', text: `Energy released $= ${texNumber(energyMeV, 3)}\\,\\text{MeV}$.` },
      { level: 'M', text: `Energy released $= ${texNumber(energyJoules, 3)}\\,\\text{J}$.` },
      { level: 'M', text: 'The products are nearer the peak of the curve, so they have a higher binding energy per nucleon.' },
      { level: 'E', text: 'Complete answer: a greater total binding energy means less mass, and the mass decrease is released as energy, $E = \\Delta m c^2$.' },
    ],
  };
};

export const nuclearTemplates = [bindingEnergy, fissionEnergy] as const;
