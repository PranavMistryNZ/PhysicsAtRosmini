import { Arrow, Diagram, Label } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { fixed } from '../../../simulation/format';
import { texNumber } from '../../../simulation/texNumber';
import { ELECTRON_MASS, ELEMENTARY_CHARGE, NANOMETRES_PER_METRE, PLANCK } from '../sims/constants';
import { FIRST_ORBIT_RADIUS_NM, orbitRadiusNm } from '../sims/deBroglie';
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
    <Label x={ARROW_X + 10} y={levelY(upper) + LEVEL_GAP / 2 + 4} anchor="start">
      photon emitted
    </Label>
    <Label x={LEVEL_LEFT} y={BOTTOM_LEVEL_Y + 26} anchor="start">
      (not to scale)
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

const ORBIT_LEVELS = [2, 3, 4] as const;

const ORBIT_CENTRE_X = 210;
const ORBIT_CENTRE_Y = 130;
const ORBIT_DRAWN_RADIUS = 90;
const WAVE_AMPLITUDE = 10;
const WAVE_SAMPLES = 180;

/** The electron wave drawn round the orbit: n whole wavelengths, so the wave joins up with itself. */
const electronWavePoints = (level: number) =>
  Array.from({ length: WAVE_SAMPLES + 1 }, (_, index) => {
    const angle = (index / WAVE_SAMPLES) * 2 * Math.PI;
    const radius = ORBIT_DRAWN_RADIUS + WAVE_AMPLITUDE * Math.sin(level * angle);

    return `${ORBIT_CENTRE_X + radius * Math.cos(angle)},${ORBIT_CENTRE_Y + radius * Math.sin(angle)}`;
  }).join(' ');

const ElectronWaveFigure = ({ level }: { readonly level: number }) => (
  <Diagram width={420} height={260} label={`The electron in a hydrogen atom at level n equals ${level}, drawn as a wave going round the nucleus with exactly ${level} wavelengths fitting into the circular orbit.`}>
    <circle cx={ORBIT_CENTRE_X} cy={ORBIT_CENTRE_Y} r={ORBIT_DRAWN_RADIUS} fill="none" stroke="currentColor" strokeWidth={0.8} strokeDasharray="3 4" />
    <polyline points={electronWavePoints(level)} fill="none" stroke="currentColor" strokeWidth={1.8} />
    <circle cx={ORBIT_CENTRE_X} cy={ORBIT_CENTRE_Y} r={5} fill="currentColor" />
    <Label x={ORBIT_CENTRE_X + 10} y={ORBIT_CENTRE_Y + 4} anchor="start">
      nucleus
    </Label>
    <Label x={ORBIT_CENTRE_X} y={ORBIT_CENTRE_Y - ORBIT_DRAWN_RADIUS - 20}>
      {`orbit n = ${level}`}
    </Label>
  </Diagram>
);

const electronWave: WorksheetTemplate = (random) => {
  const level = pick(ORBIT_LEVELS, random);
  const radiusNm = orbitRadiusNm(level);
  const circumferenceNm = 2 * Math.PI * radiusNm;
  const wavelengthNm = circumferenceNm / level;
  const wavelength = wavelengthNm / NANOMETRES_PER_METRE;
  const momentum = PLANCK / wavelength;
  const speed = momentum / ELECTRON_MASS;

  return {
    subject: 'Models of the atom and spectra',
    context: `In the Bohr model of hydrogen the radius of the orbit of level $n$ is $r_n = r_1 n^2$, where $r_1 = ${FIRST_ORBIT_RADIUS_NM}\\,\\text{nm}$. The electron has a wavelength, and a whole number of wavelengths fits round the orbit, as shown for the electron in level $n = ${level}$.`,
    figure: <ElectronWaveFigure level={level} />,
    parts: [
      {
        question: `Calculate the radius of the orbit of level $n = ${level}$.`,
        model: `$r_${level} = r_1 n^2 = ${FIRST_ORBIT_RADIUS_NM} \\times ${level}^2 = ${texNumber(radiusNm, 3)}\\,\\text{nm}$`,
        lines: 3,
      },
      {
        question: 'Calculate the de Broglie wavelength of the electron in this orbit, and its speed.',
        model: `The orbit holds ${level} wavelengths: $\\lambda = \\dfrac{2\\pi r}{n} = \\dfrac{2\\pi \\times ${texNumber(radiusNm, 3)}}{${level}} = ${texNumber(wavelengthNm, 3)}\\,\\text{nm}$. Then $v = \\dfrac{p}{m} = \\dfrac{h}{m\\lambda} = \\dfrac{${texNumber(PLANCK, 3)}}{${texNumber(ELECTRON_MASS, 3)} \\times ${texNumber(wavelength, 3)}} = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$`,
        lines: 6,
      },
      {
        question: 'Explain why an electron in the atom can only be in orbits where a whole number of wavelengths fits round the circumference, and what this means for its energy.',
        model: 'The electron behaves as a **wave** going round the nucleus. If the wave does **not** join up with itself after one trip, each trip **interferes destructively** with the last and the wave cancels out, so the electron cannot stay in that orbit. Only orbits with $2\\pi r = n\\lambda$ give a **standing wave**. So only certain orbit radii are allowed, and therefore only **certain energies**: the energy levels.',
        lines: 6,
      },
    ],
    points: [
      { level: 'A', text: `Orbit radius $= ${texNumber(radiusNm, 3)}\\,\\text{nm}$.` },
      { level: 'A', text: `Wavelength $= \\dfrac{2\\pi r}{n} = ${texNumber(wavelengthNm, 3)}\\,\\text{nm}$.` },
      { level: 'M', text: `Speed $= \\dfrac{h}{m\\lambda} = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'M', text: 'The electron is a wave, and only a whole number of wavelengths round the orbit gives a standing wave.' },
      { level: 'E', text: 'Complete answer: any other orbit would cancel itself by destructive interference, so only certain radii, and so only certain energies, are allowed.' },
    ],
  };
};

export const atomTemplates = [emissionLine, electronWave] as const;
