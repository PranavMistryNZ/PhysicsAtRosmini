import type { MarkPoint } from '../../../components/content/examPractice';
import { Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { envelopeAt, frequencyOf, ordinalShort, wavelengthOf, WAVE_SPEED, type Resonator } from '../sims/harmonicsMaths';

const PIPE_LENGTHS_M = [0.4, 0.5, 0.6, 0.75, 0.85] as const;
const CLOSED_HARMONICS = [3, 5] as const;
const OPEN_HARMONICS = [2, 3, 4] as const;
const STRING_LENGTHS_M = [0.6, 0.75, 0.8, 0.9, 1.2] as const;
const STRING_HARMONICS = [2, 3, 4] as const;
const VIBRATOR_FREQUENCIES_HZ = [40, 50, 60, 75, 80] as const;

const LEFT = 90;
const RIGHT = 530;
const MIDDLE_Y = 95;
const AMPLITUDE = 38;
const TUBE_HALF_HEIGHT = 50;
const ENVELOPE_STEPS = 120;

/** The two mirrored halves of the displacement envelope along the resonator. */
const envelopePaths = (kind: Resonator, harmonic: number) =>
  [1, -1].map((sign) =>
    Array.from({ length: ENVELOPE_STEPS + 1 }, (_, step) => {
      const u = step / ENVELOPE_STEPS;
      const x = LEFT + u * (RIGHT - LEFT);
      const y = MIDDLE_Y - sign * AMPLITUDE * envelopeAt(kind, harmonic, u);

      return `${step === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(''),
  );

const STANDING_DESCRIPTION: Readonly<Record<Resonator, string>> = {
  closed: 'A pipe closed at its left end and open at its right end, length L, with the standing wave displacement pattern drawn inside it.',
  open: 'A pipe open at both ends, length L, with the standing wave displacement pattern drawn inside it.',
  string: 'A string of length L fixed between a vibrator on the left and a support on the right, with its standing wave pattern drawn.',
};

const StandingFigure = ({ kind, harmonic }: { readonly kind: Resonator; readonly harmonic: number }) => {
  const isPipe = kind !== 'string';

  return (
    <Diagram width={620} height={200} label={STANDING_DESCRIPTION[kind]}>
      {isPipe ? (
        <>
          <line x1={LEFT} y1={MIDDLE_Y - TUBE_HALF_HEIGHT} x2={RIGHT} y2={MIDDLE_Y - TUBE_HALF_HEIGHT} stroke="currentColor" strokeWidth={3} />
          <line x1={LEFT} y1={MIDDLE_Y + TUBE_HALF_HEIGHT} x2={RIGHT} y2={MIDDLE_Y + TUBE_HALF_HEIGHT} stroke="currentColor" strokeWidth={3} />
          {kind === 'closed' && <line x1={LEFT} y1={MIDDLE_Y - TUBE_HALF_HEIGHT} x2={LEFT} y2={MIDDLE_Y + TUBE_HALF_HEIGHT} stroke="currentColor" strokeWidth={6} />}
        </>
      ) : (
        <>
          <rect x={LEFT - 60} y={MIDDLE_Y - 20} width={60} height={40} fill="none" stroke="currentColor" strokeWidth={1.6} />
          <Label x={LEFT - 30} y={MIDDLE_Y + 38}>
            vibrator
          </Label>
          <line x1={RIGHT} y1={MIDDLE_Y - 45} x2={RIGHT} y2={MIDDLE_Y + 45} stroke="currentColor" strokeWidth={6} />
        </>
      )}
      {envelopePaths(kind, harmonic).map((path) => (
        <path key={path} d={path} fill="none" stroke="currentColor" strokeWidth={1.8} />
      ))}
      <Measure from={[LEFT, 178]} to={[RIGHT, 178]} label="L" side="above" />
    </Diagram>
  );
};

/** The last part of the pipe question, which differs for open and closed pipes. */
type Reasoning = { readonly question: string; readonly model: string; readonly points: readonly MarkPoint[] };

const PIPE_NAME: Readonly<Record<'open' | 'closed', string>> = { closed: 'closed at one end', open: 'open at both ends' };

const pipe: WorksheetTemplate = (random) => {
  const kind = pick(['closed', 'open'] as const, random);
  const harmonic = kind === 'closed' ? pick(CLOSED_HARMONICS, random) : pick(OPEN_HARMONICS, random);
  const lengthM = pick(PIPE_LENGTHS_M, random);
  const wavelength = wavelengthOf(kind, lengthM, harmonic);
  const frequency = frequencyOf(kind, lengthM, WAVE_SPEED, harmonic);
  const name = `${ordinalShort(harmonic)} harmonic`;
  const wavelengthsInPipe = kind === 'closed' ? `${harmonic}\\times\\tfrac{1}{4}` : `${harmonic}\\times\\tfrac{1}{2}`;
  const closedFundamental = frequencyOf('closed', lengthM, WAVE_SPEED, 1);
  const openFundamental = frequencyOf('open', lengthM, WAVE_SPEED, 1);

  const reasoning: Reasoning =
    kind === 'closed'
      ? {
          question: 'Explain why this pipe cannot produce a 2nd harmonic.',
          model: 'The closed end must be a displacement **node** (the air cannot move into the wall) and the open end must be a displacement **antinode**. Node to antinode is a quarter wavelength, so the pipe length must hold an **odd** number of quarter wavelengths: $L = \\tfrac{1}{4}\\lambda, \\tfrac{3}{4}\\lambda, \\tfrac{5}{4}\\lambda, \\ldots$ The frequencies are then $f_1, 3f_1, 5f_1, \\ldots$ A 2nd harmonic would need a whole number of half wavelengths, with a node or an antinode at both ends, which this pipe cannot have.',
          points: [
            { level: 'M', text: 'Closed end is a displacement node; open end is a displacement antinode.' },
            { level: 'E', text: 'So the length holds an odd number of quarter wavelengths, giving only odd harmonics; a 2nd harmonic would need the same kind of end at both ends.' },
          ],
        }
      : {
          question: 'One end of the pipe is now closed. Calculate the new fundamental frequency, and explain why it is lower than the fundamental of the open pipe.',
          model: `Open pipe: $f_1 = \\dfrac{v}{2L} = ${texNumber(openFundamental, 3)}\\,\\text{Hz}$. Closed pipe: $f_1 = \\dfrac{v}{4L} = ${texNumber(closedFundamental, 3)}\\,\\text{Hz}$. An open end is an antinode but a closed end is a node. The open pipe's fundamental fits half a wavelength in the pipe (antinode to antinode); the closed pipe's fits only a quarter (node to antinode). The wavelength is twice as long and the speed of sound is the same, so the frequency halves.`,
          points: [
            { level: 'M', text: `Closed fundamental $f_1 = ${texNumber(closedFundamental, 3)}\\,\\text{Hz}$.` },
            { level: 'E', text: 'Closed end is a node, so only a quarter wavelength fits (not a half): $\\lambda$ doubles at the same $v$, so $f$ halves.' },
          ],
        };

  return {
    subject: 'Standing waves in a pipe',
    context: `A pipe ${PIPE_NAME[kind]} has length $L = ${lengthM}\\,\\text{m}$. The diagram shows the displacement pattern of one of its standing waves. The speed of sound in the air is $${WAVE_SPEED}\\,\\text{m s}^{-1}$.`,
    figure: <StandingFigure kind={kind} harmonic={harmonic} />,
    parts: [
      {
        question: 'Name the harmonic shown, and calculate its wavelength.',
        model: `The pipe holds $${wavelengthsInPipe}$ wavelengths, so it is the **${name}**. $\\lambda = ${texNumber(wavelength, 3)}\\,\\text{m}$.`,
        lines: 4,
      },
      {
        question: 'Calculate the frequency of this harmonic.',
        model: `$f = \\dfrac{v}{\\lambda} = \\dfrac{${WAVE_SPEED}}{${texNumber(wavelength, 3)}} = ${texNumber(frequency, 3)}\\,\\text{Hz}$`,
        lines: 3,
      },
      { question: reasoning.question, model: reasoning.model, lines: 6 },
    ],
    points: [
      { level: 'A', text: `Names the ${name} and gives $\\lambda = ${texNumber(wavelength, 3)}\\,\\text{m}$.` },
      { level: 'A', text: `Frequency $f = ${texNumber(frequency, 3)}\\,\\text{Hz}$.` },
      { level: 'M', text: 'Uses $v = f\\lambda$ with the wavelength read from the pattern, not the pipe length.' },
      ...reasoning.points,
    ],
  };
};

const vibratingString: WorksheetTemplate = (random) => {
  const harmonic = pick(STRING_HARMONICS, random);
  const lengthM = pick(STRING_LENGTHS_M, random);
  const frequency = pick(VIBRATOR_FREQUENCIES_HZ, random);
  const wavelength = wavelengthOf('string', lengthM, harmonic);
  const speed = frequency * wavelength;

  return {
    subject: 'Standing waves on a string',
    context: `A string of length $L = ${lengthM}\\,\\text{m}$ is fixed at both ends. A vibrator at one end shakes it at $${frequency}\\,\\text{Hz}$, and the standing wave in the diagram forms. The speed of a wave on the string is $v = \\sqrt{\\dfrac{T}{\\mu}}$, where $T$ is the tension and $\\mu$ the mass per metre.`,
    figure: <StandingFigure kind="string" harmonic={harmonic} />,
    parts: [
      {
        question: 'Calculate the wavelength of the standing wave.',
        model: `There are ${harmonic} loops, each half a wavelength: $\\lambda = \\dfrac{2L}{${harmonic}} = ${texNumber(wavelength, 3)}\\,\\text{m}$.`,
        lines: 3,
      },
      {
        question: 'Calculate the speed of the waves on the string.',
        model: `$v = f\\lambda = ${frequency} \\times ${texNumber(wavelength, 3)} = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$`,
        lines: 3,
      },
      {
        question: 'The tension in the string is made four times larger. Explain fully what the vibrator frequency must be changed to for the same pattern to form.',
        model: `$v = \\sqrt{T/\\mu}$, so four times the tension gives $\\sqrt{4} = 2$ times the speed: $${texNumber(2 * speed, 3)}\\,\\text{m s}^{-1}$. The same pattern has the same wavelength, because the nodes stay at the fixed ends and the string length has not changed. So $f = \\dfrac{v}{\\lambda}$ must double, to $${texNumber(2 * frequency, 3)}\\,\\text{Hz}$.`,
        lines: 6,
      },
    ],
    points: [
      { level: 'A', text: `Wavelength $\\lambda = ${texNumber(wavelength, 3)}\\,\\text{m}$.` },
      { level: 'A', text: `Speed $v = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'M', text: 'Four times the tension doubles the wave speed.' },
      { level: 'M', text: 'The wavelength is unchanged: fixed ends are nodes and $L$ is the same.' },
      { level: 'E', text: `So the frequency must double, to $${texNumber(2 * frequency, 3)}\\,\\text{Hz}$, with both reasons linked.` },
    ],
  };
};

export const standingTemplates = [pipe, vibratingString] as const;
