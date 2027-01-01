const CROSS_HALF_SIZE = 5;
const DOT_RADIUS = 2.5;
const RING_RADIUS = 6;

/** A magnetic field marked at one point: a cross for into the page, a dot for out of it. */
const FieldSymbol = ({ x, y, isIntoPage }: { readonly x: number; readonly y: number; readonly isIntoPage: boolean }) =>
  isIntoPage ? (
    <path d={`M ${x - CROSS_HALF_SIZE} ${y - CROSS_HALF_SIZE} L ${x + CROSS_HALF_SIZE} ${y + CROSS_HALF_SIZE} M ${x - CROSS_HALF_SIZE} ${y + CROSS_HALF_SIZE} L ${x + CROSS_HALF_SIZE} ${y - CROSS_HALF_SIZE}`} stroke="currentColor" strokeWidth={1.4} />
  ) : (
    <>
      <circle cx={x} cy={y} r={RING_RADIUS} fill="none" stroke="currentColor" strokeWidth={1} />
      <circle cx={x} cy={y} r={DOT_RADIUS} fill="currentColor" />
    </>
  );

type FieldSymbolsProps = { readonly xs: readonly number[]; readonly ys: readonly number[]; readonly isIntoPage: boolean };

/** A grid of field symbols, one at each x and y. */
export const FieldSymbols = ({ xs, ys, isIntoPage }: FieldSymbolsProps) =>
  ys.flatMap((y) => xs.map((x) => <FieldSymbol key={`${x},${y}`} x={x} y={y} isIntoPage={isIntoPage} />));
