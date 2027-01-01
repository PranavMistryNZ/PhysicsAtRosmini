import { Arrow, Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { oneQuestionEach, pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { wavelengthOf } from '../sims/dopplerMaths';
import { gratingAngle, gratingSpacing } from '../sims/gratingMaths';
import { SOUND_SPEED, averageLoudness } from '../sims/soundMaths';
import { interferenceTemplates } from './interferenceTemplates';

const DEGREES_PER_RADIAN = 180 / Math.PI;
const METRES_PER_NM = 1e-9;
const SPEAKER_FREQUENCIES_HZ = [170, 340, 425, 680] as const;
const NEAR_DISTANCES_M = [3, 4, 5, 6] as const;
const PATH_DIFFERENCES_IN_HALF_WAVELENGTHS = [2, 3, 4, 5] as const;
const LINES_PER_MM = [300, 400, 500, 600] as const;
const GRATING_WAVELENGTHS_NM = [450, 520, 560, 594, 633, 650] as const;
const SCREEN_DISTANCES_M = [1, 1.5, 2] as const;
const SECOND_ORDER = 2;

const SPEAKER_X = 70;
const SPEAKER_HEIGHT = 20;
const LISTENER: readonly [number, number] = [470, 85];
const NEAR_SPEAKER_Y = 60;
const FAR_SPEAKER_Y = 160;

const SpeakerFigure = () => (
  <Diagram width={580} height={220} label="Two loudspeakers S1 and S2 on the left send sound to a listener at point P on the right. The distance from S1 to P is r1 and the distance from S2 to P is r2, which is longer.">
    <rect x={SPEAKER_X - 20} y={NEAR_SPEAKER_Y - SPEAKER_HEIGHT / 2} width={20} height={SPEAKER_HEIGHT} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <rect x={SPEAKER_X - 20} y={FAR_SPEAKER_Y - SPEAKER_HEIGHT / 2} width={20} height={SPEAKER_HEIGHT} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={SPEAKER_X - 26} y={NEAR_SPEAKER_Y + 4} anchor="end">
      S1
    </Label>
    <Label x={SPEAKER_X - 26} y={FAR_SPEAKER_Y + 4} anchor="end">
      S2
    </Label>
    <line x1={SPEAKER_X} y1={NEAR_SPEAKER_Y} x2={LISTENER[0]} y2={LISTENER[1]} stroke="currentColor" strokeWidth={1.2} />
    <line x1={SPEAKER_X} y1={FAR_SPEAKER_Y} x2={LISTENER[0]} y2={LISTENER[1]} stroke="currentColor" strokeWidth={1.2} />
    <circle cx={LISTENER[0]} cy={LISTENER[1]} r={4} fill="currentColor" />
    <Label x={LISTENER[0] + 12} y={LISTENER[1] + 4} anchor="start">
      P (listener)
    </Label>
    <Label x={270} y={58}>
      r1
    </Label>
    <Label x={270} y={148}>
      r2
    </Label>
  </Diagram>
);

const loudnessWord = (isLoud: boolean) => (isLoud ? 'loud' : 'quiet');

const speakerInterference: WorksheetTemplate = (random) => {
  const frequency = pick(SPEAKER_FREQUENCIES_HZ, random);
  const nearM = pick(NEAR_DISTANCES_M, random);
  const halfWavelengths = pick(PATH_DIFFERENCES_IN_HALF_WAVELENGTHS, random);
  const wavelength = wavelengthOf(frequency, SOUND_SPEED);
  const pathDifference = (halfWavelengths * wavelength) / 2;
  const farM = nearM + pathDifference;
  const wavelengthsApart = halfWavelengths / 2;
  const isLoud = averageLoudness(pathDifference, wavelength, false) > 0.5;
  const isLoudReversed = averageLoudness(pathDifference, wavelength, true) > 0.5;
  const meeting = isLoud ? 'in phase' : 'in antiphase';
  const meetingDetail = isLoud ? 'crest meets crest' : 'crest meets trough';
  const kind = isLoud ? 'constructively' : 'destructively';
  const reversedMeeting = isLoudReversed ? 'in phase' : 'in antiphase';

  return {
    subject: 'Interference of sound',
    context: `Two loudspeakers are connected to the same signal generator and play a note of frequency $${frequency}\\,\\text{Hz}$ in phase with each other. A listener stands at point P, $${nearM}\\,\\text{m}$ from S1 and $${texNumber(farM, 3)}\\,\\text{m}$ from S2. The speed of sound is $${SOUND_SPEED}\\,\\text{m s}^{-1}$.`,
    figure: <SpeakerFigure />,
    parts: [
      {
        question: 'Calculate the wavelength of the sound.',
        model: `$\\lambda = \\dfrac{v}{f} = \\dfrac{${SOUND_SPEED}}{${frequency}} = ${texNumber(wavelength, 3)}\\,\\text{m}$`,
        lines: 3,
      },
      {
        question: 'Calculate the path difference at P, and use it to decide whether the listener hears a loud or a quiet sound.',
        model: `Path difference $= ${texNumber(farM, 3)} - ${nearM} = ${texNumber(pathDifference, 3)}\\,\\text{m}$, which is $${texNumber(wavelengthsApart, 3)}\\lambda$. The waves from the two speakers arrive ${meeting} (${meetingDetail}), so they interfere ${kind}: the sound at P is **${loudnessWord(isLoud)}**.`,
        lines: 5,
      },
      {
        question: 'The wires to S2 are now swapped, so S2 vibrates in antiphase with S1. Explain fully what the listener hears at P now.',
        model: `Swapping the wires makes S2 half a cycle behind S1 at the start, which adds the equivalent of half a wavelength to the path difference. The waves that arrived ${meeting} now arrive ${reversedMeeting}, so the interference changes from ${kind} to ${isLoudReversed ? 'constructive' : 'destructive'} and the sound at P becomes **${loudnessWord(isLoudReversed)}**.`,
        lines: 6,
      },
    ],
    points: [
      { level: 'A', text: `Wavelength $\\lambda = ${texNumber(wavelength, 3)}\\,\\text{m}$.` },
      { level: 'A', text: `Path difference $= ${texNumber(pathDifference, 3)}\\,\\text{m} = ${texNumber(wavelengthsApart, 3)}\\lambda$.` },
      { level: 'M', text: `The waves arrive ${meeting}.` },
      { level: 'M', text: `They interfere ${kind}, so the sound at P is ${loudnessWord(isLoud)}.` },
      { level: 'E', text: `S2 in antiphase shifts the pattern by half a wavelength, so the waves now arrive ${reversedMeeting} and the sound at P is ${loudnessWord(isLoudReversed)}.` },
    ],
  };
};

const GRATING_X = 110;
const SCREEN_X = 520;
const AXIS_Y = 110;
const DRAWN_OFFSET = 70;
const GUIDE_END_X = 640;

const SecondOrderFigure = () => (
  <Diagram width={680} height={240} label="Light passes through a diffraction grating and lands on a screen a distance L away. The central maximum is on the straight-through line. A second-order maximum is a distance y from it, with another one the same distance below.">
    <Arrow from={[20, AXIS_Y]} to={[GRATING_X - 4, AXIS_Y]} />
    <Label x={62} y={AXIS_Y - 10}>
      light
    </Label>
    <line x1={GRATING_X} y1={30} x2={GRATING_X} y2={190} stroke="currentColor" strokeWidth={2} strokeDasharray="2 3" />
    <Label x={GRATING_X} y={206}>
      grating
    </Label>
    <line x1={SCREEN_X} y1={20} x2={SCREEN_X} y2={200} stroke="currentColor" strokeWidth={2} />
    <Arrow from={[GRATING_X, AXIS_Y]} to={[SCREEN_X, AXIS_Y]} />
    <Arrow from={[GRATING_X, AXIS_Y]} to={[SCREEN_X, AXIS_Y - DRAWN_OFFSET]} />
    <Arrow from={[GRATING_X, AXIS_Y]} to={[SCREEN_X, AXIS_Y + DRAWN_OFFSET]} />
    <line x1={SCREEN_X} y1={AXIS_Y} x2={GUIDE_END_X} y2={AXIS_Y} stroke="currentColor" strokeWidth={0.8} strokeDasharray="4 4" />
    <line x1={SCREEN_X} y1={AXIS_Y - DRAWN_OFFSET} x2={GUIDE_END_X} y2={AXIS_Y - DRAWN_OFFSET} stroke="currentColor" strokeWidth={0.8} strokeDasharray="4 4" />
    <Label x={SCREEN_X + 10} y={AXIS_Y - 8} anchor="start">
      central maximum
    </Label>
    <Label x={SCREEN_X + 10} y={AXIS_Y - DRAWN_OFFSET - 8} anchor="start">
      second order
    </Label>
    <Label x={SCREEN_X + 10} y={AXIS_Y + DRAWN_OFFSET + 4} anchor="start">
      second order
    </Label>
    <Measure from={[GUIDE_END_X + 10, AXIS_Y]} to={[GUIDE_END_X + 10, AXIS_Y - DRAWN_OFFSET]} label="y" side="right" />
    <Measure from={[GRATING_X, 226]} to={[SCREEN_X, 226]} label="L" side="above" />
  </Diagram>
);

const gratingWavelength: WorksheetTemplate = (random) => {
  const linesPerMm = pick(LINES_PER_MM, random);
  const nm = pick(GRATING_WAVELENGTHS_NM, random);
  const screenM = pick(SCREEN_DISTANCES_M, random);
  const spacing = gratingSpacing(linesPerMm);
  const exactAngle = gratingAngle(spacing, nm, SECOND_ORDER) ?? 0;
  const offsetM = Math.round(screenM * Math.tan(exactAngle) * 1000) / 1000;
  const angle = Math.atan(offsetM / screenM);
  const degrees = angle * DEGREES_PER_RADIAN;
  const measuredNm = (spacing * Math.sin(angle)) / SECOND_ORDER / METRES_PER_NM;

  return {
    subject: 'Diffraction grating',
    context: `A laser shines straight at a diffraction grating with $${linesPerMm}$ lines per millimetre. The pattern falls on a screen $L = ${screenM}\\,\\text{m}$ from the grating. The second-order maximum is $y = ${texNumber(offsetM, 3)}\\,\\text{m}$ from the central maximum.`,
    figure: <SecondOrderFigure />,
    parts: [
      {
        question: 'Calculate the angle $\\theta$ between the central maximum and the second-order maximum.',
        model: `$\\tan\\theta = \\dfrac{y}{L} = \\dfrac{${texNumber(offsetM, 3)}}{${screenM}}$, so $\\theta = ${texNumber(degrees, 3)}^{\\circ}$.`,
        lines: 3,
      },
      {
        question: 'Calculate the wavelength of the laser light, in nanometres.',
        model: `$d = \\dfrac{1 \\times 10^{-3}}{${linesPerMm}} = ${texNumber(spacing, 3)}\\,\\text{m}$. $d\\sin\\theta = n\\lambda$ with $n = ${SECOND_ORDER}$, so $\\lambda = \\dfrac{${texNumber(spacing, 3)} \\times \\sin ${texNumber(degrees, 3)}^{\\circ}}{${SECOND_ORDER}} = ${texNumber(measuredNm, 3)}\\,\\text{nm}$.`,
        lines: 5,
      },
      {
        question: 'The laser is replaced by a white light source. Explain fully what is seen at the central maximum and at the second-order position.',
        model: 'At the central maximum the path difference is zero for every wavelength, so all the colours arrive in phase and add: the centre is **white**. In $d\\sin\\theta = n\\lambda$ the angle of each maximum depends on the wavelength, so each colour has its maximum at its own angle. Violet, with the shortest wavelength, has the smallest angle, and red, with the longest, has the largest. Each second-order maximum is therefore spread into a spectrum, violet on the inside and red on the outside.',
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Angle $\\theta = ${texNumber(degrees, 3)}^{\\circ}$.` },
      { level: 'A', text: `Wavelength $\\lambda = ${texNumber(measuredNm, 3)}\\,\\text{nm}$.` },
      { level: 'M', text: `Uses $d\\sin\\theta = n\\lambda$ with $n = ${SECOND_ORDER}$, not $n = 1$.` },
      { level: 'M', text: 'The central maximum is white: zero path difference means every colour arrives in phase.' },
      { level: 'E', text: 'The angle of a maximum depends on $\\lambda$, so violet (shortest) is nearest the centre and red (longest) is furthest, making a spectrum in each order.' },
    ],
  };
};

export const emTopicTemplates = [...interferenceTemplates, speakerInterference, gratingWavelength] as const;

export const emTopicQuestions = oneQuestionEach(emTopicTemplates);
