import { Arrow, curve, Dimension, Sketch, Sym, Tag } from '../papers/diagrams/drawing';
import { Axes, createGraph, numberTicks, plotPath } from './graph';

/** Frequency of harmonic n as a multiple of the fundamental. */
export const harmonicRatio = (harmonic: number) => harmonic;

/** Frequency as a multiple of the frequency at tension T0, for tension `tensionRatio` times T0. */
export const tensionFrequencyRatio = (tensionRatio: number) => Math.sqrt(tensionRatio);

const BEAT_FIRST_HZ = 10;
const BEAT_SECOND_HZ = 11;

/** Sum of two unit waves at 10 Hz and 11 Hz at time `seconds`. */
export const beatSum = (seconds: number) => Math.sin(2 * Math.PI * BEAT_FIRST_HZ * seconds) + Math.sin(2 * Math.PI * BEAT_SECOND_HZ * seconds);

/** Envelope of the beating sum: it falls to zero once per beat period. */
export const beatEnvelope = (seconds: number) => 2 * Math.cos(Math.PI * (BEAT_SECOND_HZ - BEAT_FIRST_HZ) * seconds);

const STRING_LEFT = 48;
const STRING_RIGHT = 352;

/** The plucked string with its length, tension and mass per unit length. */
export const StringSituation = () => (
  <Sketch caption="A guitar string of length $L$ fixed at one end and pulled with tension $T$. The dashed shape is the fundamental standing wave." viewBox="0 0 400 170">
    <rect x={38} y={55} width={10} height={50} className="f1" opacity={0.5} />
    <line x1={STRING_LEFT} y1={80} x2={STRING_RIGHT} y2={80} className="c1 thin" />
    <path d={curve(STRING_LEFT, STRING_RIGHT, (x) => 80 - 24 * Math.sin((Math.PI * (x - STRING_LEFT)) / (STRING_RIGHT - STRING_LEFT)))} className="c4 thin dash" />
    <Arrow from={[STRING_RIGHT, 80]} to={[392, 80]} tone={2} label="T" labelOffset={[-18, -10]} />
    <Dimension from={[STRING_LEFT, 135]} to={[STRING_RIGHT, 135]} label="L" />
    <Tag x={200} y={28}>
      mass per unit length μ
    </Tag>
  </Sketch>
);

const HARMONIC_LEFT = 40;
const HARMONIC_RIGHT = 300;
const HARMONIC_AMPLITUDE = 22;
const HARMONIC_ROWS = [
  { harmonic: 1, y: 50, wavelength: '2L' },
  { harmonic: 2, y: 130, wavelength: 'L' },
  { harmonic: 3, y: 210, wavelength: '2L/3' },
] as const;

/** The first three standing waves, with nodes (N) and antinodes (A). */
export const StringHarmonics = () => (
  <Sketch caption="Standing waves on the string: a node ($N$) at each end, so $L$ holds a whole number of half-wavelengths. Nodes are marked $N$ and antinodes $A$." viewBox="0 0 400 260">
    {HARMONIC_ROWS.map(({ harmonic, y, wavelength }) => {
      const shape = (x: number) => HARMONIC_AMPLITUDE * Math.sin((harmonic * Math.PI * (x - HARMONIC_LEFT)) / (HARMONIC_RIGHT - HARMONIC_LEFT));
      const stepPx = (HARMONIC_RIGHT - HARMONIC_LEFT) / harmonic;

      return (
        <g key={harmonic}>
          <path d={curve(HARMONIC_LEFT, HARMONIC_RIGHT, (x) => y - shape(x))} className="c1 thin" />
          <path d={curve(HARMONIC_LEFT, HARMONIC_RIGHT, (x) => y + shape(x))} className="c1 thin" />
          {Array.from({ length: harmonic + 1 }, (_, node) => (
            <g key={node}>
              <circle cx={HARMONIC_LEFT + stepPx * node} cy={y} r={3} className="f2" />
              <Tag x={HARMONIC_LEFT + stepPx * node} y={y + 22} tone={2}>
                N
              </Tag>
            </g>
          ))}
          {Array.from({ length: harmonic }, (_, loop) => (
            <Tag key={loop} x={HARMONIC_LEFT + stepPx * (loop + 0.5)} y={y - HARMONIC_AMPLITUDE - 6} tone={4}>
              A
            </Tag>
          ))}
          <Tag x={314} y={y - 2} anchor="start">
            n = {harmonic}
          </Tag>
          <Tag x={314} y={y + 16} anchor="start">
            λ = {wavelength}
          </Tag>
        </g>
      );
    })}
  </Sketch>
);

const HARMONICS = [1, 2, 3, 4, 5] as const;
const FREQUENCY_GRAPH = createGraph(
  { min: 0, max: 5.5, label: 'harmonic number n', ticks: numberTicks(HARMONICS) },
  {
    min: 0,
    max: 5.5,
    label: (
      <>
        <Sym main="f" sub="n" />/<Sym main="f" sub="1" />
      </>
    ),
    ticks: HARMONICS.map((n) => ({ value: harmonicRatio(n), label: String(n) })),
  },
  { left: 60, right: 330, top: 30, bottom: 175 },
);

/** Frequency against harmonic number: a straight line through the origin. */
export const StringFrequencyGraph = () => (
  <Sketch caption="Frequency of each harmonic against $n$: a straight line through the origin with gradient $f_1 = v/2L$." viewBox="0 0 400 225">
    <Axes graph={FREQUENCY_GRAPH} />
    <path d={plotPath(FREQUENCY_GRAPH, harmonicRatio, 0, 5.3)} className="c1 thin" />
    {HARMONICS.map((n) => (
      <circle key={n} cx={FREQUENCY_GRAPH.x(n)} cy={FREQUENCY_GRAPH.y(harmonicRatio(n))} r={3.5} className="f1" />
    ))}
    <Tag x={FREQUENCY_GRAPH.x(3.6)} y={FREQUENCY_GRAPH.y(2.4)} anchor="start">
      gradient = <Sym main="f" sub="1" /> = v/2L
    </Tag>
  </Sketch>
);

const TENSION_GRAPH = createGraph(
  {
    min: 0,
    max: 4.4,
    label: (
      <>
        T / <Sym main="T" sub="0" />
      </>
    ),
    ticks: numberTicks([1, 2, 3, 4]),
  },
  {
    min: 0,
    max: 2.4,
    label: (
      <>
        f / <Sym main="f" sub="0" />
      </>
    ),
    ticks: numberTicks([1, 2]),
  },
  { left: 60, right: 330, top: 30, bottom: 175 },
);

/** Frequency against tension: a square-root curve. */
export const StringTensionGraph = () => (
  <Sketch caption="Frequency against tension with $L$ and $\mu$ fixed: $f$ is proportional to the square root of $T$, so four times the tension only doubles the frequency." viewBox="0 0 400 225">
    <Axes graph={TENSION_GRAPH} />
    <path d={plotPath(TENSION_GRAPH, tensionFrequencyRatio, 0, 4.3)} className="c1 thin" />
    {[1, 4].map((ratio) => (
      <g key={ratio}>
        <line x1={TENSION_GRAPH.x(ratio)} y1={TENSION_GRAPH.y(0)} x2={TENSION_GRAPH.x(ratio)} y2={TENSION_GRAPH.y(tensionFrequencyRatio(ratio))} className="guide" />
        <line x1={TENSION_GRAPH.x(0)} y1={TENSION_GRAPH.y(tensionFrequencyRatio(ratio))} x2={TENSION_GRAPH.x(ratio)} y2={TENSION_GRAPH.y(tensionFrequencyRatio(ratio))} className="guide" />
        <circle cx={TENSION_GRAPH.x(ratio)} cy={TENSION_GRAPH.y(tensionFrequencyRatio(ratio))} r={3.5} className="f1" />
      </g>
    ))}
    <Tag x={TENSION_GRAPH.x(1.2)} y={TENSION_GRAPH.y(1) + 22} anchor="start">
      4T gives 2f
    </Tag>
  </Sketch>
);

const BEAT_GRAPH = createGraph(
  { min: 0, max: 1, label: 't (s)', ticks: numberTicks([0.5, 1]) },
  { min: -2.4, max: 2.4, label: 'displacement', ticks: [] },
  { left: 40, right: 360, top: 30, bottom: 160 },
);
const BEAT_SAMPLES = 400;

/** Two strings 1 Hz apart: the sum swells and fades once per beat period. */
export const StringBeats = () => (
  <Sketch caption="Beats from two strings 1.0 Hz apart (10 Hz and 11 Hz shown for clarity). The dashed envelope is the loudness: one beat per second, the difference of the two frequencies." viewBox="0 0 400 220">
    <Axes graph={BEAT_GRAPH} crossAt={[0, 0]} />
    <path d={plotPath(BEAT_GRAPH, beatSum, 0, 1, BEAT_SAMPLES)} className="c1 thin" />
    <path d={plotPath(BEAT_GRAPH, beatEnvelope)} className="c2 thin dash" />
    <path d={plotPath(BEAT_GRAPH, (seconds) => -beatEnvelope(seconds))} className="c2 thin dash" />
    <Dimension from={[BEAT_GRAPH.x(0), 208]} to={[BEAT_GRAPH.x(1), 208]} label={<>beat period = 1 / <Sym main="f" sub="beat" /></>} />
  </Sketch>
);
