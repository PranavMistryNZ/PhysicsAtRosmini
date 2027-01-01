import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { clear, line, type Point } from '../../simulation/drawing';
import { palette } from '../../simulation/palette';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { drawCoil3d, motorPartPoints, type CoilPicture, type MotorPart } from './drawCoil';

type PartInfo = {
  readonly part: MotorPart;
  readonly name: string;
  readonly shortName: string;
  readonly job: string;
  /** Where each of the part's labels sits, as fractions of the canvas width and height, out in the margins clear of the drawing. */
  readonly labelAt: readonly Point[];
};

const PARTS: readonly PartInfo[] = [
  {
    part: 'magnets',
    name: 'Magnets (N and S poles)',
    shortName: 'Magnet',
    job: 'Make the magnetic field B across the coil, from N to S. The curved pole faces keep the field strong all the way round the coil.',
    labelAt: [[0.1, 0.5], [0.9, 0.74]],
  },
  {
    part: 'coil',
    name: 'Coil ABCD',
    shortName: 'Coil',
    job: 'Many turns of insulated wire on a rectangular frame. Sides AB and CD carry current across the field, so each feels a force F = NBIL.',
    labelAt: [[0.88, 0.2]],
  },
  {
    part: 'axle',
    name: 'Axle',
    shortName: 'Axle',
    job: 'The coil is fixed to the axle, so the axle turns with it and carries the turning effect out to whatever the motor drives.',
    labelAt: [[0.62, 0.07]],
  },
  {
    part: 'commutator',
    name: 'Split-ring commutator',
    shortName: 'Commutator',
    job: 'A ring cut into two halves that turns with the axle, each half joined to one end of the coil. It reverses the current in the coil every half turn, so the coil keeps turning the same way.',
    labelAt: [[0.2, 0.15]],
  },
  {
    part: 'brushes',
    name: 'Brushes',
    shortName: 'Brushes',
    job: 'Two fixed carbon blocks that press on the commutator. They let current flow from the still supply into the spinning coil.',
    labelAt: [[0.16, 0.88]],
  },
  {
    part: 'supply',
    name: 'DC supply',
    shortName: 'DC supply',
    job: 'Drives the current one way round the outside circuit: into the coil through one brush and out through the other.',
    labelAt: [[0.66, 0.93]],
  },
];

const FIGURE_ANGLE = Math.PI / 6;
const HIGHLIGHT_R = 20;
const LEADER_WIDTH = 2.6;
const LEADER_UNDERLAY_WIDTH = 6;
const PART_DOT_R = 4;
const LABEL_FONT = '600 16px KaTeX_Main, "Times New Roman", serif';
const LABEL_HEIGHT = 28;
const LABEL_PAD_X = 10;
const EDGE_PAD = 4;

const PICTURE: CoilPicture = {
  angle: FIGURE_ANGLE,
  connector: 'split',
  currentSign: 1,
  sideArrows: { AB: undefined, CD: undefined },
  sideArrowKind: 'force',
  circuit: { kind: 'dc' },
  isConnectorLabelled: false,
};

const drawHighlight = (context: CanvasRenderingContext2D, [x, y]: Point) => {
  context.save();
  context.setLineDash([4, 3]);
  context.strokeStyle = palette.violet;
  context.lineWidth = 2;
  context.beginPath();
  context.arc(x, y, HIGHLIGHT_R, 0, Math.PI * 2);
  context.stroke();
  context.restore();
};

type Callout = { readonly point: Point; readonly labelCentre: Point; readonly text: string; readonly isSelected: boolean };

const calloutColor = (isSelected: boolean) => (isSelected ? palette.violet : palette.yellow);

/** Leader from the part to its label, on a dark underlay so it reads across the busy drawing. */
const drawLeader = (context: CanvasRenderingContext2D, { point: [x, y], labelCentre: [lx, ly], isSelected }: Callout) => {
  const color = calloutColor(isSelected);

  line(context, x, y, lx, ly, palette.background, LEADER_UNDERLAY_WIDTH);
  line(context, x, y, lx, ly, color, LEADER_WIDTH);
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, PART_DOT_R, 0, Math.PI * 2);
  context.fill();
};

const drawLabel = (context: CanvasRenderingContext2D, { labelCentre: [lx, ly], text, isSelected }: Callout) => {
  const color = calloutColor(isSelected);
  context.font = LABEL_FONT;
  const boxWidth = context.measureText(text).width + 2 * LABEL_PAD_X;

  context.fillStyle = isSelected ? palette.violet : palette.background;
  context.strokeStyle = color;
  context.lineWidth = 2;
  context.beginPath();
  context.roundRect(lx - boxWidth / 2, ly - LABEL_HEIGHT / 2, boxWidth, LABEL_HEIGHT, LABEL_HEIGHT / 2);
  context.fill();
  context.stroke();

  context.fillStyle = isSelected ? palette.background : color;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, lx, ly + 1);
};

/** Keeps a label's box inside the canvas on narrow screens. */
const labelCentreAt = (context: CanvasRenderingContext2D, text: string, [fx, fy]: Point, width: number, height: number): Point => {
  context.font = LABEL_FONT;
  const halfWidth = context.measureText(text).width / 2 + LABEL_PAD_X + EDGE_PAD;
  const halfHeight = LABEL_HEIGHT / 2 + EDGE_PAD;

  const x = Math.min(width - halfWidth, Math.max(halfWidth, fx * width));
  const y = Math.min(height - halfHeight, Math.max(halfHeight, fy * height));

  return [x, y];
};

/** The motor lab's 3D drawing held still, with every part labelled; picking a part in the list highlights it. */
export const MotorPartsFigure = () => {
  const [selected, setSelected] = useState<MotorPart>('commutator');

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const view = { x: 0, y: 0, width, height };
    drawCoil3d(context, view, PICTURE);

    const points = motorPartPoints(view, FIGURE_ANGLE);
    const callouts = PARTS.flatMap(({ part, shortName, labelAt }, index) => {
      const text = `${index + 1}  ${shortName}`;
      const isSelected = part === selected;

      return points[part].map((point, pointIndex) => ({
        point,
        labelCentre: labelCentreAt(context, text, labelAt[pointIndex] ?? labelAt[0] ?? [0.5, 0.5], width, height),
        text,
        isSelected,
      }));
    });
    // Selected last, so its leader and label sit on top of the others.
    const ordered = callouts.toSorted((a, b) => Number(a.isSelected) - Number(b.isSelected));

    ordered.forEach((callout) => drawLeader(context, callout));
    ordered.filter(({ isSelected }) => isSelected).forEach(({ point }) => drawHighlight(context, point));
    ordered.forEach((callout) => drawLabel(context, callout));
  };

  return (
    <div>
      <SimulationCanvas label="Labelled 3D drawing of a DC motor: magnets, coil, axle, split-ring commutator, brushes and supply" height={{ wide: 400, narrow: 320 }} onDraw={draw} />
      <List dense component="ol" sx={{ listStyle: 'none', p: 0, mt: 1 }}>
        {PARTS.map(({ part, name, job }, index) => (
          <li key={part}>
            <ListItemButton selected={part === selected} onClick={() => setSelected(part)} sx={{ alignItems: 'flex-start', borderRadius: 1 }}>
              <Typography component="span">
                <strong>
                  {index + 1}. {name}:
                </strong>{' '}
                {job}
              </Typography>
            </ListItemButton>
          </li>
        ))}
      </List>
    </div>
  );
};
