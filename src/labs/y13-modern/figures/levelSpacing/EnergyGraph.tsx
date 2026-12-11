import { BOTTOM_Y, energyY, levelY, TITLE_Y, UPPER_LEVELS, ZERO_Y } from './scale';

const N_FIRST = 2;
const N_LAST = 10;
const GRAPH_LEFT = 60;
const GRAPH_RIGHT = 250;
const AXIS_X = GRAPH_LEFT - 10;
const CURVE_STEP = 0.1;
const ENERGY_TICKS = [0, -1, -2, -3];
const N_TICKS = [2, 4, 6, 8, 10];

const nX = (n: number) => GRAPH_LEFT + ((n - N_FIRST) / (N_LAST - N_FIRST)) * (GRAPH_RIGHT - GRAPH_LEFT);

/** levelEnergy takes any n below IONISED, so sampling between whole numbers gives a smooth curve. */
const CURVE_PATH = Array.from({ length: Math.round((N_LAST - N_FIRST) / CURVE_STEP) + 1 }, (_, step) => {
  const n = N_FIRST + step * CURVE_STEP;
  return `${step === 0 ? 'M' : 'L'}${nX(n).toFixed(1)} ${levelY(n).toFixed(1)}`;
}).join(' ');

const GRAPH_POINTS = Array.from({ length: N_LAST - N_FIRST + 1 }, (_, index) => N_FIRST + index);

type EnergyGraphProps = {
  /** Where the dotted lines carrying the levels and the asymptote across end. */
  readonly guideEnd: number;
  readonly markerId: string;
};

/** The graph of E = -13.6 / n^2 eV against n, on the shared energy scale. */
export const EnergyGraph = ({ guideEnd, markerId }: EnergyGraphProps) => (
  <>
    <text x={(GRAPH_LEFT + GRAPH_RIGHT) / 2} y={TITLE_Y} textAnchor="middle" className="t1" fontSize="12">
      E against n
    </text>

    <line x1={AXIS_X} y1={BOTTOM_Y + 10} x2={AXIS_X} y2={ZERO_Y - 10} className="ax" markerEnd={`url(#${markerId})`} />
    <line x1={AXIS_X} y1={BOTTOM_Y + 10} x2={GRAPH_RIGHT + 16} y2={BOTTOM_Y + 10} className="ax" markerEnd={`url(#${markerId})`} />
    {ENERGY_TICKS.map((tick) => (
      <text key={tick} x={AXIS_X - 4} y={energyY(tick) + 4} textAnchor="end" className="mu" fontSize="11">
        {tick === 0 ? '0' : `−${-tick}`}
      </text>
    ))}
    <text x={AXIS_X + 6} y={ZERO_Y - 16} className="mu" fontSize="11">
      E (eV)
    </text>
    {N_TICKS.map((tick) => (
      <text key={tick} x={nX(tick)} y={BOTTOM_Y + 24} textAnchor="middle" className="mu" fontSize="11">
        {tick}
      </text>
    ))}
    <text x={GRAPH_RIGHT + 20} y={BOTTOM_Y + 24} className="mu" fontSize="11">
      n
    </text>

    <line x1={AXIS_X} y1={ZERO_Y} x2={guideEnd} y2={ZERO_Y} className="guide" />
    <text x={GRAPH_RIGHT} y={ZERO_Y - 5} textAnchor="end" className="mu" fontSize="11">
      asymptote E = 0 (n = ∞)
    </text>
    {[2, ...UPPER_LEVELS].map((n) => (
      <line key={n} x1={nX(n) + 4} y1={levelY(n)} x2={guideEnd} y2={levelY(n)} className="guide" />
    ))}

    <path d={CURVE_PATH} className="c1 thin" />
    {GRAPH_POINTS.map((n) => (
      <circle key={n} cx={nX(n)} cy={levelY(n)} r="3" className="f1" />
    ))}
    <text x={GRAPH_LEFT + 50} y={ZERO_Y + 74} className="mu" fontSize="11">
      the curve levels off towards E = 0
    </text>
  </>
);
