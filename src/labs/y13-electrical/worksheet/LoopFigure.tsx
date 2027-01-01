import type { ComponentType } from 'react';
import { Diagram, Label, type Point } from '../../../components/content/worksheet/Diagram';
import { AcSource, CellVertical, COIL_EDGE, CoilHorizontal, HALF_GAP, PlatesHorizontal, PlatesVertical, RESISTOR_EDGE, ResistorHorizontal, Wire } from '../../../components/content/worksheet/circuitParts';

type Position = { readonly x: number; readonly y: number };

export type LoopPart = { readonly kind: 'resistor' | 'coil' | 'capacitor' | 'switch'; readonly label: string };
export type LoopSource = 'cell' | 'charged capacitor' | 'ac';

const LOOP_LEFT = 40;
const LOOP_RIGHT = 400;
const LOOP_TOP = 50;
const LOOP_BOTTOM = 150;
const LOOP_MIDDLE = (LOOP_TOP + LOOP_BOTTOM) / 2;
const SOURCE_LABEL_GAP = 24;
const LABEL_LINE_HEIGHT = 16;
const SWITCH_EDGE = 20;
const SWITCH_LIFT = 14;
const LEVER_REACH = 14;
const AC_RADIUS = 16;

const SwitchHorizontal = ({ x, y }: Position) => <Wire points={[[x - SWITCH_EDGE, y], [x + LEVER_REACH, y - SWITCH_LIFT]]} />;

type PartShape = { readonly edge: number; readonly labelRise: number; readonly Shape: ComponentType<Position> };

const PART_SHAPES: Readonly<Record<LoopPart['kind'], PartShape>> = {
  resistor: { edge: RESISTOR_EDGE, labelRise: 20, Shape: ResistorHorizontal },
  coil: { edge: COIL_EDGE, labelRise: 20, Shape: CoilHorizontal },
  capacitor: { edge: HALF_GAP, labelRise: 20, Shape: PlatesHorizontal },
  switch: { edge: SWITCH_EDGE, labelRise: 24, Shape: SwitchHorizontal },
};

const SOURCE_SHAPES: Readonly<Record<LoopSource, { readonly half: number; readonly Shape: ComponentType<Position> }>> = {
  cell: { half: HALF_GAP, Shape: CellVertical },
  'charged capacitor': { half: HALF_GAP, Shape: PlatesVertical },
  ac: { half: AC_RADIUS, Shape: AcSource },
};

type LoopFigureProps = { readonly label: string; readonly source: LoopSource; readonly sourceLabels: readonly string[]; readonly parts: readonly LoopPart[] };

/** One series loop: the source on the left and the parts spread along the top wire. */
export const LoopFigure = ({ label, source, sourceLabels, parts }: LoopFigureProps) => {
  const { half, Shape: SourceShape } = SOURCE_SHAPES[source];
  const spacing = (LOOP_RIGHT - LOOP_LEFT) / (parts.length + 1);
  const placed = parts.map((part, index) => ({ ...part, ...PART_SHAPES[part.kind], x: LOOP_LEFT + spacing * (index + 1) }));
  const topWires = placed.reduce<{ readonly from: number; readonly segments: readonly (readonly Point[])[] }>(
    (wires, part) => ({ from: part.x + part.edge, segments: [...wires.segments, [[wires.from, LOOP_TOP], [part.x - part.edge, LOOP_TOP]]] }),
    { from: LOOP_LEFT, segments: [] },
  );
  const returnWire: readonly Point[] = [[topWires.from, LOOP_TOP], [LOOP_RIGHT, LOOP_TOP], [LOOP_RIGHT, LOOP_BOTTOM], [LOOP_LEFT, LOOP_BOTTOM], [LOOP_LEFT, LOOP_MIDDLE + half]];

  return (
    <Diagram width={440} height={200} label={label}>
      <Wire points={[[LOOP_LEFT, LOOP_MIDDLE - half], [LOOP_LEFT, LOOP_TOP]]} />
      {topWires.segments.map((points) => (
        <Wire key={points.join(' ')} points={points} />
      ))}
      <Wire points={returnWire} />
      <SourceShape x={LOOP_LEFT} y={LOOP_MIDDLE} />
      {placed.map(({ Shape, x, label: partLabel, labelRise }) => (
        <g key={partLabel}>
          <Shape x={x} y={LOOP_TOP} />
          <Label x={x} y={LOOP_TOP - labelRise}>
            {partLabel}
          </Label>
        </g>
      ))}
      {sourceLabels.map((text, index) => (
        <Label key={text} x={LOOP_LEFT + SOURCE_LABEL_GAP} y={LOOP_MIDDLE + 4 + LABEL_LINE_HEIGHT * (index - (sourceLabels.length - 1) / 2)} anchor="start">
          {text}
        </Label>
      ))}
    </Diagram>
  );
};
