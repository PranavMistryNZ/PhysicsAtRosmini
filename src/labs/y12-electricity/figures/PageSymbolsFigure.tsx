import { LabFigure } from '../../../components/content/LabFigure';

const CAPTION =
  'Why ⊗ and ⊙. Think of a dart or an arrow. Flying away from you into the page, you see its tail feathers: a cross, ⊗. Flying out of the page towards you, you see its point: a dot, ⊙.';

const ROW_HEIGHT = 95;
const EYE_X = 40;
const DART_LEFT = 95;
const DART_RIGHT = 235;
const PAGE_X = 270;
const SYMBOL_X = 350;
const SYMBOL_RADIUS = 17;

type Row = {
  readonly title: string;
  /** Which way the dart flies: right is away from the eye, into the page. */
  readonly isIntoPage: boolean;
  readonly seen: string;
};

const ROWS: readonly Row[] = [
  { title: 'Into the page: you see the tail feathers', isIntoPage: true, seen: 'into the page' },
  { title: 'Out of the page: you see the point', isIntoPage: false, seen: 'out of the page' },
];

/** An eye on the left looking right, along the line of the dart. */
const Eye = ({ y }: { readonly y: number }) => (
  <g fill="none" stroke="currentColor" strokeWidth={1.6}>
    <path d={`M${EYE_X - 16} ${y}Q${EYE_X} ${y - 13} ${EYE_X + 16} ${y}Q${EYE_X} ${y + 13} ${EYE_X - 16} ${y}z`} />
    <circle cx={EYE_X + 4} cy={y} r={4.5} fill="currentColor" />
  </g>
);

/** A dart seen side-on: point at one end, two pairs of feathers at the other. */
const Dart = ({ y, isIntoPage }: { readonly y: number; readonly isIntoPage: boolean }) => {
  const [tail, tip] = isIntoPage ? [DART_LEFT, DART_RIGHT] : [DART_RIGHT, DART_LEFT];
  const forward = Math.sign(tip - tail);
  const featherRoot = tail + forward * 22;
  const pointBase = tip - forward * 16;

  return (
    <g className="c3 thin">
      <line x1={tail} y1={y} x2={pointBase} y2={y} />
      <path className="f3b" d={`M${tip} ${y}L${pointBase} ${y - 7}L${pointBase} ${y + 7}z`} />
      <path d={`M${featherRoot} ${y}L${tail} ${y - 12}M${featherRoot} ${y}L${tail} ${y + 12}M${featherRoot + forward * 10} ${y}L${tail + forward * 10} ${y - 12}M${featherRoot + forward * 10} ${y}L${tail + forward * 10} ${y + 12}`} />
    </g>
  );
};

/** What the eye sees end-on: a ring with the feathers' cross, or with the point's dot. */
const EndOnMark = ({ y, isIntoPage }: { readonly y: number; readonly isIntoPage: boolean }) => {
  const arm = SYMBOL_RADIUS * 0.62;

  return (
    <g fill="none" stroke="currentColor" strokeWidth={2.2}>
      <circle cx={SYMBOL_X} cy={y} r={SYMBOL_RADIUS} />
      {isIntoPage ? (
        <path d={`M${SYMBOL_X - arm} ${y - arm}L${SYMBOL_X + arm} ${y + arm}M${SYMBOL_X - arm} ${y + arm}L${SYMBOL_X + arm} ${y - arm}`} />
      ) : (
        <circle cx={SYMBOL_X} cy={y} r={4.5} fill="currentColor" />
      )}
    </g>
  );
};

/** The dart (or arrow) picture behind ⊗ for into the page and ⊙ for out of it. */
export const PageSymbolsFigure = () => (
  <LabFigure caption={CAPTION}>
    <svg viewBox={`0 0 400 ${ROW_HEIGHT * ROWS.length + 10}`} role="img" aria-label={CAPTION}>
      {ROWS.map(({ title, isIntoPage, seen }, index) => {
        const y = ROW_HEIGHT * index + 55;

        return (
          <g key={title}>
            <text x="10" y={y - 32} fontSize="13" fontWeight="700">
              {title}
            </text>
            <Eye y={y} />
            <Dart y={y} isIntoPage={isIntoPage} />
            <line className="guide" x1={PAGE_X} y1={y - 22} x2={PAGE_X} y2={y + 22} />
            <text className="mu" x={PAGE_X} y={y + 34} textAnchor="middle" fontSize="11">
              page
            </text>
            <EndOnMark y={y} isIntoPage={isIntoPage} />
            <text className="mu" x={SYMBOL_X} y={y + 34} textAnchor="middle" fontSize="11">
              {seen}
            </text>
          </g>
        );
      })}
    </svg>
  </LabFigure>
);
