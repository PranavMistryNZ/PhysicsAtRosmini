import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import { useState } from 'react';
import { ControlBar } from '../../../simulation/controls';
import { arrow, line, type Point } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { dot, drawAngle } from './canvasKit';
import { EYE, imageTip, objectTip, type DiagramCase } from './rayDrawing';
import { drawRayScene } from './rayScene';

const DIAGRAM: DiagramCase = { optic: 'plane', objectDistance: 4 };
/** The rays reach the top and bottom of the eye, so they leave the mirror at two points. */
const EYE_SPREAD = 0.5;
const NORMAL_PX = 80;
const RAY = palette.cyan;
const IMAGE = palette.green;

const STEPS = [
  'The object is 4 squares in front of the mirror. Draw the image the same distance behind the mirror, upright and the same size. It is virtual, so draw it dashed.',
  'Draw straight lines from the top of the image to the eye. Behind the mirror they are dashed: no light really travels there.',
  'In front of the mirror the lines are real rays. Draw them solid, with arrows pointing to the eye.',
  'Join the top of the object to the points where the rays leave the mirror: these are the incident rays. Check with a protractor that the angle of incidence equals the angle of reflection, both measured from the normal.',
];

/** Where the line from the image to `target` crosses the mirror. */
const mirrorPoint = (image: Point, target: Point): Point => [0, image[1] + ((target[1] - image[1]) * image[0]) / (image[0] - target[0])];

const drawStep = (frame: CanvasFrame, step: number) => {
  const scene = drawRayScene(frame, DIAGRAM);
  const { context, toCanvas, toY } = scene;
  const tip = objectTip(DIAGRAM);
  const image = imageTip(DIAGRAM);
  const eyePoints: readonly Point[] = [
    [EYE[0], EYE[1] + EYE_SPREAD],
    [EYE[0], EYE[1] - EYE_SPREAD],
  ];
  const hits = eyePoints.map((eye) => mirrorPoint(image, eye));

  const [imageX, imageY] = toCanvas(image);
  line(context, imageX, toY(0), imageX, imageY, IMAGE, 3, [6, 5]);
  dot(context, imageX, imageY, 4, IMAGE);
  line(context, ...toCanvas(tip), imageX, imageY, palette.muted, 1, [2, 4]);
  drawRichText(context, `${DIAGRAM.objectDistance} squares`, ...toCanvas([-DIAGRAM.objectDistance / 2, tip[1] + 0.4]), palette.muted, 11, 'center');
  drawRichText(context, `${DIAGRAM.objectDistance} squares`, ...toCanvas([DIAGRAM.objectDistance / 2, tip[1] + 0.4]), palette.muted, 11, 'center');
  drawRichText(context, 'image', imageX, toY(0) + 30, IMAGE, 11, 'center');
  if (step < 2) return;

  hits.forEach((hit) => line(context, imageX, imageY, ...toCanvas(hit), RAY, 1.5, [6, 5]));
  if (step < 3) return;

  hits.forEach((hit, index) => {
    const eye = eyePoints[index];
    if (eye) arrow(context, ...toCanvas(hit), ...toCanvas(eye), RAY, 2, 8);
  });
  if (step < 4) return;

  hits.forEach((hit) => arrow(context, ...toCanvas(tip), ...toCanvas(hit), palette.orange, 2, 8));
  const [hit] = hits;
  const [eye] = eyePoints;
  if (!hit || !eye) return;

  const [hitX, hitY] = toCanvas(hit);
  const towards = ([x, y]: Point): Point => [x - hitX, y - hitY];
  line(context, hitX, hitY, hitX - NORMAL_PX, hitY, palette.ink, 1, [4, 4]);
  drawRichText(context, 'normal', hitX - NORMAL_PX, hitY + 14, palette.ink, 10);
  drawAngle(context, [hitX, hitY], [-1, 0], towards(toCanvas(tip)), 'i', palette.orange);
  drawAngle(context, [hitX, hitY], [-1, 0], towards(toCanvas(eye)), 'r', RAY);
};

export const PlaneMirrorExample = () => {
  const [step, setStep] = useState(1);

  return (
    <div>
      <SimulationCanvas label={`Worked example, plane mirror ray diagram, step ${step} of ${STEPS.length}: ${STEPS[step - 1] ?? ''}`} height={{ wide: 340, narrow: 280 }} onDraw={(frame) => drawStep(frame, step)} />
      <ControlBar>
        <Button variant="outlined" size="small" disabled={step === 1} onClick={() => setStep(step - 1)}>
          Back
        </Button>
        <Button variant="outlined" size="small" disabled={step === STEPS.length} onClick={() => setStep(step + 1)}>
          Next
        </Button>
        <Alert severity="info">
          <strong>
            Step {step} of {STEPS.length}.
          </strong>{' '}
          {STEPS[step - 1]}
        </Alert>
      </ControlBar>
    </div>
  );
};
