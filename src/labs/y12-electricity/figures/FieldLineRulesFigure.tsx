import type { ReactNode } from 'react';
import { LabFigure } from '../../../components/content/LabFigure';
import { palette } from '../../../simulation/palette';
import { Arrow } from './Arrow';
import { CurvedArrow } from './CurvedArrow';
import { PanelGrid } from './PanelGrid';

const CAPTION = 'Four rules for electric field lines. In each pair the left drawing follows the rule and the right drawing breaks it.';

const SKETCH_WIDTH = 150;
const SKETCH_TOP = 40;
const RIGHT_SKETCH_LEFT = 165;
const LEFT_SKETCH_LEFT = 5;
const VERDICT_Y = 178;

const TICK = 'M-9 0L-3 6L9 -7';
const CROSS = 'M-7 -7L7 7M-7 7L7 -7';

type PanelProps = {
  readonly title: string;
  readonly description: string;
  readonly correct: ReactNode;
  readonly wrong: ReactNode;
};

const Verdict = ({ x, isCorrect }: { readonly x: number; readonly isCorrect: boolean }) => (
  <g transform={`translate(${x} ${VERDICT_Y})`}>
    <path d={isCorrect ? TICK : CROSS} fill="none" stroke={isCorrect ? palette.green : palette.red} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <text x="16" y="5" fontSize="13" fontWeight="700" className="mu">
      {isCorrect ? 'correct' : 'wrong'}
    </text>
  </g>
);

const Panel = ({ title, description, correct, wrong }: PanelProps) => (
  <svg viewBox="0 0 320 190" role="img" aria-label={description}>
    <text x="160" y="20" textAnchor="middle" fontSize="14" fontWeight="700" className="t1">
      {title}
    </text>
    <g transform={`translate(${LEFT_SKETCH_LEFT} ${SKETCH_TOP})`}>{correct}</g>
    <g transform={`translate(${RIGHT_SKETCH_LEFT} ${SKETCH_TOP})`}>{wrong}</g>
    <line className="guide" x1="160" y1="34" x2="160" y2="160" />
    <Verdict x={LEFT_SKETCH_LEFT + SKETCH_WIDTH / 2 - 30} isCorrect />
    <Verdict x={RIGHT_SKETCH_LEFT + SKETCH_WIDTH / 2 - 30} isCorrect={false} />
  </svg>
);

const Charge = ({ x, sign }: { readonly x: number; readonly sign: '+' | '−' }) => (
  <>
    <circle className={sign === '+' ? 'f2' : 'f3'} cx={x} cy="60" r="11" />
    <text x={x} y="65" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="700">
      {sign}
    </text>
  </>
);

const OPPOSITE_SIGN = { '+': '−', '−': '+' } as const;

/** Two opposite charges with field arrows drawn from left to right, so the left charge should be the + one. */
const Dipole = ({ leftSign }: { readonly leftSign: '+' | '−' }) => (
  <>
    <CurvedArrow points={[[26, 51], [45, 10], [105, 10], [124, 51]]} tone="field" />
    <CurvedArrow points={[[26, 69], [45, 110], [105, 110], [124, 69]]} tone="field" />
    <Arrow from={[33, 60]} to={[117, 60]} tone="field" />
    <Charge x={20} sign={leftSign} />
    <Charge x={130} sign={OPPOSITE_SIGN[leftSign]} />
  </>
);

const Plate = () => <rect className="f2" x="5" y="10" width="140" height="8" />;

const PLATE_FOOT_XS = [30, 75, 120];
const SLANT = 28;

const ConductorLines = ({ isSquare }: { readonly isSquare: boolean }) => (
  <>
    <Plate />
    <text className="mu" x="75" y="116" textAnchor="middle">
      charged plate
    </text>
    {PLATE_FOOT_XS.map((x) => (
      <Arrow key={x} from={[x, 18]} to={[isSquare ? x : x + SLANT, 100]} tone="field" />
    ))}
    {isSquare && <path className="ax" d="M30 30L40 30L40 18" />}
  </>
);

const EVEN_XS = [30, 60, 90, 120];
const BUNCHED_TOP_XS = [52, 67, 83, 98];

/** Field lines from a + plate down to a − plate, with the given x positions along each plate. */
const PlateLines = ({ topXs, bottomXs }: { readonly topXs: readonly number[]; readonly bottomXs: readonly number[] }) => (
  <>
    <Plate />
    <rect className="f3" x="5" y="100" width="140" height="8" />
    {topXs.map((topX, index) => (
      <Arrow key={topX} from={[topX, 18]} to={[bottomXs[index] ?? topX, 100]} tone="field" />
    ))}
  </>
);

export const FieldLineRulesFigure = () => (
  <LabFigure caption={CAPTION}>
    <PanelGrid minPanelPx={380}>
      <Panel
        title="1  Start on +, end on −"
        description="Rule 1. Correct: field lines run from a positive charge to a negative charge. Wrong: the arrows run from the negative charge to the positive charge."
        correct={<Dipole leftSign="+" />}
        wrong={<Dipole leftSign="−" />}
      />
      <Panel
        title="2  Meet a conductor at 90°"
        description="Rule 2. Correct: field lines leave the surface of a charged plate at right angles. Wrong: the lines leave the plate at a slant."
        correct={<ConductorLines isSquare />}
        wrong={<ConductorLines isSquare={false} />}
      />
      <Panel
        title="3  Never cross"
        description="Rule 3. Correct: field lines between two opposite charges curve without touching. Wrong: two lines cross between the charges."
        correct={<Dipole leftSign="+" />}
        wrong={
          <>
            <Arrow from={[31, 52]} to={[119, 70]} tone="field" />
            <Arrow from={[31, 68]} to={[119, 50]} tone="field" />
            <Charge x={20} sign="+" />
            <Charge x={130} sign="−" />
          </>
        }
      />
      <Panel
        title="4  Closer lines, stronger field"
        description="Rule 4. Correct: between parallel plates the lines are evenly spaced because the field is uniform. Wrong: the lines bunch together towards the top plate, which wrongly shows a stronger field there."
        correct={<PlateLines topXs={EVEN_XS} bottomXs={EVEN_XS} />}
        wrong={<PlateLines topXs={BUNCHED_TOP_XS} bottomXs={EVEN_XS} />}
      />
    </PanelGrid>
  </LabFigure>
);
