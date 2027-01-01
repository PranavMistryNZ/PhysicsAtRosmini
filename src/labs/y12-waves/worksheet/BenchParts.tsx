import { Arrow, Label } from '../../../components/content/worksheet/Diagram';

export const AXIS_Y = 130;
export const AXIS_LEFT = 20;
export const AXIS_RIGHT = 620;

/** Baseline of the tick labels (F, C), below the axis. */
export const AXIS_MARK_LABEL_Y = AXIS_Y + 22;
const OBJECT_LABEL_GAP = 8;

/** Baseline of the object label, above the arrow tip so it never meets a tick label below the axis. */
export const objectLabelY = (objectHeightPx: number) => AXIS_Y - objectHeightPx - OBJECT_LABEL_GAP;

/** The principal axis with the object standing on it as an arrow. */
export const AxisAndObject = ({ objectX, objectHeightPx }: { readonly objectX: number; readonly objectHeightPx: number }) => (
  <>
    <line x1={AXIS_LEFT} y1={AXIS_Y} x2={AXIS_RIGHT} y2={AXIS_Y} stroke="currentColor" strokeWidth={1} />
    <Arrow from={[objectX, AXIS_Y]} to={[objectX, AXIS_Y - objectHeightPx]} />
    <Label x={objectX} y={objectLabelY(objectHeightPx)}>
      object
    </Label>
  </>
);

/** A labelled point on the principal axis, such as F or C. */
export const AxisMark = ({ x, name }: { readonly x: number; readonly name: string }) => (
  <>
    <line x1={x} y1={AXIS_Y - 5} x2={x} y2={AXIS_Y + 5} stroke="currentColor" strokeWidth={1.6} />
    <Label x={x} y={AXIS_MARK_LABEL_Y}>
      {name}
    </Label>
  </>
);
