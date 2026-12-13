/** Line and fill classes from the shared drawing styles: field is the topic colour, force is red, motion is yellow. */
const TONES = {
  field: { line: 'c1 thin', head: 'f1' },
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

/** Marks a field pointing into the page. */
export const IntoPage = ({ x, y }: { readonly x: number; readonly y: number }) => (
  <g className="ring" transform={`translate(${x} ${y})`}>
    <circle r={7} />
    <path d="M-4.5 -4.5L4.5 4.5M-4.5 4.5L4.5 -4.5" />
  </g>
);

/** Marks a field or current pointing out of the page. */
export const OutOfPage = ({ x, y }: { readonly x: number; readonly y: number }) => (
  <g className="ring" transform={`translate(${x} ${y})`}>
    <circle r={7} />
    <circle r={2} fill="currentColor" />
  </g>
);
