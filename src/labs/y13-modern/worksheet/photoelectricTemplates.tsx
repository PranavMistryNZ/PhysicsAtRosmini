import { Arrow, Diagram, Label } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { ELEMENTARY_CHARGE, LIGHT_SPEED, NANOMETRES_PER_METRE, PLANCK } from '../sims/constants';

const WAVELENGTHS_NM = [350, 380, 400, 420] as const;
const WORK_FUNCTIONS_E19_J = [3.4, 3.6, 4.0, 4.5] as const;
const THRESHOLD_FREQUENCIES_E14_HZ = [5.2, 5.5, 5.8, 6.0] as const;
const LIGHT_FREQUENCIES_E14_HZ = [7.0, 7.5, 8.0, 8.5] as const;

const E19 = 1e-19;
const E14 = 1e14;

const PlateFigure = ({ wavelengthNm }: { readonly wavelengthNm: number }) => (
  <Diagram width={420} height={240} label={`Light of wavelength ${wavelengthNm} nanometres shining on a metal plate, with an electron leaving the surface of the plate.`}>
    <rect x={150} y={170} width={200} height={16} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={250} y={212}>
      metal plate
    </Label>
    <Arrow from={[60, 40]} to={[190, 165]} />
    <Label x={60} y={28} anchor="start">
      {`light, ${wavelengthNm} nm`}
    </Label>
    <Arrow from={[270, 165]} to={[340, 70]} />
    <Label x={348} y={66} anchor="start">
      electron
    </Label>
  </Diagram>
);

const lightOnPlate: WorksheetTemplate = (random) => {
  const wavelengthNm = pick(WAVELENGTHS_NM, random);
  const workFunction = pick(WORK_FUNCTIONS_E19_J, random) * E19;
  const photonEnergy = (PLANCK * LIGHT_SPEED) / (wavelengthNm / NANOMETRES_PER_METRE);
  const maxKinetic = photonEnergy - workFunction;
  const stoppingVolts = maxKinetic / ELEMENTARY_CHARGE;

  return {
    subject: 'The photoelectric effect',
    context: `Light of wavelength $${wavelengthNm}\\,\\text{nm}$ shines on a clean metal plate. The work function of the metal is $${texNumber(workFunction, 3)}\\,\\text{J}$. Electrons are emitted from the surface of the plate, as shown in the diagram.`,
    figure: <PlateFigure wavelengthNm={wavelengthNm} />,
    parts: [
      {
        question: 'Calculate the energy of one photon of this light.',
        model: `$E = \\dfrac{hc}{\\lambda} = \\dfrac{${texNumber(PLANCK, 3)} \\times ${texNumber(LIGHT_SPEED, 3)}}{${texNumber(wavelengthNm / NANOMETRES_PER_METRE, 3)}} = ${texNumber(photonEnergy, 3)}\\,\\text{J}$`,
        lines: 3,
      },
      {
        question: 'Calculate the maximum kinetic energy of the emitted electrons, and the stopping voltage needed to prevent them reaching a collecting plate.',
        model: `$E_{k(\\max)} = hf - \\phi = ${texNumber(photonEnergy, 3)} - ${texNumber(workFunction, 3)} = ${texNumber(maxKinetic, 3)}\\,\\text{J}$. Then $V_s = \\dfrac{E_{k(\\max)}}{e} = \\dfrac{${texNumber(maxKinetic, 3)}}{${texNumber(ELEMENTARY_CHARGE, 3)}} = ${texNumber(stoppingVolts, 3)}\\,\\text{V}$`,
        lines: 5,
      },
      {
        question: 'The intensity of the light is doubled, with the wavelength unchanged. Explain the effect on the maximum kinetic energy of the electrons and on the number of electrons emitted each second.',
        model: 'Each electron absorbs **one photon** and the energy of one photon depends only on the frequency, which has not changed. So the **maximum kinetic energy stays the same**. Doubling the intensity means **twice as many photons** arrive each second, and each photon can free at most one electron. So **twice as many electrons** are emitted each second, and the photoelectric current doubles.',
        lines: 6,
      },
    ],
    points: [
      { level: 'A', text: `Photon energy $= ${texNumber(photonEnergy, 3)}\\,\\text{J}$.` },
      { level: 'A', text: `Maximum kinetic energy $= hf - \\phi = ${texNumber(maxKinetic, 3)}\\,\\text{J}$.` },
      { level: 'M', text: `Stopping voltage $= E_k / e = ${texNumber(stoppingVolts, 3)}\\,\\text{V}$.` },
      { level: 'M', text: 'The photon energy depends only on frequency, so the maximum kinetic energy does not change with intensity.' },
      { level: 'E', text: 'Complete answer: twice the intensity means twice the photons each second, one electron per photon, so twice the number of electrons emitted each second.' },
    ],
  };
};

const GRAPH_LEFT = 50;
const GRAPH_BOTTOM = 200;
const PX_PER_E14_HZ = 32;
const PX_PER_GRADIENT_STEP = 22;
const GRAPH_END_E14_HZ = 9;

const graphX = (frequencyE14: number) => GRAPH_LEFT + frequencyE14 * PX_PER_E14_HZ;
const graphY = (frequencyE14: number, thresholdE14: number) => GRAPH_BOTTOM - (frequencyE14 - thresholdE14) * PX_PER_GRADIENT_STEP;

const ThresholdGraphFigure = ({ thresholdE14, lightE14 }: { readonly thresholdE14: number; readonly lightE14: number }) => (
  <Diagram width={400} height={250} label="A graph of the maximum kinetic energy of emitted electrons against the frequency of the light. A straight line starts on the frequency axis at the threshold frequency and rises. A dashed line marks the frequency of the light used.">
    <Arrow from={[GRAPH_LEFT, GRAPH_BOTTOM]} to={[GRAPH_LEFT, 20]} />
    <Arrow from={[GRAPH_LEFT, GRAPH_BOTTOM]} to={[380, GRAPH_BOTTOM]} />
    <Label x={GRAPH_LEFT + 6} y={18} anchor="start">
      maximum kinetic energy
    </Label>
    <Label x={380} y={GRAPH_BOTTOM + 30} anchor="end">
      frequency, f (×10¹⁴ Hz)
    </Label>
    <line x1={graphX(thresholdE14)} y1={GRAPH_BOTTOM} x2={graphX(GRAPH_END_E14_HZ)} y2={graphY(GRAPH_END_E14_HZ, thresholdE14)} stroke="currentColor" strokeWidth={1.8} />
    <line x1={graphX(lightE14)} y1={GRAPH_BOTTOM} x2={graphX(lightE14)} y2={graphY(lightE14, thresholdE14)} stroke="currentColor" strokeWidth={1} strokeDasharray="4 4" />
    <Label x={graphX(thresholdE14)} y={GRAPH_BOTTOM + 16}>
      {`${thresholdE14}`}
    </Label>
    <Label x={graphX(lightE14)} y={GRAPH_BOTTOM + 16}>
      {`${lightE14}`}
    </Label>
  </Diagram>
);

const thresholdGraph: WorksheetTemplate = (random) => {
  const thresholdE14 = pick(THRESHOLD_FREQUENCIES_E14_HZ, random);
  const lightE14 = pick(LIGHT_FREQUENCIES_E14_HZ, random);
  const workFunction = PLANCK * thresholdE14 * E14;
  const maxKinetic = PLANCK * (lightE14 - thresholdE14) * E14;
  const stoppingVolts = maxKinetic / ELEMENTARY_CHARGE;

  return {
    subject: 'The photoelectric effect',
    context: `A student shines light of different frequencies on a metal and plots the maximum kinetic energy of the emitted electrons against the frequency of the light, as shown. The line meets the frequency axis at $${thresholdE14}\\times 10^{14}\\,\\text{Hz}$. The dashed line marks light of frequency $${lightE14}\\times 10^{14}\\,\\text{Hz}$.`,
    figure: <ThresholdGraphFigure thresholdE14={thresholdE14} lightE14={lightE14} />,
    parts: [
      {
        question: 'Calculate the work function of the metal.',
        model: `$\\phi = hf_0 = ${texNumber(PLANCK, 3)} \\times ${thresholdE14} \\times 10^{14} = ${texNumber(workFunction, 3)}\\,\\text{J}$`,
        lines: 3,
      },
      {
        question: 'Calculate the maximum kinetic energy of the electrons for the light marked by the dashed line, and the stopping voltage for that light.',
        model: `$E_{k(\\max)} = hf - hf_0 = ${texNumber(PLANCK, 3)} \\times (${lightE14} - ${thresholdE14}) \\times 10^{14} = ${texNumber(maxKinetic, 3)}\\,\\text{J}$. Then $V_s = \\dfrac{E_k}{e} = ${texNumber(stoppingVolts, 3)}\\,\\text{V}$`,
        lines: 5,
      },
      {
        question: 'State what the gradient of the line is equal to. A second metal has a larger work function. Explain how the line for the second metal differs from the one shown.',
        model: `Since $E_{k(\\max)} = hf - \\phi$, the graph is a straight line whose **gradient is Planck's constant**, $h = ${texNumber(PLANCK, 3)}\\,\\text{J s}$. This depends only on a constant, so the line for the second metal has the **same gradient** and is parallel. It meets the frequency axis at $f_0 = \\dfrac{\\phi}{h}$, and a larger $\\phi$ gives a larger $f_0$, so the line is **shifted to the right**.`,
        lines: 6,
      },
    ],
    points: [
      { level: 'A', text: `Work function $= hf_0 = ${texNumber(workFunction, 3)}\\,\\text{J}$.` },
      { level: 'A', text: `Maximum kinetic energy $= ${texNumber(maxKinetic, 3)}\\,\\text{J}$.` },
      { level: 'M', text: `Stopping voltage $= E_k / e = ${texNumber(stoppingVolts, 3)}\\,\\text{V}$.` },
      { level: 'M', text: 'The gradient equals Planck\'s constant, so the line for the second metal is parallel.' },
      { level: 'E', text: 'Complete answer: a larger work function means a larger threshold frequency $f_0 = \\phi / h$, so the parallel line is shifted to the right.' },
    ],
  };
};

export const photoelectricTemplates = [lightOnPlate, thresholdGraph] as const;
