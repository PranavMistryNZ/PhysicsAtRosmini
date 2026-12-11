/** Each svg defines its own marker: a hidden svg's marker does not draw in a visible one. */
export const ArrowMarker = ({ id }: { readonly id: string }) => (
  <defs>
    <marker id={id} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1L8 5L1 9" fill="none" stroke="context-stroke" strokeWidth="1.6" />
    </marker>
  </defs>
);
