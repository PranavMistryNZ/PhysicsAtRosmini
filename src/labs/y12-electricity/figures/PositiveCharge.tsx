type PositiveChargeProps = {
  readonly at: readonly [number, number];
  readonly radius?: number;
  /** Name written under the charge, such as `+q`. */
  readonly label?: string;
};

/** A positive charge: a ring with a plus inside. */
export const PositiveCharge = ({ at: [x, y], radius = 11, label }: PositiveChargeProps) => {
  const arm = radius * 0.45;

  return (
    <g>
      <circle cx={x} cy={y} r={radius} fill="none" stroke="currentColor" strokeWidth={1.8} />
      <path d={`M${x - arm} ${y}h${arm * 2}M${x} ${y - arm}v${arm * 2}`} stroke="currentColor" strokeWidth={1.8} />
      {label && (
        <text x={x - 12} y={y + radius + 15} fontSize="13" fontWeight="700" fontStyle="italic">
          {label}
        </text>
      )}
    </g>
  );
};
