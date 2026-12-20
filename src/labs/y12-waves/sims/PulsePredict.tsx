import Button from '@mui/material/Button';
import { useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line, path, type Point } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { GRID_COLUMNS, PREDICT_SCENARIOS, ropeAt, scenarioFacts, type PredictScenario } from './pulsePredictMaths';
import { boundaryCoefficients } from './pulsesMaths';

const GRID_ROWS = 12;
const MAX_SECONDS = 6;
/** Late enough that the default pulse has already reflected and been transmitted. */
const START_SECONDS = 6;
const FAINT = 0.35;
const SHADE = 'rgba(240,166,106,.18)';
const ARROW_SQUARES = 1.5;
const PULSE_LINE_PX = 3;

const speedText = (speed: number) => `${Math.abs(speed)} square${Math.abs(speed) === 1 ? '' : 's'}/s`;

/** The rope as a stepped line through the top of each square-wide column. */
const stepsOf = (heights: readonly number[]): Point[] => heights.flatMap((height, column): Point[] => [[column, height], [column + 1, height]]);

const drawPaper = ({ context, width, height }: CanvasFrame, scenario: PredictScenario, seconds: number, isRevealed: boolean) => {
  clear(context, width, height);
  const square = width / GRID_COLUMNS;
  const centreY = height / 2;
  const toX = (column: number) => column * square;
  const toY = (squares: number) => centreY - squares * square;
  const { boundary, leftSpeed, rightSpeed, pulses } = scenarioFacts(scenario);

  if (boundary !== undefined) {
    // The denser (slower) side is shaded; a fixed end shades the wall.
    const isDenserRight = rightSpeed === undefined || rightSpeed < leftSpeed;
    context.fillStyle = SHADE;
    if (isDenserRight) context.fillRect(toX(boundary), 0, width - toX(boundary), height);
    else context.fillRect(0, 0, toX(boundary), height);
  }

  for (let column = 0; column <= GRID_COLUMNS; column++) line(context, toX(column), 0, toX(column), height, palette.grid);
  for (let row = 0; row <= GRID_ROWS; row++) line(context, 0, row * square, width, row * square, palette.grid);
  line(context, 0, centreY, width, centreY, palette.axis, 1.5);
  if (boundary !== undefined) line(context, toX(boundary), 0, toX(boundary), height, palette.orange, 2, [6, 5]);

  pulses.forEach(({ left, width: pulseWidth, height: pulseHeight, speed }) => {
    const middle = toX(left + pulseWidth / 2);
    const arrowY = toY(Math.max(pulseHeight, 0) + 1.5);
    const tip = middle + Math.sign(speed) * ARROW_SQUARES * square;
    arrow(context, middle, arrowY, tip, arrowY, palette.cyan);
    drawRichText(context, speedText(speed), middle, arrowY - 8, palette.cyan, 11, 'center');
  });

  if (rightSpeed !== undefined && boundary !== undefined) {
    drawRichText(context, speedText(rightSpeed), toX(boundary + 3), toY(GRID_ROWS / 2 - 1), palette.cyan, 11, 'center');
  }

  context.save();
  context.lineJoin = 'miter';
  context.globalAlpha = isRevealed ? 1 : FAINT;
  path(context, stepsOf(ropeAt(scenario, isRevealed ? seconds : 0)), toX, toY, isRevealed ? palette.yellow : palette.ink, PULSE_LINE_PX);
  context.restore();

  const prompt = isRevealed ? `Rope after ${seconds} s` : `Sketch the rope after ${seconds} s, then check.`;
  drawRichText(context, prompt, 8, 16, palette.muted, 12);
};

const squaresText = (value: number) => `${Math.abs(value)} square${Math.abs(value) === 1 ? '' : 's'}`;

/** What the student must read off before sketching, then the working that gives the answer. */
const facts = (scenario: PredictScenario, isRevealed: boolean) => {
  const { leftSpeed, rightSpeed, boundary, pulses } = scenarioFacts(scenario);
  const [incident] = pulses;
  if (boundary === undefined || incident === undefined) {
    return (
      <>
        Both pulses move at <strong>{speedText(leftSpeed)}</strong>: one is {squaresText(pulses[0]?.height ?? 0)} up, the other {squaresText(pulses[1]?.height ?? 0)} down.
        {isRevealed && ' Where they overlap, add the heights.'}
      </>
    );
  }

  const speeds = rightSpeed === undefined ? `${speedText(leftSpeed)}, then it hits the fixed end` : `${speedText(leftSpeed)}, then ${speedText(rightSpeed)} past the boundary`;
  const { reflected, transmitted } = rightSpeed === undefined ? { reflected: -1, transmitted: 0 } : boundaryCoefficients(rightSpeed / leftSpeed);
  const reflection = `reflected ${reflected < 0 ? 'inverted' : 'upright'}, ${squaresText(reflected * incident.height)} high and ${squaresText(incident.width)} wide`;
  const transmission = rightSpeed === undefined ? '' : `; transmitted upright, ${squaresText(transmitted * incident.height)} high and ${squaresText((incident.width * rightSpeed) / leftSpeed)} wide`;

  return (
    <>
      Pulse {squaresText(incident.height)} high and {squaresText(incident.width)} wide, speed <strong>{speeds}</strong>.
      {isRevealed && (
        <>
          <br />
          After the boundary: <strong>{reflection + transmission}</strong>.
        </>
      )}
    </>
  );
};

export const PulsePredict = () => {
  const [scenario, setScenario] = useState<PredictScenario>('heavier');
  const [seconds, setSeconds] = useState(START_SECONDS);
  const [isRevealed, setIsRevealed] = useState(false);

  return (
    <div>
      <SegmentedControl
        label="Question"
        value={scenario}
        options={PREDICT_SCENARIOS}
        onChange={(next) => {
          setScenario(next);
          setIsRevealed(false);
        }}
      />
      <SimulationCanvas label="A squared grid showing the starting pulses on a rope, with the rope after a chosen time shown once the answer is revealed" height={{ aspectRatio: GRID_COLUMNS / GRID_ROWS }} onDraw={(frame) => drawPaper(frame, scenario, seconds, isRevealed)} />
      <ControlBar>
        <SliderControl
          label="Time"
          value={seconds}
          text={`${seconds} s`}
          min={0}
          max={MAX_SECONDS}
          step={1}
          onChange={(next) => {
            setSeconds(next);
            setIsRevealed(false);
          }}
        />
        <div>
          <Button variant="contained" size="small" onClick={() => setIsRevealed(!isRevealed)}>
            {isRevealed ? 'Hide the answer' : 'Show the answer'}
          </Button>
        </div>
        <Readout>{facts(scenario, isRevealed)}</Readout>
      </ControlBar>
    </div>
  );
};
