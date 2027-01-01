/** Line and fill classes from the shared drawing styles: field is blue on every topic page, as in the simulations; force is red, motion is yellow, current is orange and a measured length is grey. */
const TONES = {
  field: { line: 'c4 thin', head: 'f4' },
  measure: { line: 'ax', head: 'mu' },
  current: { line: 'c5 thin', head: 'f5' },
  force: { line: 'c2 thin', head: 'f2' },
  motion: { line: 'c3 thin', head: 'f3b' },
} as const;

const HEAD_LENGTH = 9;
const HEAD_HALF_WIDTH = 4.5;

type ArrowProps = {
  readonly from: readonly [number, number];
  readonly to: readonly [number, number];
  readonly tone: keyof typeof TONES;
};

type ArrowHeadProps = {
  readonly tip: readonly [number, number];
  /** Unit vector the head points along. */
  readonly direction: readonly [number, number];
  readonly tone: keyof typeof TONES;
};

/** A filled head with its tip at `tip`. */
export const ArrowHead = ({ tip: [x, y], direction: [ux, uy], tone }: ArrowHeadProps) => {
  const [baseX, baseY] = [x - ux * HEAD_LENGTH, y - uy * HEAD_LENGTH];
  const [sideX, sideY] = [-uy * HEAD_HALF_WIDTH, ux * HEAD_HALF_WIDTH];
  const head = `M${x} ${y}L${baseX + sideX} ${baseY + sideY}L${baseX - sideX} ${baseY - sideY}z`;

  return <path className={TONES[tone].head} d={head} />;
};

/** A line from `from` to `to` with a filled head at `to`. */
export const Arrow = ({ from: [x1, y1], to: [x2, y2], tone }: ArrowProps) => {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const direction = [(x2 - x1) / length, (y2 - y1) / length] as const;
  const [baseX, baseY] = [x2 - direction[0] * HEAD_LENGTH, y2 - direction[1] * HEAD_LENGTH];

  return (
    <>
      <line className={TONES[tone].line} x1={x1} y1={y1} x2={baseX} y2={baseY} />
      <ArrowHead tip={[x2, y2]} direction={direction} tone={tone} />
    </>
  );
};

type PageMarkProps = {
  readonly x: number;
  readonly y: number;
  /** Drawing class of the mark: a faint grey `ring` by default (current), `mark` for a field, `c4 thin` for a second, bolder field. */
  readonly className?: string;
};

/** Marks a field pointing into the page. */
export const IntoPage = ({ x, y, className = 'ring' }: PageMarkProps) => (
  <g className={className} transform={`translate(${x} ${y})`}>
    <circle r={7} />
    <path d="M-4.5 -4.5L4.5 4.5M-4.5 4.5L4.5 -4.5" />
  </g>
);

/** Marks a field or current pointing out of the page. */
export const OutOfPage = ({ x, y, className = 'ring' }: PageMarkProps) => (
  <g className={className} transform={`translate(${x} ${y})`}>
    <circle r={7} />
    <circle r={2} fill="currentColor" />
  </g>
);
