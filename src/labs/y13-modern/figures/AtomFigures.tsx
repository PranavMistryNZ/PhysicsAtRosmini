import { LabFigure } from '../../../components/content/LabFigure';

type SeriesGroup = {
  readonly name: string;
  readonly letter: string;
  readonly labelX: number;
  readonly lineClass: string;
  readonly textClass: string;
  /** Line positions from the first (lowest-frequency) line towards the limit, each series drawn to its own scale. */
  readonly lineXs: readonly number[];
  readonly limitX: number;
  readonly firstJump: string;
};

const SERIES_GROUPS: readonly SeriesGroup[] = [
  { name: 'Paschen (infrared)', letter: 'A', labelX: 95, lineClass: 'c1 thin', textClass: 't1', lineXs: [40, 79.6, 101.1, 114.1, 122.5, 128.3, 132.4], limitX: 150, firstJump: '4→3' },
  { name: 'Balmer (visible)', letter: 'B', labelX: 250, lineClass: 'c3 thin', textClass: 't3', lineXs: [190, 242.5, 266.8, 280, 288, 293.1, 296.6, 299.2], limitX: 310, firstJump: '3→2' },
  { name: 'Lyman (ultraviolet)', letter: 'C', labelX: 425, lineClass: 'c2 thin', textClass: 't2', lineXs: [360, 432.2, 457.5, 469.2, 475.6, 479.4, 481.9, 483.6], limitX: 490, firstJump: '2→1' },
];

const LINE_TOP = 36;
const LINE_BOTTOM = 90;

const NAMED_CAPTION = 'The first three hydrogen series against frequency. Each series is drawn to its own scale; the gaps between them are much wider than shown. The lines bunch towards the high-frequency end of each series.';
const LETTERED_CAPTION = 'Three groups of lines in the hydrogen spectrum against frequency. Each group is drawn to its own scale; the gaps between the groups are much wider than shown.';

/** The first three hydrogen series along a frequency axis. Lettered, it hides the series names and jumps for a question to ask about. */
export const SpectrumSeriesFigure = ({ isLettered = false }: { readonly isLettered?: boolean }) => (
  <LabFigure caption={isLettered ? LETTERED_CAPTION : NAMED_CAPTION}>
    <svg
      viewBox="0 0 520 150"
      role="img"
      aria-label={
        isLettered
          ? 'Three groups of spectral lines, A, B and C, along a frequency axis. In each group the lines are widely spaced at one end and bunch together towards a dashed limit at the other.'
          : 'Three groups of spectral lines along a frequency axis. From low to high frequency: the Paschen series in the infrared, the Balmer series in the visible, and the Lyman series in the ultraviolet. In each group the lines are widely spaced at the low-frequency end and bunch together towards a dashed series limit at the high-frequency end.'
      }
    >
      {SERIES_GROUPS.map((group) => (
        <g key={group.letter}>
          <text x={group.labelX} y={24} textAnchor="middle" className={group.textClass}>
            {isLettered ? group.letter : group.name}
          </text>
          {group.lineXs.map((x) => (
            <line key={x} x1={x} y1={LINE_TOP} x2={x} y2={LINE_BOTTOM} className={group.lineClass} />
          ))}
          <line x1={group.limitX} y1={LINE_TOP} x2={group.limitX} y2={LINE_BOTTOM} className="guide" />
          {isLettered ? null : (
            <>
              <text x={group.lineXs[0]} y={112} textAnchor="middle" className="mu" fontSize="10">
                {group.firstJump}
              </text>
              <text x={group.limitX} y={112} textAnchor="middle" className="mu" fontSize="10">
                limit
              </text>
            </>
          )}
        </g>
      ))}
      <line x1="20" y1="96" x2="508" y2="96" className="ax" markerEnd="url(#seriesAxisArrow)" />
      <text x="20" y="136" className="mu" fontSize="11">
        {isLettered ? 'low frequency' : 'low frequency (red end)'}
      </text>
      <text x="260" y="136" textAnchor="middle" className="mu" fontSize="11">
        frequency
      </text>
      <text x="508" y="136" textAnchor="end" className="mu" fontSize="11">
        high frequency
      </text>
      <defs>
        <marker id="seriesAxisArrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M1 1L8 5L1 9" fill="none" stroke="context-stroke" strokeWidth="1.6" />
        </marker>
      </defs>
    </svg>
  </LabFigure>
);

/** Hydrogen's levels with the Lyman, Balmer and Paschen drops, not to scale. */
export const HydrogenLevelsFigure = () => (
  <LabFigure caption="Hydrogen's energy levels (not to scale). Every drop to n = 1 is a Lyman line, every drop to n = 2 a Balmer line and every drop to n = 3 a Paschen line.">
    <svg
      viewBox="0 0 520 300"
      role="img"
      aria-label="An energy level diagram for hydrogen with levels n = 1 to 6 and n = infinity. Downward arrows from higher levels to n = 1 form the Lyman series in the ultraviolet, arrows to n = 2 form the Balmer series in the visible, and arrows to n = 3 form the Paschen series in the infrared."
    >
      <line x1="40" y1="282" x2="40" y2="22" className="ax" markerEnd="url(#levelJumpArrow)" />
      <text x="14" y="14" className="mu" fontSize="11">
        Energy
      </text>
      <line x1="70" y1="24" x2="430" y2="24" className="guide" />
      <line x1="70" y1="40" x2="430" y2="40" className="ax" />
      <line x1="70" y1="54" x2="430" y2="54" className="ax" />
      <line x1="70" y1="70" x2="430" y2="70" className="ax" />
      <line x1="70" y1="96" x2="430" y2="96" className="ax" />
      <line x1="70" y1="150" x2="430" y2="150" className="ax" />
      <line x1="70" y1="270" x2="430" y2="270" className="ax" />
      <text x="438" y="28" className="mu" fontSize="11">
        n = ∞
      </text>
      <text x="438" y="44" className="mu" fontSize="11">
        n = 6
      </text>
      <text x="438" y="58" className="mu" fontSize="11">
        n = 5
      </text>
      <text x="438" y="74" className="mu" fontSize="11">
        n = 4
      </text>
      <text x="438" y="100" className="mu" fontSize="11">
        n = 3
      </text>
      <text x="438" y="154" className="mu" fontSize="11">
        n = 2
      </text>
      <text x="438" y="274" className="mu" fontSize="11">
        n = 1
      </text>
      <line x1="100" y1="150" x2="100" y2="268" className="c2 thin" markerEnd="url(#levelJumpArrow)" />
      <line x1="116" y1="96" x2="116" y2="268" className="c2 thin" markerEnd="url(#levelJumpArrow)" />
      <line x1="132" y1="70" x2="132" y2="268" className="c2 thin" markerEnd="url(#levelJumpArrow)" />
      <line x1="148" y1="54" x2="148" y2="268" className="c2 thin" markerEnd="url(#levelJumpArrow)" />
      <line x1="164" y1="40" x2="164" y2="268" className="c2 thin" markerEnd="url(#levelJumpArrow)" />
      <line x1="230" y1="96" x2="230" y2="148" className="c3 thin" markerEnd="url(#levelJumpArrow)" />
      <line x1="246" y1="70" x2="246" y2="148" className="c3 thin" markerEnd="url(#levelJumpArrow)" />
      <line x1="262" y1="54" x2="262" y2="148" className="c3 thin" markerEnd="url(#levelJumpArrow)" />
      <line x1="278" y1="40" x2="278" y2="148" className="c3 thin" markerEnd="url(#levelJumpArrow)" />
      <line x1="350" y1="70" x2="350" y2="94" className="c1 thin" markerEnd="url(#levelJumpArrow)" />
      <line x1="366" y1="54" x2="366" y2="94" className="c1 thin" markerEnd="url(#levelJumpArrow)" />
      <line x1="382" y1="40" x2="382" y2="94" className="c1 thin" markerEnd="url(#levelJumpArrow)" />
      <text x="132" y="292" textAnchor="middle" className="t2">
        Lyman series (ultraviolet)
      </text>
      <text x="254" y="170" textAnchor="middle" className="t3">
        Balmer series (visible)
      </text>
      <text x="366" y="116" textAnchor="middle" className="t1">
        Paschen (infrared)
      </text>
      <defs>
        <marker id="levelJumpArrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M1 1L8 5L1 9" fill="none" stroke="context-stroke" strokeWidth="1.6" />
        </marker>
      </defs>
    </svg>
  </LabFigure>
);
