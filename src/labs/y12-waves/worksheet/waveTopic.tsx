import { Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { oneQuestionEach, pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { SPEED_OF_SOUND, wavelengthOf } from '../sims/loudspeakersMaths';
import { harmonic, WAVE_SPEED } from '../sims/standing';
import { waveTemplates } from './waveTemplates';

const STRING_LENGTHS_M = [0.6, 0.9, 1.2, 1.5] as const;
const LOOP_COUNTS = [2, 3, 4] as const;

const STRING_LEFT_X = 60;
const STRING_RIGHT_X = 580;
const STRING_Y = 110;
const LOOP_HEIGHT = 50;
const CURVE_STEPS = 120;

/** One outline of the string at its largest displacement: up for sign 1, down for sign -1. */
const outline = (loops: number, sign: 1 | -1) =>
  Array.from({ length: CURVE_STEPS + 1 }, (_, step) => {
    const share = step / CURVE_STEPS;

    return `${STRING_LEFT_X + share * (STRING_RIGHT_X - STRING_LEFT_X)},${STRING_Y - sign * LOOP_HEIGHT * Math.sin(loops * Math.PI * share)}`;
  }).join(' ');

const StandingWaveFigure = ({ lengthM, loops }: { readonly lengthM: number; readonly loops: number }) => {
  const loopWidth = (STRING_RIGHT_X - STRING_LEFT_X) / loops;

  return (
    <Diagram width={640} height={210} label={`A string fixed at both ends with a standing wave on it, drawn at its largest displacement in both directions so that it forms ${loops} loops. One node and one antinode are labelled, and the length L of the string is marked.`}>
      <polyline points={outline(loops, 1)} fill="none" stroke="currentColor" strokeWidth={1.6} />
      <polyline points={outline(loops, -1)} fill="none" stroke="currentColor" strokeWidth={1.6} />
      <circle cx={STRING_LEFT_X} cy={STRING_Y} r={4} fill="currentColor" />
      <circle cx={STRING_RIGHT_X} cy={STRING_Y} r={4} fill="currentColor" />
      <Label x={STRING_LEFT_X + loopWidth / 2} y={STRING_Y - LOOP_HEIGHT - 10}>
        antinode
      </Label>
      <Label x={STRING_LEFT_X + loopWidth} y={STRING_Y + 42}>
        node
      </Label>
      <Measure from={[STRING_LEFT_X, 180]} to={[STRING_RIGHT_X, 180]} label={`L = ${lengthM} m`} side="below" />
    </Diagram>
  );
};

const standingWave: WorksheetTemplate = (random) => {
  const lengthM = pick(STRING_LENGTHS_M, random);
  const loops = pick(LOOP_COUNTS, random);
  const { frequency, wavelength } = harmonic(loops, lengthM);
  const nodes = loops + 1;

  return {
    subject: 'Standing waves on a string',
    context: `A string of length $${lengthM}\\,\\text{m}$ is fixed at both ends. Waves travel along the string at $${WAVE_SPEED}\\,\\text{m s}^{-1}$. A standing wave with $${loops}$ loops forms on the string, as shown.`,
    figure: <StandingWaveFigure lengthM={lengthM} loops={loops} />,
    parts: [
      {
        question: 'Calculate the wavelength of the waves on the string.',
        model: `Each loop is half a wavelength, so $L = ${loops} \\times \\dfrac{\\lambda}{2}$ and $\\lambda = \\dfrac{2 \\times ${lengthM}}{${loops}} = ${texNumber(wavelength, 3)}\\,\\text{m}$.`,
        lines: 3,
      },
      {
        question: 'Calculate the frequency of the waves, and state how many nodes there are on the string, including the two ends.',
        model: `$f = \\dfrac{v}{\\lambda} = \\dfrac{${WAVE_SPEED}}{${texNumber(wavelength, 3)}} = ${texNumber(frequency, 3)}\\,\\text{Hz}$. ${loops} loops have ${nodes} nodes, including the two fixed ends.`,
        lines: 4,
      },
      {
        question: 'Explain fully how the standing wave forms on the string, and why the nodes and antinodes stay in the same places.',
        model: 'A wave travelling along the string **reflects** at the fixed end and comes back. The two waves have the same frequency and wavelength and travel in opposite directions, so they **superpose**. At a **node** they always arrive half a cycle out of phase, a crest meeting a trough, so they cancel by **destructive interference** and the string never moves. At an **antinode** they arrive in phase, so the displacements add by **constructive interference** and the amplitude is largest. The nodes and antinodes stay at fixed places, so the wave seems to stand still and carries no energy along the string.',
        lines: 9,
      },
    ],
    points: [
      { level: 'A', text: `Wavelength $= ${texNumber(wavelength, 3)}\\,\\text{m}$.` },
      { level: 'A', text: `Frequency $= ${texNumber(frequency, 3)}\\,\\text{Hz}$.` },
      { level: 'M', text: `${nodes} nodes: one more than the ${loops} loops.` },
      { level: 'M', text: 'At a node the waves arrive out of phase and cancel; at an antinode they arrive in phase and add.' },
      { level: 'E', text: 'Full explanation: reflection gives two waves travelling in opposite directions that superpose, with fixed nodes and antinodes and no energy carried along the string.' },
    ],
  };
};

const SOUND_FREQUENCIES_HZ = [170, 340, 425, 680] as const;
const LISTENER_DISTANCES_M = [85, 170, 255, 510] as const;

const SOUND_LEFT_X = 40;
const SOUND_SPAN_PX = 560;
const LINE_SPACING_PX = 8;
const SOUND_WAVELENGTH_PX = 160;
const SOUND_SHIFT_PX = 18;
const AIR_TOP_Y = 60;
const AIR_BOTTOM_Y = 120;
/** Air moves towards the compressions, which sit half a wavelength from the left edge. */
const FIRST_COMPRESSION_X = SOUND_LEFT_X + SOUND_WAVELENGTH_PX / 2;
const FIRST_RAREFACTION_X = SOUND_LEFT_X + 2 * SOUND_WAVELENGTH_PX;

const airLineXs = Array.from({ length: SOUND_SPAN_PX / LINE_SPACING_PX + 1 }, (_, index) => {
  const rest = index * LINE_SPACING_PX;

  return SOUND_LEFT_X + rest + SOUND_SHIFT_PX * Math.sin((2 * Math.PI * rest) / SOUND_WAVELENGTH_PX);
});

const SoundWaveFigure = () => (
  <Diagram width={640} height={180} label="A row of vertical lines standing for layers of air carrying a sound wave. The lines bunch together at compressions and spread out at rarefactions, and one compression and one rarefaction are labelled. The distance between two compressions is marked as the wavelength.">
    {airLineXs.map((x) => (
      <line key={x} x1={x} y1={AIR_TOP_Y} x2={x} y2={AIR_BOTTOM_Y} stroke="currentColor" strokeWidth={1.2} />
    ))}
    <Label x={FIRST_COMPRESSION_X} y={48}>
      compression
    </Label>
    <Label x={FIRST_RAREFACTION_X} y={48}>
      rarefaction
    </Label>
    <Measure from={[FIRST_COMPRESSION_X, 150]} to={[FIRST_COMPRESSION_X + SOUND_WAVELENGTH_PX, 150]} label="λ" side="below" />
  </Diagram>
);

const soundWave: WorksheetTemplate = (random) => {
  const frequencyHz = pick(SOUND_FREQUENCIES_HZ, random);
  const distanceM = pick(LISTENER_DISTANCES_M, random);
  const wavelengthM = wavelengthOf(frequencyHz);
  const timeS = distanceM / SPEED_OF_SOUND;

  return {
    subject: 'Sound as a longitudinal wave',
    context: `A loudspeaker makes a sound of frequency $${frequencyHz}\\,\\text{Hz}$. The speed of sound in air is $${SPEED_OF_SOUND}\\,\\text{m s}^{-1}$. Part of the sound wave in the air is shown at one moment.`,
    figure: <SoundWaveFigure />,
    parts: [
      {
        question: 'Calculate the wavelength of the sound.',
        model: `$\\lambda = \\dfrac{v}{f} = \\dfrac{${SPEED_OF_SOUND}}{${frequencyHz}} = ${texNumber(wavelengthM, 3)}\\,\\text{m}$`,
        lines: 3,
      },
      {
        question: `A listener stands $${distanceM}\\,\\text{m}$ from the loudspeaker. Calculate the time the sound takes to reach the listener.`,
        model: `$t = \\dfrac{d}{v} = \\dfrac{${distanceM}}{${SPEED_OF_SOUND}} = ${texNumber(timeS, 3)}\\,\\text{s}$`,
        lines: 3,
      },
      {
        question: 'Explain fully how the sound wave travels through the air from the loudspeaker to the listener, and why it is a longitudinal wave.',
        model: 'The loudspeaker cone vibrates backwards and forwards. Moving forward it pushes air particles together to make a **compression**, and moving back it leaves a **rarefaction**. Each air particle **vibrates back and forth parallel to the direction the wave travels**, which is what makes it a **longitudinal** wave. Each particle passes the disturbance on to its neighbour, so the compressions and rarefactions move away from the loudspeaker and **energy is transferred**. The air particles only vibrate about fixed positions, so the air itself is not carried to the listener.',
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Wavelength $= ${texNumber(wavelengthM, 3)}\\,\\text{m}$.` },
      { level: 'A', text: `Time $= ${texNumber(timeS, 3)}\\,\\text{s}$.` },
      { level: 'M', text: 'Cone pushes air together (compression) then leaves a rarefaction.' },
      { level: 'M', text: 'Particles vibrate parallel to the direction of travel of the wave.' },
      { level: 'E', text: 'Full explanation: compressions and rarefactions pass on from particle to particle, so energy is transferred but the air is not carried along.' },
    ],
  };
};

export const waveTopicTemplates = [...waveTemplates, standingWave, soundWave] as const;

export const waveTopicQuestions = oneQuestionEach(waveTopicTemplates);
