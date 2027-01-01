import { Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { refract } from '../sims/snell';
import { BoundaryDiagram } from './BoundaryDiagram';

/** Each pair gives a whole number of centimetres for half a wavelength. */
type DipperSetting = { readonly speedCm: number; readonly frequencyHz: number };

const DIPPER_SETTINGS: readonly [DipperSetting, ...DipperSetting[]] = [
  { speedCm: 24, frequencyHz: 6 },
  { speedCm: 30, frequencyHz: 5 },
  { speedCm: 36, frequencyHz: 6 },
  { speedCm: 32, frequencyHz: 8 },
  { speedCm: 20, frequencyHz: 5 },
];
const SHORT_PATHS_CM = [24, 30, 36, 42] as const;
const HALF_WAVELENGTHS_EXTRA = [2, 3, 4, 5] as const;

const SOURCE_X = 70;
const UPPER_SOURCE_Y = 70;
const LOWER_SOURCE_Y = 190;
const POINT_X = 540;
const POINT_Y = 130;

const InterferenceFigure = ({ shortPathCm, longPathCm }: { readonly shortPathCm: number; readonly longPathCm: number }) => (
  <Diagram width={640} height={260} label="Two dippers S1 and S2 a short distance apart in a ripple tank. Straight lines join each dipper to a point P on the far side of the tank, and the length of each path is marked.">
    <circle cx={SOURCE_X} cy={UPPER_SOURCE_Y} r={6} fill="currentColor" />
    <circle cx={SOURCE_X} cy={LOWER_SOURCE_Y} r={6} fill="currentColor" />
    <line x1={SOURCE_X} y1={UPPER_SOURCE_Y} x2={POINT_X} y2={POINT_Y} stroke="currentColor" strokeWidth={1.4} />
    <line x1={SOURCE_X} y1={LOWER_SOURCE_Y} x2={POINT_X} y2={POINT_Y} stroke="currentColor" strokeWidth={1.4} />
    <circle cx={POINT_X} cy={POINT_Y} r={5} fill="none" stroke="currentColor" strokeWidth={1.8} />
    <Measure from={[SOURCE_X - 26, UPPER_SOURCE_Y]} to={[SOURCE_X - 26, LOWER_SOURCE_Y]} label="S₁S₂" side="left" />
    <Label x={SOURCE_X + 12} y={UPPER_SOURCE_Y - 10} anchor="start">
      S₁
    </Label>
    <Label x={SOURCE_X + 12} y={LOWER_SOURCE_Y + 20} anchor="start">
      S₂
    </Label>
    <Label x={POINT_X + 12} y={POINT_Y + 4} anchor="start">
      P
    </Label>
    <Label x={300} y={78}>{`S₁P = ${shortPathCm} cm`}</Label>
    <Label x={300} y={192}>{`S₂P = ${longPathCm} cm`}</Label>
  </Diagram>
);

const twoDippers: WorksheetTemplate = (random) => {
  const { speedCm, frequencyHz } = pick(DIPPER_SETTINGS, random);
  const shortPathCm = pick(SHORT_PATHS_CM, random);
  const extraHalfWavelengths = pick(HALF_WAVELENGTHS_EXTRA, random);
  const wavelengthCm = speedCm / frequencyHz;
  const pathDifferenceCm = (extraHalfWavelengths * wavelengthCm) / 2;
  const longPathCm = shortPathCm + pathDifferenceCm;
  const isConstructive = extraHalfWavelengths % 2 === 0;
  const effect = isConstructive ? 'constructive' : 'destructive';
  const result = isConstructive ? 'a large ripple (an antinode)' : 'calm water (a node)';
  const phase = isConstructive ? 'in phase, so crest meets crest and trough meets trough' : 'out of phase by half a cycle, so crest meets trough';
  const sum = isConstructive ? 'the displacements add to give a larger amplitude' : 'the displacements cancel to give nearly zero amplitude';

  return {
    subject: 'Waves and interference',
    context: `Two small dippers S₁ and S₂ vibrate in phase at $${frequencyHz}\\,\\text{Hz}$ in a ripple tank. The water waves travel at $${speedCm}\\,\\text{cm s}^{-1}$. Point P is $${shortPathCm}\\,\\text{cm}$ from S₁ and $${longPathCm}\\,\\text{cm}$ from S₂, as shown.`,
    figure: <InterferenceFigure shortPathCm={shortPathCm} longPathCm={longPathCm} />,
    parts: [
      {
        question: 'Calculate the wavelength of the water waves.',
        model: `$\\lambda = \\dfrac{v}{f} = \\dfrac{${speedCm}}{${frequencyHz}} = ${texNumber(wavelengthCm, 3)}\\,\\text{cm}$`,
        lines: 3,
      },
      {
        question: 'Calculate the path difference between the waves arriving at P. State whether the interference at P is constructive or destructive.',
        model: `Path difference $= ${longPathCm} - ${shortPathCm} = ${texNumber(pathDifferenceCm, 3)}\\,\\text{cm}$, which is $\\dfrac{${texNumber(pathDifferenceCm, 3)}}{${texNumber(wavelengthCm, 3)}} = ${texNumber(extraHalfWavelengths / 2, 3)}$ wavelengths. The interference is **${effect}**.`,
        lines: 4,
      },
      {
        question: 'Explain fully what an observer would see at P, and why the waves from the two dippers produce this effect.',
        model: `The waves from the two dippers **superpose** at P: the total displacement is the sum of the two displacements. The path difference is ${texNumber(extraHalfWavelengths / 2, 3)} wavelengths, so the two waves arrive **${phase}**. So ${sum}. At P the observer sees **${result}**. The dippers vibrate in phase, so the path difference alone decides the effect.`,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Wavelength $= ${texNumber(wavelengthCm, 3)}\\,\\text{cm}$.` },
      { level: 'A', text: `Path difference $= ${texNumber(pathDifferenceCm, 3)}\\,\\text{cm}$.` },
      { level: 'M', text: `Path difference is ${texNumber(extraHalfWavelengths / 2, 3)} wavelengths, so the interference is ${effect}.` },
      { level: 'M', text: `The waves arrive ${phase}.` },
      { level: 'E', text: `Superposition explained in full: ${sum}, so P is ${result}.` },
    ],
  };
};

const DEEP_WAVELENGTHS_CM = [3, 4, 5, 6] as const;
const DEEP_FREQUENCIES_HZ = [4, 5, 6, 8] as const;
const SHALLOW_WAVELENGTH_SHARES = [0.5, 0.6, 0.8] as const;
const WAVEFRONT_ANGLES_DEGREES = [30, 40, 50, 60] as const;

const waterDepth: WorksheetTemplate = (random) => {
  const deepWavelengthCm = pick(DEEP_WAVELENGTHS_CM, random);
  const frequencyHz = pick(DEEP_FREQUENCIES_HZ, random);
  const incidenceDegrees = pick(WAVEFRONT_ANGLES_DEGREES, random);
  const shallowWavelengthCm = deepWavelengthCm * pick(SHALLOW_WAVELENGTH_SHARES, random);
  const deepSpeedCm = frequencyHz * deepWavelengthCm;
  const shallowSpeedCm = frequencyHz * shallowWavelengthCm;
  // Speed in a medium is proportional to wavelength, so wavelengths stand in for the inverse of the refractive indices.
  const { refraction } = refract(shallowWavelengthCm, deepWavelengthCm, incidenceDegrees);
  const refractionDegrees = refraction ?? 0;

  return {
    subject: 'Refraction of water waves',
    context: `Plane water waves of frequency $${frequencyHz}\\,\\text{Hz}$ and wavelength $${texNumber(deepWavelengthCm, 3)}\\,\\text{cm}$ travel in deep water and meet a boundary with shallow water. The waves travel at $${incidenceDegrees}^{\\circ}$ to the normal in the deep water. In the shallow water the wavelength is $${texNumber(shallowWavelengthCm, 3)}\\,\\text{cm}$.`,
    figure: <BoundaryDiagram label="A ray showing the direction of travel of water waves, arriving from deep water at the top and bending towards the normal as it crosses a horizontal boundary into shallow water." incidenceDegrees={incidenceDegrees} refractionDegrees={refractionDegrees} upperName="deep water" lowerName="shallow water" rayName="wave direction" />,
    parts: [
      {
        question: 'Calculate the speed of the waves in the deep water and in the shallow water.',
        model: `The frequency stays the same. Deep: $v = f\\lambda = ${frequencyHz} \\times ${texNumber(deepWavelengthCm, 3)} = ${texNumber(deepSpeedCm, 3)}\\,\\text{cm s}^{-1}$. Shallow: $v = ${frequencyHz} \\times ${texNumber(shallowWavelengthCm, 3)} = ${texNumber(shallowSpeedCm, 3)}\\,\\text{cm s}^{-1}$.`,
        lines: 4,
      },
      {
        question: 'Calculate the angle of refraction in the shallow water.',
        model: `$\\dfrac{\\sin\\theta_{1}}{\\sin\\theta_{2}} = \\dfrac{\\lambda_{1}}{\\lambda_{2}}$, so $\\sin\\theta_{2} = \\sin ${incidenceDegrees}^{\\circ} \\times \\dfrac{${texNumber(shallowWavelengthCm, 3)}}{${texNumber(deepWavelengthCm, 3)}}$ and $\\theta_{2} = ${texNumber(refractionDegrees, 3)}^{\\circ}$.`,
        lines: 4,
      },
      {
        question: 'Explain fully why the wavelength and the direction of the waves change at the boundary, but the frequency does not.',
        model: 'The frequency is set by the source, and the same number of waves arrive at the boundary each second as leave it, so the **frequency is unchanged**. In shallow water the waves travel **slower**. With $v = f\\lambda$ and $f$ fixed, the **wavelength becomes shorter**. Each wavefront meets the boundary at an angle, so the end that enters the shallow water first slows down while the other end is still travelling fast. The wavefront swings round and the waves bend **towards the normal**.',
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Deep water speed $= ${texNumber(deepSpeedCm, 3)}\\,\\text{cm s}^{-1}$.` },
      { level: 'A', text: `Shallow water speed $= ${texNumber(shallowSpeedCm, 3)}\\,\\text{cm s}^{-1}$, using the same frequency.` },
      { level: 'M', text: `Angle of refraction $= ${texNumber(refractionDegrees, 3)}^{\\circ}$.` },
      { level: 'M', text: 'The frequency is set by the source so it does not change; the speed is lower, so the wavelength is shorter.' },
      { level: 'E', text: 'One end of each wavefront slows first, so the wavefront turns and the waves bend towards the normal.' },
    ],
  };
};

export const waveTemplates = [twoDippers, waterDepth] as const;
