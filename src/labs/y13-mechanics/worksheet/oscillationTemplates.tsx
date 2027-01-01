import { Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { derive, periodOf } from '../sims/shm';

const BLOCK_MASSES_KG = [0.2, 0.4, 0.5, 0.8] as const;
const SPRING_CONSTANTS_N_PER_M = [20, 40, 60, 80] as const;
const AMPLITUDES_M = [0.05, 0.08, 0.1, 0.12] as const;

const WALL_X = 40;
const REST_X = 340;
const TRACK_Y = 150;
const BLOCK_SIZE_PX = 50;
const AMPLITUDE_SCALE_PX_PER_M = 1000;
const COILS = 10;
const COIL_HEIGHT_PX = 14;

/** A zigzag spring from the wall to the block. */
const springPath = (endX: number) =>
  Array.from({ length: COILS * 2 + 1 }, (_, step) => {
    const x = WALL_X + ((endX - WALL_X) * step) / (COILS * 2);
    const y = step === 0 || step === COILS * 2 ? TRACK_Y : TRACK_Y + (step % 2 === 0 ? -COIL_HEIGHT_PX : COIL_HEIGHT_PX);

    return `${x},${y}`;
  }).join(' ');

const SpringFigure = ({ amplitudeM }: { readonly amplitudeM: number }) => {
  const blockX = REST_X + amplitudeM * AMPLITUDE_SCALE_PX_PER_M;
  const blockLeft = blockX - BLOCK_SIZE_PX / 2;

  return (
    <Diagram width={640} height={260} label="A block on a smooth horizontal surface, joined to a wall by a spring. The block has been pulled a distance A to the right of its rest position, marked by a dashed line, and is about to be released.">
      <line x1={WALL_X} y1={TRACK_Y - 60} x2={WALL_X} y2={TRACK_Y + 60} stroke="currentColor" strokeWidth={3} />
      <line x1={WALL_X} y1={TRACK_Y + BLOCK_SIZE_PX / 2} x2={600} y2={TRACK_Y + BLOCK_SIZE_PX / 2} stroke="currentColor" strokeWidth={1} />
      <polyline points={springPath(blockLeft)} fill="none" stroke="currentColor" strokeWidth={1.6} />
      <rect x={blockLeft} y={TRACK_Y - BLOCK_SIZE_PX / 2} width={BLOCK_SIZE_PX} height={BLOCK_SIZE_PX} fill="none" stroke="currentColor" strokeWidth={1.8} />
      <Label x={blockX} y={TRACK_Y + 5}>
        m
      </Label>
      <line x1={REST_X} y1={TRACK_Y - 55} x2={REST_X} y2={TRACK_Y + 55} stroke="currentColor" strokeWidth={1} strokeDasharray="5 4" />
      <Label x={REST_X} y={TRACK_Y - 62}>
        rest position
      </Label>
      <Measure from={[REST_X, TRACK_Y + 75]} to={[blockX, TRACK_Y + 75]} label="A" side="below" />
    </Diagram>
  );
};

const springOscillator: WorksheetTemplate = (random) => {
  const mass = pick(BLOCK_MASSES_KG, random);
  const stiffness = pick(SPRING_CONSTANTS_N_PER_M, random);
  const amplitude = pick(AMPLITUDES_M, random);
  const motion = derive({ mode: 'spring', m: mass, k: stiffness, l: 1, A: amplitude, b: 0 });
  const period = periodOf(motion);
  const frequency = 1 / period;
  const maxSpeed = amplitude * motion.w;
  const maxAcceleration = amplitude * motion.w ** 2;

  return {
    subject: 'Simple harmonic motion',
    context: `A block of mass $${texNumber(mass)}\\,\\text{kg}$ sits on a smooth horizontal surface and is joined to a wall by a spring of spring constant $${stiffness}\\,\\text{N m}^{-1}$. The block is pulled $${texNumber(amplitude * 100)}\\,\\text{cm}$ from its rest position and released, so it oscillates with simple harmonic motion.`,
    figure: <SpringFigure amplitudeM={amplitude} />,
    parts: [
      {
        question: 'Calculate the period and the frequency of the oscillation.',
        model: `$T = 2\\pi\\sqrt{\\dfrac{m}{k}} = 2\\pi\\sqrt{\\dfrac{${texNumber(mass)}}{${stiffness}}} = ${texNumber(period, 3)}\\,\\text{s}$, so $f = \\dfrac{1}{T} = ${texNumber(frequency, 3)}\\,\\text{Hz}$`,
        lines: 4,
      },
      {
        question: 'Calculate the greatest speed and the greatest acceleration of the block.',
        model: `$\\omega = \\dfrac{2\\pi}{T} = ${texNumber(motion.w, 3)}\\,\\text{rad s}^{-1}$. $v_{\\text{max}} = A\\omega = ${texNumber(amplitude)} \\times ${texNumber(motion.w, 3)} = ${texNumber(maxSpeed, 3)}\\,\\text{m s}^{-1}$ and $a_{\\text{max}} = A\\omega^{2} = ${texNumber(amplitude)} \\times ${texNumber(motion.w, 3)}^{2} = ${texNumber(maxAcceleration, 3)}\\,\\text{m s}^{-2}$`,
        lines: 5,
      },
      {
        question: 'Describe where in the motion the block has its greatest speed and where it has its greatest acceleration, using energy. The block is now pulled twice as far before release. Explain what happens to the period.',
        model: `The speed is greatest at the **rest position**, where all of the energy is kinetic and the spring is unstretched. The acceleration is greatest at the **ends**, where the displacement is largest, because $a = -\\omega^{2}x$ and the restoring force $F = -kx$ is greatest there. At the ends the block is momentarily at rest and all of the energy is stored in the spring. If the block is pulled twice as far, the **period stays the same**: $T = 2\\pi\\sqrt{m/k}$ does not depend on the amplitude. The restoring force is twice as big, but the block also has twice as far to go, so each oscillation takes the same time.`,
        lines: 9,
      },
    ],
    points: [
      { level: 'A', text: `Period $T = ${texNumber(period, 3)}\\,\\text{s}$ and frequency $f = ${texNumber(frequency, 3)}\\,\\text{Hz}$.` },
      { level: 'A', text: `Greatest speed $v_{\\text{max}} = A\\omega = ${texNumber(maxSpeed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'M', text: `Greatest acceleration $a_{\\text{max}} = A\\omega^{2} = ${texNumber(maxAcceleration, 3)}\\,\\text{m s}^{-2}$.` },
      { level: 'M', text: 'Speed is greatest at the rest position (all kinetic energy); acceleration is greatest at the ends (largest restoring force).' },
      { level: 'E', text: 'Complete answer: $T = 2\\pi\\sqrt{m/k}$ has no amplitude in it, so doubling the amplitude does not change the period.' },
    ],
  };
};

export const oscillationTemplates = [springOscillator] as const;
