import { wavelengthColor } from '../../../../simulation/drawing';
import { IONISED, transitionWavelengthNm } from '../../sims/hydrogen';
import { levelY, TITLE_Y, UPPER_LEVELS, ZERO_Y } from './scale';

const LEVELS_WIDTH = 110;
const STRIP_GUIDE_LEFT = LEVELS_WIDTH + 36;
const STRIP_LEFT = 170;
const STRIP_RIGHT = 210;
const FREQUENCY_AXIS_X = 225;
const FREQUENCY_LABEL_X = FREQUENCY_AXIS_X + 6;
const ARROW_FIRST_X = 18;
const ARROW_SPACING = 14;
const LABELLED_LEVELS = [2, 3, 4];

const LEVEL_2_Y = levelY(2);
const LEVEL_3_Y = levelY(3);
const LIMIT_Y = levelY(IONISED);

/** The level diagram from x = 0 with the Balmer drops, and the lines they make on a vertical frequency strip to its right. */
export const LevelsAndLines = ({ markerId }: { readonly markerId: string }) => (
  <>
    <text x={LEVELS_WIDTH / 2} y={TITLE_Y} textAnchor="middle" className="t1" fontSize="12">
      energy levels
    </text>
    <text x={(STRIP_LEFT + STRIP_RIGHT) / 2} y={TITLE_Y} textAnchor="middle" className="t1" fontSize="12">
      Balmer lines
    </text>

    {[2, ...UPPER_LEVELS].map((n) => (
      <line key={n} x1={0} y1={levelY(n)} x2={LEVELS_WIDTH} y2={levelY(n)} className="ax" />
    ))}
    <line x1={0} y1={ZERO_Y} x2={LEVELS_WIDTH} y2={ZERO_Y} className="ax" strokeDasharray="4 3" />
    {LABELLED_LEVELS.map((n) => (
      <text key={n} x={LEVELS_WIDTH + 4} y={levelY(n) + 4} className="mu" fontSize="11">
        {`n = ${n}`}
      </text>
    ))}
    <text x={LEVELS_WIDTH + 4} y={ZERO_Y + 4} className="mu" fontSize="11">
      n = ∞
    </text>

    {UPPER_LEVELS.map((n, index) => {
      const y = levelY(n);
      const x = ARROW_FIRST_X + index * ARROW_SPACING;
      const color = wavelengthColor(transitionWavelengthNm(n, 2));
      return (
        <g key={n}>
          <line x1={x} y1={y} x2={x} y2={LEVEL_2_Y - 2} className="c3 thin" markerEnd={`url(#${markerId})`} />
          <line x1={STRIP_GUIDE_LEFT} y1={y} x2={STRIP_LEFT} y2={y} className="guide" />
          <line x1={STRIP_LEFT} y1={y} x2={STRIP_RIGHT} y2={y} stroke={color} strokeWidth="2.2" />
        </g>
      );
    })}
    <line x1={STRIP_GUIDE_LEFT} y1={ZERO_Y} x2={STRIP_LEFT} y2={ZERO_Y} className="guide" />
    <line x1={STRIP_LEFT} y1={LIMIT_Y} x2={STRIP_RIGHT} y2={LIMIT_Y} className="guide" />
    <rect x={STRIP_LEFT} y={ZERO_Y - 4} width={STRIP_RIGHT - STRIP_LEFT} height={LEVEL_2_Y - ZERO_Y + 4} className="ax" />

    <line x1={FREQUENCY_AXIS_X} y1={LEVEL_2_Y} x2={FREQUENCY_AXIS_X} y2={ZERO_Y - 12} className="ax" markerEnd={`url(#${markerId})`} />
    <text x={FREQUENCY_LABEL_X} y={ZERO_Y + 4} className="mu" fontSize="11">
      series limit
    </text>
    <text x={FREQUENCY_LABEL_X} y={LEVEL_3_Y + 4} className="mu" fontSize="11">
      3→2 (red)
    </text>
    <text x={FREQUENCY_LABEL_X} y={LEVEL_2_Y + 4} className="mu" fontSize="11">
      f = 0
    </text>
    <text x={FREQUENCY_LABEL_X} y={(LEVEL_2_Y + LEVEL_3_Y) / 2} className="mu" fontSize="11">
      frequency ↑
    </text>
  </>
);
