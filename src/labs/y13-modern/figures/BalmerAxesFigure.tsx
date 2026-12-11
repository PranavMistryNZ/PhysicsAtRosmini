import { LabFigure } from '../../../components/content/LabFigure';
import { wavelengthColor } from '../../../simulation/drawing';
import { LIGHT_SPEED, NANOMETRES_PER_METRE } from '../sims/constants';
import { IONISED, transitionWavelengthNm } from '../sims/hydrogen';

const AXIS_LEFT = 40;
const AXIS_RIGHT = 480;
const FREQUENCY_FIRST_HZ = 4.4e14;
const FREQUENCY_LAST_HZ = 8.4e14;
const WAVELENGTH_FIRST_NM = 350;
const WAVELENGTH_LAST_NM = 680;
const FREQUENCY_TICKS = [5, 6, 7, 8];
const WAVELENGTH_TICKS = [400, 500, 600];
const HZ_PER_TICK_UNIT = 1e14;

const FREQUENCY_LINE_TOP = 28;
const FREQUENCY_AXIS_Y = 68;
const LINK_TOP = 106;
const LINK_BOTTOM = 140;
const WAVELENGTH_LINE_TOP = 142;
const WAVELENGTH_AXIS_Y = 182;

/** Balmer jumps from the first line to the series limit: drops to n = 2 from n = 3 to 10, then from n = infinity. */
const UPPER_LEVELS = [3, 4, 5, 6, 7, 8, 9, 10, IONISED];

const axisX = (value: number, first: number, last: number) => AXIS_LEFT + ((value - first) / (last - first)) * (AXIS_RIGHT - AXIS_LEFT);

const frequencyX = (hz: number) => axisX(hz, FREQUENCY_FIRST_HZ, FREQUENCY_LAST_HZ);

const wavelengthX = (nm: number) => axisX(nm, WAVELENGTH_FIRST_NM, WAVELENGTH_LAST_NM);

const balmerLine = (upper: number) => {
  const nm = transitionWavelengthNm(upper, 2);
  const hz = LIGHT_SPEED / (nm / NANOMETRES_PER_METRE);

  return { upper, isLimit: upper === IONISED, color: wavelengthColor(nm), fx: frequencyX(hz), wx: wavelengthX(nm) };
};

const BALMER_LINES = UPPER_LEVELS.map(balmerLine);
const FIRST_LINE = balmerLine(3);
const LIMIT_LINE = balmerLine(IONISED);

const AxisEnds = ({ y, low, title, high }: { y: number; low: string; title: string; high: string }) => (
  <>
    <text x={AXIS_LEFT} y={y} className="mu" fontSize="11">
      {low}
    </text>
    <text x={(AXIS_LEFT + AXIS_RIGHT) / 2} y={y} textAnchor="middle" className="mu" fontSize="11">
      {title}
    </text>
    <text x={AXIS_RIGHT} y={y} textAnchor="end" className="mu" fontSize="11">
      {high}
    </text>
  </>
);

/** The same Balmer lines on a frequency axis and a wavelength axis, both linear and drawn to scale, with each pair joined. */
export const BalmerAxesFigure = () => (
  <LabFigure caption="The same Balmer lines drawn to scale against frequency (top) and wavelength (bottom). The grey lines join each line to itself: the order flips, and the lines bunch at the high-frequency end, which is the short-wavelength end.">
    <svg
      viewBox="0 0 520 224"
      role="img"
      aria-label="The Balmer series drawn twice. Against frequency, the red 3 to 2 line is at the left and the lines bunch together towards the series limit at the right. Against wavelength, the red line is at the right and the lines bunch together towards the series limit at the left. Grey lines join each line on the frequency axis to the same line on the wavelength axis, crossing over."
    >
      <text x={FIRST_LINE.fx} y={FREQUENCY_LINE_TOP - 8} textAnchor="middle" className="mu" fontSize="10">
        3→2 (red)
      </text>
      <text x={LIMIT_LINE.fx} y={FREQUENCY_LINE_TOP - 8} textAnchor="middle" className="mu" fontSize="10">
        limit
      </text>

      {BALMER_LINES.map(({ upper, isLimit, color, fx, wx }) => (
        <g key={upper}>
          <line x1={fx} y1={FREQUENCY_LINE_TOP} x2={fx} y2={FREQUENCY_AXIS_Y} stroke={color} strokeWidth="2.2" strokeDasharray={isLimit ? '4 3' : undefined} />
          <line x1={fx} y1={LINK_TOP} x2={wx} y2={LINK_BOTTOM} className="guide" />
          <line x1={wx} y1={WAVELENGTH_LINE_TOP} x2={wx} y2={WAVELENGTH_AXIS_Y} stroke={color} strokeWidth="2.2" strokeDasharray={isLimit ? '4 3' : undefined} />
        </g>
      ))}

      <line x1={AXIS_LEFT} y1={FREQUENCY_AXIS_Y} x2={AXIS_RIGHT + 16} y2={FREQUENCY_AXIS_Y} className="ax" markerEnd="url(#balmerAxisArrow)" />
      {FREQUENCY_TICKS.map((tick) => (
        <text key={tick} x={frequencyX(tick * HZ_PER_TICK_UNIT)} y={FREQUENCY_AXIS_Y + 14} textAnchor="middle" className="mu" fontSize="10">
          {tick}
        </text>
      ))}
      <AxisEnds y={FREQUENCY_AXIS_Y + 30} low="low frequency (red end)" title="frequency (×10¹⁴ Hz)" high="high frequency" />

      <line x1={AXIS_LEFT} y1={WAVELENGTH_AXIS_Y} x2={AXIS_RIGHT + 16} y2={WAVELENGTH_AXIS_Y} className="ax" markerEnd="url(#balmerAxisArrow)" />
      {WAVELENGTH_TICKS.map((tick) => (
        <text key={tick} x={wavelengthX(tick)} y={WAVELENGTH_AXIS_Y + 14} textAnchor="middle" className="mu" fontSize="10">
          {tick}
        </text>
      ))}
      <AxisEnds y={WAVELENGTH_AXIS_Y + 30} low="short wavelength" title="wavelength (nm)" high="long wavelength (red end)" />

      <defs>
        <marker id="balmerAxisArrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M1 1L8 5L1 9" fill="none" stroke="context-stroke" strokeWidth="1.6" />
        </marker>
      </defs>
    </svg>
  </LabFigure>
);
