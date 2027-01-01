import { Arrow, Diagram, Label } from '../../../components/content/worksheet/Diagram';
import { oneQuestionEach, pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { fixed } from '../../../simulation/format';
import { texNumber } from '../../../simulation/texNumber';
import { ELECTRON_MASS, ELEMENTARY_CHARGE, LIGHT_SPEED, NANOMETRES_PER_METRE, PLANCK, RYDBERG } from '../sims/constants';
import { levelEnergy, transitionWavelengthNm } from '../sims/hydrogen';
import { atomTemplates } from './atomTemplates';

const IONISING_START_LEVELS = [2, 3] as const;
const IONISING_PHOTON_ENERGIES_EV = [4.5, 5.0, 6.0, 8.0] as const;

const DRAWN_LEVELS = [1, 2, 3, 4] as const;
const LEVEL_LEFT = 100;
const LEVEL_RIGHT = 320;
const ARROW_X = 210;
const LEVEL_GAP = 55;
const BOTTOM_LEVEL_Y = 250;
const IONISED_Y = BOTTOM_LEVEL_Y - DRAWN_LEVELS.length * LEVEL_GAP;

const levelY = (level: number) => BOTTOM_LEVEL_Y - (level - 1) * LEVEL_GAP;

const LevelRow = ({ y, name, energyText }: { readonly y: number; readonly name: string; readonly energyText: string }) => (
  <g>
    <line x1={LEVEL_LEFT} y1={y} x2={LEVEL_RIGHT} y2={y} stroke="currentColor" strokeWidth={1.6} />
    <Label x={LEVEL_LEFT - 8} y={y + 4} anchor="end">
      {name}
    </Label>
    <Label x={LEVEL_RIGHT + 8} y={y + 4} anchor="start">
      {energyText}
    </Label>
  </g>
);

const IonisationFigure = ({ level }: { readonly level: number }) => (
  <Diagram width={420} height={290} label={`An energy level diagram for a hydrogen atom showing levels n equals 1 to 4 and the ionisation level at zero energy, not to scale, with an upward arrow from level ${level} to the ionisation level for an electron absorbing a photon.`}>
    <LevelRow y={IONISED_Y} name="n = ∞" energyText="0 eV" />
    {DRAWN_LEVELS.map((drawn) => (
      <LevelRow key={drawn} y={levelY(drawn)} name={`n = ${drawn}`} energyText={`${fixed(levelEnergy(drawn), 2)} eV`} />
    ))}
    <Arrow from={[ARROW_X, levelY(level)]} to={[ARROW_X, IONISED_Y]} />
    <Label x={ARROW_X + 10} y={(IONISED_Y + levelY(DRAWN_LEVELS.length)) / 2 + 4} anchor="start">
      photon absorbed
    </Label>
    <Label x={LEVEL_LEFT} y={BOTTOM_LEVEL_Y + 26} anchor="start">
      (not to scale)
    </Label>
  </Diagram>
);

const ionisation: WorksheetTemplate = (random) => {
  const level = pick(IONISING_START_LEVELS, random);
  const photonEv = pick(IONISING_PHOTON_ENERGIES_EV, random);
  const startEv = levelEnergy(level);
  const ionisationEv = -startEv;
  const ionisationJoules = ionisationEv * ELEMENTARY_CHARGE;
  const kineticEv = photonEv - ionisationEv;
  const kineticJoules = kineticEv * ELEMENTARY_CHARGE;
  const speed = Math.sqrt((2 * kineticJoules) / ELECTRON_MASS);

  return {
    subject: 'Models of the atom and spectra',
    context: `A hydrogen atom has its electron in level $n = ${level}$. The energy of level $n$ is $E_n = -13.6 / n^2\\,\\text{eV}$ and the ionisation level is at $0\\,\\text{eV}$, as shown. The atom absorbs a photon of energy $${photonEv}\\,\\text{eV}$, which frees the electron from the atom.`,
    figure: <IonisationFigure level={level} />,
    parts: [
      {
        question: `Calculate the energy needed to ionise a hydrogen atom from level $n = ${level}$, in eV and in joules.`,
        model: `$E_{\\text{ion}} = 0 - E_${level} = 0 - (${fixed(startEv, 2)}) = ${fixed(ionisationEv, 2)}\\,\\text{eV}$. In joules: $${fixed(ionisationEv, 2)} \\times ${texNumber(ELEMENTARY_CHARGE, 3)} = ${texNumber(ionisationJoules, 3)}\\,\\text{J}$`,
        lines: 4,
      },
      {
        question: 'Calculate the kinetic energy of the freed electron, in joules, and its speed.',
        model: `The photon energy left over after ionising goes to the electron: $E_k = ${photonEv} - ${fixed(ionisationEv, 2)} = ${fixed(kineticEv, 2)}\\,\\text{eV} = ${texNumber(kineticJoules, 3)}\\,\\text{J}$. Then $v = \\sqrt{\\dfrac{2E_k}{m}} = \\sqrt{\\dfrac{2 \\times ${texNumber(kineticJoules, 3)}}{${texNumber(ELECTRON_MASS, 3)}}} = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$`,
        lines: 5,
      },
      {
        question: 'Explain why this photon can be absorbed even though its energy is not equal to the gap between any two levels, and why the absorption spectrum of hydrogen still has dark lines at certain wavelengths only.',
        model: 'An electron jumping **between two levels** can only absorb a photon whose energy **exactly matches** the gap, so only certain wavelengths are removed from white light: the **dark lines**. An electron that is **freed from the atom** is no longer in a level, so its kinetic energy is not restricted. Any photon with **at least the ionisation energy** can be absorbed, and the **extra energy** becomes kinetic energy of the free electron.',
        lines: 6,
      },
    ],
    points: [
      { level: 'A', text: `Ionisation energy $= ${fixed(ionisationEv, 2)}\\,\\text{eV} = ${texNumber(ionisationJoules, 3)}\\,\\text{J}$.` },
      { level: 'A', text: `Kinetic energy of the electron $= ${texNumber(kineticJoules, 3)}\\,\\text{J}$.` },
      { level: 'M', text: `Speed $= \\sqrt{2E_k / m} = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'M', text: 'A jump between two levels needs a photon of exactly the energy difference, so only certain wavelengths are absorbed and dark lines appear.' },
      { level: 'E', text: 'Complete answer: a freed electron has no fixed energies, so any photon above the ionisation energy is absorbed and the extra energy is its kinetic energy.' },
    ],
  };
};

const BALMER_UPPER_LEVELS = [3, 4, 5, 6] as const;

const SPECTRUM_LEFT = 40;
const SPECTRUM_FIRST_NM = 350;
const PX_PER_NM = 1.1;
const SPECTRUM_BASE_Y = 150;
const SPECTRUM_LINE_TOP_Y = 68;
const SPECTRUM_LIMIT_TOP_Y = 40;
const SPECTRUM_RIGHT = 440;
const TICKS_NM = [400, 500, 600, 700] as const;

const spectrumX = (wavelengthNm: number) => SPECTRUM_LEFT + (wavelengthNm - SPECTRUM_FIRST_NM) * PX_PER_NM;

const BalmerFigure = ({ wavelengthNm, limitNm }: { readonly wavelengthNm: number; readonly limitNm: number }) => (
  <Diagram width={460} height={200} label={`A wavelength scale from 350 to 700 nanometres. A dashed line marks the series limit at ${fixed(limitNm, 0)} nanometres and a solid line marks one line of the hydrogen spectrum at ${wavelengthNm} nanometres.`}>
    <Arrow from={[SPECTRUM_LEFT, SPECTRUM_BASE_Y]} to={[SPECTRUM_RIGHT, SPECTRUM_BASE_Y]} />
    {TICKS_NM.map((tick) => (
      <Label key={tick} x={spectrumX(tick)} y={SPECTRUM_BASE_Y + 18}>
        {`${tick}`}
      </Label>
    ))}
    <Label x={SPECTRUM_RIGHT} y={SPECTRUM_BASE_Y + 40} anchor="end">
      wavelength, λ (nm)
    </Label>
    <line x1={spectrumX(limitNm)} y1={SPECTRUM_LIMIT_TOP_Y} x2={spectrumX(limitNm)} y2={SPECTRUM_BASE_Y} stroke="currentColor" strokeWidth={1} strokeDasharray="4 4" />
    <Label x={spectrumX(limitNm)} y={SPECTRUM_LIMIT_TOP_Y - 10} anchor="start">
      series limit
    </Label>
    <line x1={spectrumX(wavelengthNm)} y1={SPECTRUM_LINE_TOP_Y} x2={spectrumX(wavelengthNm)} y2={SPECTRUM_BASE_Y} stroke="currentColor" strokeWidth={2.4} />
    <Label x={spectrumX(wavelengthNm)} y={SPECTRUM_LINE_TOP_Y - 10}>
      {`${wavelengthNm} nm`}
    </Label>
  </Diagram>
);

const BALMER_LOWER_LEVEL = 2;

const balmerLine: WorksheetTemplate = (random) => {
  const upper = pick(BALMER_UPPER_LEVELS, random);
  const wavelengthNm = Math.round(transitionWavelengthNm(upper, BALMER_LOWER_LEVEL));
  const wavelength = wavelengthNm / NANOMETRES_PER_METRE;
  const limitNm = (BALMER_LOWER_LEVEL ** 2 / RYDBERG) * NANOMETRES_PER_METRE;
  const inverseSquare = 1 / BALMER_LOWER_LEVEL ** 2 - 1 / (RYDBERG * wavelength);
  const foundLevel = 1 / Math.sqrt(inverseSquare);
  const photonJoules = (PLANCK * LIGHT_SPEED) / wavelength;
  const photonEv = photonJoules / ELEMENTARY_CHARGE;
  const gapEv = levelEnergy(upper) - levelEnergy(BALMER_LOWER_LEVEL);

  return {
    subject: 'Models of the atom and spectra',
    context: `One line in the hydrogen spectrum has a wavelength of $${wavelengthNm}\\,\\text{nm}$, as shown on the wavelength scale. It is made when an electron jumps down to level $n = ${BALMER_LOWER_LEVEL}$. The dashed line marks the shortest wavelength in the series that ends on level $n = ${BALMER_LOWER_LEVEL}$. The energy of level $n$ is $E_n = -13.6 / n^2\\,\\text{eV}$.`,
    figure: <BalmerFigure wavelengthNm={wavelengthNm} limitNm={limitNm} />,
    parts: [
      {
        question: 'Use the Rydberg formula to find the level the electron jumped from.',
        model: `$\\dfrac{1}{\\lambda} = R\\left(\\dfrac{1}{${BALMER_LOWER_LEVEL}^2} - \\dfrac{1}{n^2}\\right)$, so $\\dfrac{1}{n^2} = \\dfrac{1}{${BALMER_LOWER_LEVEL}^2} - \\dfrac{1}{R\\lambda} = 0.25 - \\dfrac{1}{${texNumber(RYDBERG, 4)} \\times ${texNumber(wavelength, 3)}} = ${texNumber(inverseSquare, 3)}$. So $n = ${texNumber(foundLevel, 3)}$, which is level $n = ${upper}$`,
        lines: 5,
      },
      {
        question: 'Calculate the energy of the photon in eV, and show that it equals the energy difference between the two levels.',
        model: `$E = \\dfrac{hc}{\\lambda} = \\dfrac{${texNumber(PLANCK, 3)} \\times ${texNumber(LIGHT_SPEED, 3)}}{${texNumber(wavelength, 3)}} = ${texNumber(photonJoules, 3)}\\,\\text{J} = ${texNumber(photonEv, 3)}\\,\\text{eV}$. The levels give $E_${upper} - E_${BALMER_LOWER_LEVEL} = ${fixed(levelEnergy(upper), 2)} - (${fixed(levelEnergy(BALMER_LOWER_LEVEL), 2)}) = ${texNumber(gapEv, 3)}\\,\\text{eV}$, which agrees`,
        lines: 5,
      },
      {
        question: 'Explain why the lines of this series get closer together towards shorter wavelengths, and why there are no lines of the series at wavelengths shorter than the dashed line.',
        model: `The energy levels get **closer together** as $n$ increases, so jumps from higher levels differ **less and less** in energy, and their lines crowd together. The shortest wavelength, the **series limit**, comes from the biggest possible jump to level ${BALMER_LOWER_LEVEL}: from $n = \\infty$, at $\\lambda = \\dfrac{${BALMER_LOWER_LEVEL}^2}{R} = ${texNumber(limitNm, 3)}\\,\\text{nm}$. No level lies **above the ionisation level** for a bound electron to jump from, so there are no lines of the series beyond the limit.`,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `The electron jumped from level $n = ${upper}$.` },
      { level: 'A', text: `Photon energy $= ${texNumber(photonEv, 3)}\\,\\text{eV}$.` },
      { level: 'M', text: `The energy difference $E_${upper} - E_${BALMER_LOWER_LEVEL} = ${texNumber(gapEv, 3)}\\,\\text{eV}$ matches the photon energy.` },
      { level: 'M', text: 'The levels get closer together as n increases, so the lines crowd together.' },
      { level: 'E', text: `Complete answer: the biggest jump is from the ionisation level, giving the series limit of $${texNumber(limitNm, 3)}\\,\\text{nm}$, and nothing above that level can make a shorter wavelength in the series.` },
    ],
  };
};

export const atomTopicTemplates = [...atomTemplates, ionisation, balmerLine] as const;

export const atomTopicQuestions = oneQuestionEach(atomTopicTemplates);
