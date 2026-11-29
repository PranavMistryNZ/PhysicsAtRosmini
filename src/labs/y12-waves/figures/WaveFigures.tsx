import { LabFigure } from '../../../components/content/LabFigure';
import { palette } from '../../../simulation/palette';
import { BOUNDARY_X, chevronPath, phaseShift, sinePath, wavefronts, type Segment } from './waveFiguresMaths';

const GRAPH_LEFT = 80;
const GRAPH_WAVELENGTH = 260;
const GRAPH_MID = 112;
const GRAPH_AMPLITUDE = 50;
const CREST_Y = GRAPH_MID - GRAPH_AMPLITUDE;
const FIRST_CREST_X = GRAPH_LEFT + GRAPH_WAVELENGTH / 4;
const SECOND_CREST_X = FIRST_CREST_X + GRAPH_WAVELENGTH;
const SPAN_Y = 44;
const GRAPH_WAVE = { left: GRAPH_LEFT, right: 600, wavelength: GRAPH_WAVELENGTH, mid: GRAPH_MID, amplitude: GRAPH_AMPLITUDE };

const GraphAxes = ({ yLabel, xLabel, xLabelX }: { yLabel: string; xLabel: string; xLabelX: number }) => (
  <>
    <line className="ax" x1="80" y1="34" x2="80" y2="186" />
    <line className="ax" x1="80" y1="186" x2="612" y2="186" />
    <line className="guide" x1="80" y1={GRAPH_MID} x2="600" y2={GRAPH_MID} />
    <text className="mu" x="10" y="24" fontSize="15">
      {yLabel}
    </text>
    <text className="mu" x={xLabelX} y="208" textAnchor="end" fontSize="15">
      {xLabel}
    </text>
    <path className="c1" d={sinePath(GRAPH_WAVE)} />
  </>
);

/** Brackets one wavelength or period from crest to crest. */
const SpanMark = ({ color, label }: { color: string; label: string }) => (
  <>
    <line className="guide" x1={FIRST_CREST_X} y1={CREST_Y} x2={FIRST_CREST_X} y2={SPAN_Y} />
    <line className="guide" x1={SECOND_CREST_X} y1={CREST_Y} x2={SECOND_CREST_X} y2={SPAN_Y} />
    <g stroke={color} strokeWidth="2">
      <line x1={FIRST_CREST_X} y1={SPAN_Y} x2={SECOND_CREST_X} y2={SPAN_Y} />
      <line x1={FIRST_CREST_X} y1="38" x2={FIRST_CREST_X} y2="50" />
      <line x1={SECOND_CREST_X} y1="38" x2={SECOND_CREST_X} y2="50" />
    </g>
    <text x="275" y="34" textAnchor="middle" fill={color} fontSize="17" fontWeight="600">
      {label}
    </text>
    <circle cx={FIRST_CREST_X} cy={CREST_Y} r="4.5" fill={color} />
    <circle cx={SECOND_CREST_X} cy={CREST_Y} r="4.5" fill={color} />
  </>
);

export const DistanceGraph = () => (
  <LabFigure caption="A snapshot of the whole wave at one instant. Read λ along the distance axis. A is measured from the rest line to a crest or a trough.">
    <svg viewBox="0 0 640 216" role="img" aria-label="Displacement against distance: the wavelength is marked crest to crest and the amplitude from the rest position to a crest">
      <GraphAxes yLabel="displacement" xLabel="distance (m)" xLabelX={612} />
      <SpanMark color={palette.yellow} label="λ = one wavelength" />
      <line x1="275" y1={GRAPH_MID} x2="275" y2="162" stroke={palette.cyan} strokeWidth="2.2" />
      <text x="285" y="143" fill={palette.cyan} fontSize="18" fontWeight="600">
        A
      </text>
      <text className="mu" x="88" y="136" fontSize="14">
        rest position
      </text>
    </svg>
  </LabFigure>
);

const TIME_TICKS = [
  { x: 80, label: '0' },
  { x: 340, label: 'T' },
  { x: 600, label: '2T' },
];

export const TimeGraph = () => (
  <LabFigure caption="One point on the wave, watched over time. Read the period T along the time axis, then f = 1/T.">
    <svg viewBox="0 0 640 216" role="img" aria-label="Displacement against time for one point: the period is marked from one crest to the next">
      <GraphAxes yLabel="displacement" xLabel="time (s)" xLabelX={560} />
      <SpanMark color={palette.green} label="T = one period" />
      {TIME_TICKS.map(({ x, label }) => (
        <g key={label}>
          <line className="ax" x1={x} y1="186" x2={x} y2="192" />
          <text className="mu" x={x} y="208" textAnchor="middle" fontSize="15">
            {label}
          </text>
        </g>
      ))}
    </svg>
  </LabFigure>
);

const PHASE_LEFT = 110;
const PHASE_RIGHT = 600;
const PHASE_WAVELENGTH = 245;
const PHASE_AMPLITUDE = 18;
const PHASE_ROW_HEIGHT = 128;
const PHASE_MARK_X = PHASE_LEFT + PHASE_WAVELENGTH / 4;

const PHASE_ROWS = [
  { title: 'IN PHASE · 0°', note: 'crests line up', degrees: 0 },
  { title: '90° OUT OF PHASE', note: 'shifted ¼ cycle', degrees: 90 },
  { title: '180° OUT OF PHASE (antiphase)', note: 'crest lines up with trough', degrees: 180 },
];

const PhaseRow = ({ title, note, degrees, offset }: { title: string; note: string; degrees: number; offset: number }) => {
  const shift = phaseShift(PHASE_WAVELENGTH, degrees);
  const wave = (mid: number, wavelengthShift: number) => ({ left: PHASE_LEFT, right: PHASE_RIGHT, wavelength: PHASE_WAVELENGTH, mid, amplitude: PHASE_AMPLITUDE, shift: wavelengthShift });
  const first = 46 + offset;
  const second = 100 + offset;
  const bracketY = 73 + offset;

  return (
    <>
      <text x="14" y={20 + offset} fontSize="13" fontWeight="600">
        {title}
      </text>
      <text x="600" y={20 + offset} textAnchor="end" fill={palette.green} fontSize="12">
        {note}
      </text>
      {[first, second].map((y, index) => (
        <g key={y}>
          <line className="guide" x1={PHASE_LEFT} y1={y} x2={PHASE_RIGHT} y2={y} />
          <text className="mu" x="14" y={y + 5} fontSize="12">{`wave ${index + 1}`}</text>
        </g>
      ))}
      <path className="c1 thin" d={sinePath(wave(first, 0))} />
      <path className="c3 thin" d={sinePath(wave(second, shift))} />
      <line className="guide" x1={PHASE_MARK_X} y1={first - PHASE_AMPLITUDE} x2={PHASE_MARK_X} y2={second + 22} />
      <circle cx={PHASE_MARK_X} cy={first - PHASE_AMPLITUDE} r="4.5" fill="var(--topic)" />
      <circle cx={PHASE_MARK_X + shift} cy={second - PHASE_AMPLITUDE} r="4.5" fill={palette.yellow} />
      {degrees > 0 && (
        <g stroke={palette.green} strokeWidth="2">
          <line x1={PHASE_MARK_X} y1={bracketY} x2={PHASE_MARK_X + shift} y2={bracketY} />
          <line x1={PHASE_MARK_X} y1={bracketY - 6} x2={PHASE_MARK_X} y2={bracketY + 6} />
          <line x1={PHASE_MARK_X + shift} y1={bracketY - 6} x2={PHASE_MARK_X + shift} y2={bracketY + 6} />
        </g>
      )}
    </>
  );
};

export const PhaseFigure = () => (
  <LabFigure caption="The phase difference is the sideways shift between matching crests, as a fraction of a whole cycle. The waves are drawn one above the other only so you can see them both.">
    <svg viewBox="0 0 640 378" role="img" aria-label="Three pairs of waves: in phase with crests lined up, 90 degrees out of phase shifted a quarter of a cycle, and 180 degrees out of phase with each crest lined up with a trough">
      {PHASE_ROWS.map((row, index) => (
        <PhaseRow key={row.title} {...row} offset={index * PHASE_ROW_HEIGHT} />
      ))}
    </svg>
  </LabFigure>
);

const Wavefronts = ({ segments }: { segments: readonly Segment[] }) => (
  <>
    {segments.map(({ x1, y1, x2, y2 }) => (
      <line key={`${x1}-${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} />
    ))}
  </>
);

const INCIDENT: Segment = { x1: 220.4, y1: 183.6, x2: 310.8, y2: 107.7 };
const REFRACTED: Segment = { x1: 320, y1: 100, x2: 430.7, y2: 53.7 };

const Ray = ({ segment }: { segment: Segment }) => (
  <>
    <line x1={segment.x1} y1={segment.y1} x2={segment.x2} y2={segment.y2} stroke={palette.yellow} strokeWidth="2.5" />
    <path d={chevronPath(segment)} fill="none" stroke={palette.yellow} strokeWidth="2.5" />
  </>
);

export const WavefrontRefractionFigure = () => {
  const { deep, shallow } = wavefronts();

  return (
    <LabFigure caption="The arrows show the direction of travel, always at right angles to the wavefronts.">
      <svg viewBox="0 0 640 200" role="img" aria-label="Straight wavefronts crossing at an angle from deep water into shallow water: they get closer together and the direction of travel turns towards the normal">
        <rect x={BOUNDARY_X} y="0" width="320" height="200" fill={palette.cyan} opacity="0.12" />
        <g stroke="var(--topic)" strokeWidth="2.2" strokeLinecap="round">
          <Wavefronts segments={deep} />
          <Wavefronts segments={shallow} />
        </g>
        <line className="ax" x1={BOUNDARY_X} y1="0" x2={BOUNDARY_X} y2="200" strokeWidth="2" />
        <line className="guide" x1="200" y1="100" x2="450" y2="100" />
        <text className="mu" x="454" y="104" fontSize="12">
          normal
        </text>
        <Ray segment={INCIDENT} />
        <Ray segment={REFRACTED} />
        <rect x="6" y="176" width="246" height="20" rx="4" fill={palette.background} />
        <text x="12" y="191" fill={palette.ink} fontSize="12">
          DEEP · faster · longer λ
        </text>
        <rect x="388" y="176" width="246" height="20" rx="4" fill={palette.background} />
        <text x="628" y="191" textAnchor="end" fill={palette.ink} fontSize="12">
          SHALLOW · slower · shorter λ
        </text>
      </svg>
    </LabFigure>
  );
};
