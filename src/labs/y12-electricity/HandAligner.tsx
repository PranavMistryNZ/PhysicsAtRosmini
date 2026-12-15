import Button from '@mui/material/Button';
import { useState, type PointerEvent } from 'react';
import { ControlBar, Readout } from '../../simulation/controls';
import { arrow, clear } from '../../simulation/drawing';
import { palette } from '../../simulation/palette';
import { drawRichText, plain } from '../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { DIRECTION_NAMES, dragPose, forceDirection, PAGE_DIRECTIONS, poseAlong, poseDirections, snapPose, turnPose, type AlignQuestion, type HandPose } from './alignHand';
import { handFaces, SLAP_HAND } from './figures/handFaces';
import { cross, SLAP_VIEW, turnView, type Vector3 } from './figures/slapRule';

const START_POSE = poseAlong('left', 'up');
const FIELD_COLOUR = palette.cyan;
const CURRENT_COLOUR = palette.yellow;
const FORCE_COLOUR = palette.red;
/** The page square drawn under the hand and the problem, as half its width and height in page units. */
const PAGE_HALF = [1.15, 0.8] as const;
const TURNS = [
  { label: 'Turn sideways', axis: PAGE_DIRECTIONS.up },
  { label: 'Tip over', axis: PAGE_DIRECTIONS.right },
  { label: 'Twist in the page', axis: PAGE_DIRECTIONS.out },
] as const;

type ScreenPoint = readonly [number, number];

/** Canvas position of `direction` drawn `length` pixels long from `origin` in the slap rule view. */
const project = (origin: ScreenPoint, direction: Vector3, length: number): ScreenPoint => {
  const [x, y] = turnView(direction, SLAP_VIEW.yaw, SLAP_VIEW.pitch);

  return [origin[0] + x * length, origin[1] - y * length];
};

const drawPage = (context: CanvasRenderingContext2D, origin: ScreenPoint, length: number) => {
  const [halfWidth, halfHeight] = PAGE_HALF;
  const corners = [
    [-halfWidth, -halfHeight, 0],
    [halfWidth, -halfHeight, 0],
    [halfWidth, halfHeight, 0],
    [-halfWidth, halfHeight, 0],
  ] as const;

  context.beginPath();
  corners.map((corner) => project(origin, corner, length)).forEach(([x, y], index) => (index ? context.lineTo(x, y) : context.moveTo(x, y)));
  context.closePath();
  context.fillStyle = 'rgb(120 140 180 / 0.08)';
  context.fill();
  context.strokeStyle = palette.frameBorder;
  context.lineWidth = 1;
  context.setLineDash([]);
  context.stroke();
};

/** An arrow from `origin` along `direction` with its label just past the tip. */
const labelledArrow = (context: CanvasRenderingContext2D, origin: ScreenPoint, direction: Vector3, length: number, colour: string, label: string) => {
  const tip = project(origin, direction, length);
  const [labelX, labelY] = project(origin, direction, length + 16);
  arrow(context, origin[0], origin[1], tip[0], tip[1], colour, 3, 11);
  drawRichText(context, label, labelX, labelY, colour, 13, 'center', 'middle');
};

const drawHand = (context: CanvasRenderingContext2D, { fingers, thumb }: HandPose, [x, y]: ScreenPoint, size: number) => {
  context.lineWidth = 0.6;
  context.lineJoin = 'round';
  for (const { corners, fill } of handFaces(SLAP_HAND, fingers, thumb, SLAP_VIEW.yaw, SLAP_VIEW.pitch)) {
    context.beginPath();
    corners.forEach(([px, py], index) => (index ? context.lineTo(x + px * size, y - py * size) : context.moveTo(x + px * size, y - py * size)));
    context.closePath();
    context.fillStyle = fill;
    context.strokeStyle = fill;
    context.fill();
    context.stroke();
  }
};

type HandAlignerProps = {
  /** The field B and the movement of positive charge I of the problem to match. */
  readonly problem: AlignQuestion;
};

/** A 3D right hand to drag until the fingers lie along B, the thumb along I and the palm along F of `problem`. */
export const HandAligner = ({ problem }: HandAlignerProps) => {
  const [pose, setPose] = useState<HandPose>(START_POSE);
  const [dragFrom, setDragFrom] = useState<ScreenPoint | undefined>(undefined);

  const force = forceDirection(problem);
  const posed = poseDirections(pose);
  const isFingersOn = posed.fingers === problem.field;
  const isThumbOn = posed.thumb === problem.current;
  const isPalmOn = forceDirection({ field: posed.fingers, current: posed.thumb }) === force;
  const isLinedUp = isFingersOn && isThumbOn && !dragFrom;

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const keyOrigin = [Math.min(110, width * 0.17), 120] as const;
    const keyLength = Math.min(55, width * 0.09);
    const handOrigin = [width * 0.58, height * 0.55] as const;
    const handSize = Math.min(width * 0.45, height * 0.62);

    drawRichText(context, 'The problem below', keyOrigin[0], 22, palette.muted, 12, 'center');
    drawPage(context, keyOrigin, keyLength);
    labelledArrow(context, keyOrigin, PAGE_DIRECTIONS[problem.field], keyLength, FIELD_COLOUR, 'B');
    labelledArrow(context, keyOrigin, PAGE_DIRECTIONS[problem.current], keyLength, CURRENT_COLOUR, plain('I'));
    labelledArrow(context, keyOrigin, PAGE_DIRECTIONS[force], keyLength, FORCE_COLOUR, 'F');

    drawPage(context, handOrigin, handSize * 0.45);
    drawHand(context, pose, handOrigin, handSize);
    labelledArrow(context, handOrigin, pose.fingers, handSize * 0.62, FIELD_COLOUR, 'fingers');
    labelledArrow(context, handOrigin, pose.thumb, handSize * 0.42, CURRENT_COLOUR, 'thumb');
    labelledArrow(context, handOrigin, cross(pose.thumb, pose.fingers), handSize * 0.42, FORCE_COLOUR, 'palm');

    drawRichText(context, 'drag the hand to turn it', width - 12, height - 12, palette.muted, 11, 'right');
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragFrom([event.clientX, event.clientY]);
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!dragFrom) return;
    const [dx, dy] = [event.clientX - dragFrom[0], event.clientY - dragFrom[1]];
    setPose((current) => dragPose(current, dx, dy, SLAP_VIEW));
    setDragFrom([event.clientX, event.clientY]);
  };

  const endDrag = () => {
    if (!dragFrom) return;
    setDragFrom(undefined);
    setPose(snapPose);
  };

  const fieldName = DIRECTION_NAMES[problem.field];
  const currentName = DIRECTION_NAMES[problem.current];
  const forceName = DIRECTION_NAMES[force];
  const tick = (isOn: boolean) => (isOn ? 'yes' : 'not yet');
  const prompt = isLinedUp
    ? `Lined up. Your palm faces ${forceName}: that is the force.`
    : 'Turn the hand until the fingers point along B, the thumb along I and the palm along F.';

  return (
    <div>
      <SimulationCanvas
        label={`A 3D right hand to turn. Line the fingers up with the field B, ${fieldName}, the thumb with the current I, ${currentName}, and the palm with the force F, ${forceName}.`}
        height={{ wide: 420, narrow: 340 }}
        onDraw={draw}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      />
      <ControlBar>
        {TURNS.map(({ label, axis }) => (
          <Button key={label} size="small" variant="outlined" onClick={() => setPose(snapPose(turnPose(pose, axis, Math.PI / 2)))}>
            {label}
          </Button>
        ))}
        <Button size="small" variant="outlined" onClick={() => setPose(poseAlong(problem.field, problem.current))}>
          Show me
        </Button>
        <Readout>
          Fingers along B <strong>{tick(isFingersOn)}</strong> · Thumb along I <strong>{tick(isThumbOn)}</strong> · Palm along F <strong>{tick(isPalmOn)}</strong>
          <br />
          {prompt}
        </Readout>
      </ControlBar>
    </div>
  );
};
