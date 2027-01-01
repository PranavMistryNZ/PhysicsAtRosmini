import { Arrow, Diagram, Label } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { fixed } from '../../../simulation/format';
import { texNumber } from '../../../simulation/texNumber';
import { ELEMENTARY_CHARGE } from '../sims/constants';
import { type Jump, levelEnergy, seriesOf, transitionWavelengthNm } from '../sims/hydrogen';

const DRAWN_LEVELS = [1, 2, 3, 4] as const;
const JUMPS: readonly [Jump, ...Jump[]] = [
  { from: 3, to: 2 },
  { from: 4, to: 2 },
  { from: 4, to: 3 },
  { from: 3, to: 1 },
  { from: 4, to: 1 },
  { from: 2, to: 1 },
];

const LEVEL_LEFT = 100;
const LEVEL_RIGHT = 320;
const ARROW_X = 210;
const LEVEL_GAP = 60;
const BOTTOM_LEVEL_Y = 230;

const levelY = (level: number) => BOTTOM_LEVEL_Y - (level - 1) * LEVEL_GAP;

const LevelsFigure = ({ upper, lower }: { readonly upper: number; readonly lower: number }) => (
  <Diagram width={420} height={260} label={`An energy level diagram for a hydrogen atom showing levels n equals 1 to 4, not to scale, with an arrow for the electron jumping down from level ${upper} to level ${lower} and a photon emitted.`}>
    {DRAWN_LEVELS.map((level) => (
      <g key={level}>
        <line x1={LEVEL_LEFT} y1={levelY(level)} x2={LEVEL_RIGHT} y2={levelY(level)} stroke="currentColor" strokeWidth={1.6} />
        <Label x={LEVEL_LEFT - 8} y={levelY(level) + 4} anchor="end">
          {`n = ${level}`}
        </Label>
        <Label x={LEVEL_RIGHT + 8} y={levelY(level) + 4} anchor="start">
          {`${fixed(levelEnergy(level), 2)} eV`}
        </Label>
      </g>
    ))}
    <Arrow from={[ARROW_X, levelY(upper)]} to={[ARROW_X, levelY(lower)]} />
    <Label x={ARROW_X + 10} y={(levelY(upper) + levelY(lower)) / 2 + 4} anchor="start">
      photon emitted
    </Label>
  </Diagram>
);

const emissionLine: WorksheetTemplate = (random) => {
  const { from: upper, to: lower } = pick(JUMPS, random);
  const upperEv = levelEnergy(upper);
  const lowerEv = levelEnergy(lower);
  const photonEv = upperEv - lowerEv;
  const photonJoules = photonEv * ELEMENTARY_CHARGE;
  const wavelengthNm = transitionWavelengthNm(upper, lower);
  const seriesName = seriesOf(lower).name;

  return {
    subject: 'Models of the atom and spectra',
    context: `The energy levels of a hydrogen atom are shown, not to scale. The ground state is $-13.6\\,\\text{eV}$, and the energy of level $n$ is $E_n = -13.6 / n^2\\,\\text{eV}$. An electron in the atom jumps from level $n = ${upper}$ to level $n = ${lower}$ and a photon is emitted.`,
    figure: <LevelsFigure upper={upper} lower={lower} />,
    parts: [
      {
        question: 'Calculate the energy of the photon emitted, in eV and in joules.',
        model: `$E = E_{${upper}} - E_{${lower}} = ${fixed(upperEv, 2)} - (${fixed(lowerEv, 2)}) = ${texNumber(photonEv, 3)}\\,\\text{eV}$. In joules: $${texNumber(photonEv, 3)} \\times ${texNumber(ELEMENTARY_CHARGE, 3)} = ${texNumber(photonJoules, 3)}\\,\\text{J}$`,
        lines: 4,
      },
      {
        question: 'Calculate the wavelength of the photon, using the Rydberg formula.',
        model: `$\\dfrac{1}{\\lambda} = R\\left(\\dfrac{1}{${lower}^2} - \\dfrac{1}{${upper}^2}\\right)$, so $\\lambda = ${texNumber(wavelengthNm, 3)}\\,\\text{nm}$`,
        lines: 4,
      },
      {
        question: `Explain why the light from hydrogen gas forms a line spectrum, and why this line belongs to the ${seriesName} series. Explain why a jump across a bigger gap between levels gives a photon of shorter wavelength.`,
        model: `Electrons can only have **certain energies**, the energy levels. When an electron jumps down a level, the photon carries away exactly the **difference in energy**, so only certain photon energies, and so **certain wavelengths**, are emitted: a line spectrum. Every jump that ends on level ${lower} belongs to the ${seriesName} series. A jump across a **bigger energy gap** emits a photon with more energy, and since $E = \\dfrac{hc}{\\lambda}$ a higher frequency and a **shorter wavelength**.`,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Photon energy $= ${texNumber(photonEv, 3)}\\,\\text{eV} = ${texNumber(photonJoules, 3)}\\,\\text{J}$.` },
      { level: 'A', text: `Wavelength $= ${texNumber(wavelengthNm, 3)}\\,\\text{nm}$.` },
      { level: 'M', text: 'Electrons have only certain energies, and the photon energy equals the energy difference between the levels, so only certain wavelengths appear.' },
      { level: 'M', text: `The jumps ending on level ${lower} make the ${seriesName} series.` },
      { level: 'E', text: `Complete answer: a bigger energy gap gives a photon of higher energy and frequency, and so a shorter wavelength.` },
    ],
  };
};

export const atomTemplates = [emissionLine] as const;
