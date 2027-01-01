import { Arrow, Diagram, Label } from '../../../components/content/worksheet/Diagram';
import { oneQuestionEach, pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { ELEMENTARY_CHARGE, PLANCK } from '../sims/constants';
import { photoelectricTemplates } from './photoelectricTemplates';

const E19 = 1e-19;
const E14 = 1e14;

/** Chosen so the work function that follows stays above caesium's, the lowest of any real metal. */
const STOPPING_VOLTAGES_V = [0.8, 1.0, 1.2] as const;
const GRAPH_LIGHT_FREQUENCIES_E14_HZ = [8.5, 9.0] as const;

const CURRENT_BASE_Y = 200;
const CURRENT_ZERO_X = 190;
const PX_PER_STOPPING_VOLT = 40;
const PLATEAU_OFFSET_PX = 60;
const CURRENT_RIGHT_X = 400;
const SOLID_SATURATION_PX = 50;
const DASHED_SATURATION_PX = 100;
const CURVE_SAMPLES = 24;

/** Rises from zero at the stopping voltage and levels off at the saturation current. */
const currentCurvePoints = (stoppingVolts: number, saturationPx: number) => {
  const startX = CURRENT_ZERO_X - stoppingVolts * PX_PER_STOPPING_VOLT;
  const plateauX = CURRENT_ZERO_X + PLATEAU_OFFSET_PX;
  const rising = Array.from({ length: CURVE_SAMPLES + 1 }, (_, index) => {
    const fraction = index / CURVE_SAMPLES;

    return `${startX + fraction * (plateauX - startX)},${CURRENT_BASE_Y - saturationPx * fraction * (2 - fraction)}`;
  });

  return [...rising, `${CURRENT_RIGHT_X - 10},${CURRENT_BASE_Y - saturationPx}`].join(' ');
};

const StoppingVoltageFigure = ({ stoppingVolts }: { readonly stoppingVolts: number }) => (
  <Diagram width={440} height={250} label="A graph of photocurrent against potential difference. Two curves start together at the negative stopping voltage and rise to a flat saturation current. The solid curve is for the light used and the dashed curve, which levels off higher, is for brighter light of the same frequency.">
    <Arrow from={[CURRENT_ZERO_X, CURRENT_BASE_Y]} to={[CURRENT_ZERO_X, 20]} />
    <Arrow from={[40, CURRENT_BASE_Y]} to={[CURRENT_RIGHT_X, CURRENT_BASE_Y]} />
    <Label x={CURRENT_ZERO_X + 8} y={18} anchor="start">
      photocurrent, I
    </Label>
    <Label x={CURRENT_RIGHT_X} y={CURRENT_BASE_Y + 36} anchor="end">
      potential difference, V
    </Label>
    <polyline points={currentCurvePoints(stoppingVolts, SOLID_SATURATION_PX)} fill="none" stroke="currentColor" strokeWidth={1.8} />
    <polyline points={currentCurvePoints(stoppingVolts, DASHED_SATURATION_PX)} fill="none" stroke="currentColor" strokeWidth={1.8} strokeDasharray="6 4" />
    <Label x={CURRENT_ZERO_X} y={CURRENT_BASE_Y + 16}>
      0
    </Label>
    <Label x={CURRENT_ZERO_X - stoppingVolts * PX_PER_STOPPING_VOLT} y={CURRENT_BASE_Y + 16}>
      {`-${stoppingVolts} V`}
    </Label>
    <Label x={CURRENT_RIGHT_X - 5} y={CURRENT_BASE_Y - SOLID_SATURATION_PX - 8} anchor="end">
      light used
    </Label>
    <Label x={CURRENT_RIGHT_X - 5} y={CURRENT_BASE_Y - DASHED_SATURATION_PX - 8} anchor="end">
      brighter light
    </Label>
  </Diagram>
);

const stoppingVoltageGraph: WorksheetTemplate = (random) => {
  const stoppingVolts = pick(STOPPING_VOLTAGES_V, random);
  const lightE14 = pick(GRAPH_LIGHT_FREQUENCIES_E14_HZ, random);
  const maxKinetic = ELEMENTARY_CHARGE * stoppingVolts;
  const photonEnergy = PLANCK * lightE14 * E14;
  const workFunction = photonEnergy - maxKinetic;
  const thresholdFrequency = workFunction / PLANCK;

  return {
    subject: 'The photoelectric effect',
    context: `Light of frequency $${lightE14}\\times 10^{14}\\,\\text{Hz}$ shines on a metal plate in a photocell. The graph shows the photocurrent as the potential difference between the plate and the collector is changed. The current falls to zero when the potential difference is $-${stoppingVolts}\\,\\text{V}$. The dashed curve is for brighter light of the same frequency.`,
    figure: <StoppingVoltageFigure stoppingVolts={stoppingVolts} />,
    parts: [
      {
        question: 'Calculate the maximum kinetic energy of the emitted electrons, in joules.',
        model: `The stopping voltage is the potential difference that just stops the fastest electrons: $E_{k(\\max)} = eV_s = ${texNumber(ELEMENTARY_CHARGE, 3)} \\times ${stoppingVolts} = ${texNumber(maxKinetic, 3)}\\,\\text{J}$`,
        lines: 3,
      },
      {
        question: 'Calculate the work function of the metal and its threshold frequency.',
        model: `$hf = ${texNumber(PLANCK, 3)} \\times ${lightE14} \\times 10^{14} = ${texNumber(photonEnergy, 3)}\\,\\text{J}$. Then $\\phi = hf - E_{k(\\max)} = ${texNumber(photonEnergy, 3)} - ${texNumber(maxKinetic, 3)} = ${texNumber(workFunction, 3)}\\,\\text{J}$. The threshold frequency is $f_0 = \\dfrac{\\phi}{h} = \\dfrac{${texNumber(workFunction, 3)}}{${texNumber(PLANCK, 3)}} = ${texNumber(thresholdFrequency, 3)}\\,\\text{Hz}$`,
        lines: 6,
      },
      {
        question: 'Explain why the dashed curve starts at the same stopping voltage as the solid curve, but levels off at a higher current.',
        model: 'The fastest electrons have a maximum kinetic energy $hf - \\phi$, which depends only on the **frequency** and the metal. The frequency has not changed, so the **stopping voltage is the same**. The current levels off when **every emitted electron** reaches the collector. Brighter light means **more photons** each second, so **more electrons** are emitted each second, and the **saturation current is higher**.',
        lines: 6,
      },
    ],
    points: [
      { level: 'A', text: `Maximum kinetic energy $= eV_s = ${texNumber(maxKinetic, 3)}\\,\\text{J}$.` },
      { level: 'A', text: `Work function $= hf - E_k = ${texNumber(workFunction, 3)}\\,\\text{J}$.` },
      { level: 'M', text: `Threshold frequency $= \\phi / h = ${texNumber(thresholdFrequency, 3)}\\,\\text{Hz}$.` },
      { level: 'M', text: 'The maximum kinetic energy depends on frequency, not intensity, so the stopping voltage stays the same.' },
      { level: 'E', text: 'Complete answer: brighter light gives more photons each second, so more electrons each second, and all of them are collected at saturation, so the saturation current is higher.' },
    ],
  };
};

const THREE_METALS_LIGHT_E14_HZ = [7.5, 8.0] as const;

type Metal = { readonly letter: string; readonly name: string; readonly workFunctionE19: number };

/** Work functions of real metals, in units of 1e-19 J. */
const CAESIUM = { name: 'caesium', workFunctionE19: 3.4 } as const;
const SODIUM = { name: 'sodium', workFunctionE19: 3.7 } as const;
const CALCIUM = { name: 'calcium', workFunctionE19: 4.6 } as const;
const MAGNESIUM = { name: 'magnesium', workFunctionE19: 5.9 } as const;
const ZINC = { name: 'zinc', workFunctionE19: 6.9 } as const;
const COPPER = { name: 'copper', workFunctionE19: 7.5 } as const;

type RealMetal = Omit<Metal, 'letter'>;

const LOW_METALS: readonly [RealMetal, ...RealMetal[]] = [CAESIUM, SODIUM];
const HIGH_METALS: readonly [RealMetal, ...RealMetal[]] = [MAGNESIUM, ZINC, COPPER];

const ENERGY_BASE_Y = 220;
const ENERGY_AXIS_X = 50;
const PX_PER_E19_J = 24;
const METAL_CENTRES_X = [110, 220, 330] as const;
const METAL_BAR_WIDTH = 60;
const PHOTON_LINE_END_X = 385;

const energyY = (energyE19: number) => ENERGY_BASE_Y - energyE19 * PX_PER_E19_J;

const ThreeMetalsFigure = ({ metals, photonEnergyE19 }: { readonly metals: readonly Metal[]; readonly photonEnergyE19: number }) => (
  <Diagram width={480} height={270} label="A bar chart of the work functions of three metals, P, Q and R, with a dashed horizontal line across the bars showing the energy of one photon of the light used. A bar taller than the dashed line is a metal whose work function is larger than the photon energy.">
    <Arrow from={[ENERGY_AXIS_X, ENERGY_BASE_Y]} to={[ENERGY_AXIS_X, 16]} />
    <Label x={ENERGY_AXIS_X + 8} y={16} anchor="start">
      energy
    </Label>
    {metals.map(({ letter, workFunctionE19 }, index) => {
      const centre = METAL_CENTRES_X[index] ?? 0;

      return (
        <g key={letter}>
          <rect x={centre - METAL_BAR_WIDTH / 2} y={energyY(workFunctionE19)} width={METAL_BAR_WIDTH} height={ENERGY_BASE_Y - energyY(workFunctionE19)} fill="none" stroke="currentColor" strokeWidth={1.6} />
          <Label x={centre} y={ENERGY_BASE_Y + 18}>
            {`metal ${letter}`}
          </Label>
          <Label x={centre} y={ENERGY_BASE_Y + 36}>
            {`${workFunctionE19} × 10⁻¹⁹ J`}
          </Label>
        </g>
      );
    })}
    <line x1={ENERGY_AXIS_X} y1={energyY(photonEnergyE19)} x2={PHOTON_LINE_END_X} y2={energyY(photonEnergyE19)} stroke="currentColor" strokeWidth={1.2} strokeDasharray="6 4" />
    <Label x={PHOTON_LINE_END_X + 6} y={energyY(photonEnergyE19) + 4} anchor="start">
      photon, hf
    </Label>
  </Diagram>
);

const threeMetals: WorksheetTemplate = (random) => {
  const lightE14 = pick(THREE_METALS_LIGHT_E14_HZ, random);
  const metalP: Metal = { letter: 'P', ...pick(LOW_METALS, random) };
  const metalQ: Metal = { letter: 'Q', ...pick(HIGH_METALS, random) };
  const metalR: Metal = { letter: 'R', ...CALCIUM };
  const metals = [metalP, metalQ, metalR];
  const photonEnergy = PLANCK * lightE14 * E14;
  const workFunctionP = metalP.workFunctionE19 * E19;
  const workFunctionR = metalR.workFunctionE19 * E19;
  const kineticP = photonEnergy - workFunctionP;
  const kineticR = photonEnergy - workFunctionR;
  const workFunctionsText = metals.map(({ letter, name, workFunctionE19 }) => `metal ${letter} (${name}) $${texNumber(workFunctionE19 * E19, 3)}\\,\\text{J}$`).join(', ');

  return {
    subject: 'The photoelectric effect',
    context: `Light of frequency $${lightE14}\\times 10^{14}\\,\\text{Hz}$ is shone, in turn, on three clean metals. Their work functions are: ${workFunctionsText}. The bar chart compares each work function with the energy of one photon of the light.`,
    figure: <ThreeMetalsFigure metals={metals} photonEnergyE19={photonEnergy / E19} />,
    parts: [
      {
        question: 'Calculate the energy of one photon of this light.',
        model: `$E = hf = ${texNumber(PLANCK, 3)} \\times ${lightE14} \\times 10^{14} = ${texNumber(photonEnergy, 3)}\\,\\text{J}$`,
        lines: 3,
      },
      {
        question: 'State which metals emit electrons with this light. Calculate the maximum kinetic energy of the electrons from metal P and from metal R.',
        model: `Electrons are emitted when $hf > \\phi$, which is true for metals P and R. Metal Q has a work function larger than the photon energy, so it emits none. For P: $E_{k(\\max)} = ${texNumber(photonEnergy, 3)} - ${texNumber(workFunctionP, 3)} = ${texNumber(kineticP, 3)}\\,\\text{J}$. For R: $E_{k(\\max)} = ${texNumber(photonEnergy, 3)} - ${texNumber(workFunctionR, 3)} = ${texNumber(kineticR, 3)}\\,\\text{J}$`,
        lines: 6,
      },
      {
        question: 'The light is made much brighter. Explain why metal Q still emits no electrons, even after the light has shone on it for a long time.',
        model: `An electron absorbs **one photon at a time**, and it cannot store up energy from several photons. Each photon has energy $${texNumber(photonEnergy, 3)}\\,\\text{J}$, which is **less than the work function** of Q, so no single photon can free an electron. A brighter light gives **more photons**, not photons of more energy, and waiting longer does not add the energy of different photons together. So **no electrons** are emitted.`,
        lines: 6,
      },
    ],
    points: [
      { level: 'A', text: `Photon energy $= hf = ${texNumber(photonEnergy, 3)}\\,\\text{J}$.` },
      { level: 'A', text: 'Metals P and R emit electrons because the photon energy is larger than their work functions, and Q does not.' },
      { level: 'M', text: `Maximum kinetic energy: P $= ${texNumber(kineticP, 3)}\\,\\text{J}$, R $= ${texNumber(kineticR, 3)}\\,\\text{J}$.` },
      { level: 'M', text: 'One electron absorbs one photon, and the photon energy of this light is less than the work function of Q.' },
      { level: 'E', text: 'Complete answer: brighter light has more photons but not more energy per photon, and the energies of separate photons cannot be added up, so no time delay or intensity can make Q emit.' },
    ],
  };
};

export const photoTopicTemplates = [...photoelectricTemplates, stoppingVoltageGraph, threeMetals] as const;

export const photoTopicQuestions = oneQuestionEach(photoTopicTemplates);
