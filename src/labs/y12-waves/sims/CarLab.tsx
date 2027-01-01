import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import { useReducer, useRef, useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { drawAngle } from './canvasKit';
import { drawBoundaryScene, VIEW_HALF_HEIGHT, type Medium, type Scene } from './boundaryScene';
import { carWheels, stepCar, wheelSpeed, type Car, type Ground } from './refractionModels';

const ASPHALT: Medium = { name: 'asphalt: fast', color: '#9aa6bd', alpha: 0.22 };
const MUD: Medium = { name: 'mud: slow', color: '#a0703c', alpha: 0.45 };
const GROUND: Ground = { axle: 1.4, fastSpeed: 3, slowSpeed: 1.5 };
const RADIANS = Math.PI / 180;
/** The car starts and restarts this far beyond the top and bottom edges. */
const EDGE_MARGIN = 1.5;
const BODY_LENGTH = 2;
const WHEEL_LENGTH = 0.55;
const WHEEL_WIDTH = 0.22;

const BODY = palette.blue;
const FAST_WHEEL = palette.ink;
const SLOW_WHEEL = palette.red;
const TRACK = palette.yellow;
const INCIDENT = palette.orange;
const REFRACTED = palette.cyan;
/** Share of the half height that each dashed path reaches from the crossing point. */
const GUIDE_LENGTH = 0.9;

type Point = { readonly x: number; readonly y: number };
type Drive = { car: Car; leadingTrack: Point[]; trailingTrack: Point[] };

const startDrive = (incidence: number): Drive => {
  const y = -VIEW_HALF_HEIGHT - EDGE_MARGIN;

  // Aimed so the middle of the axle crosses the boundary at the normal.
  return { car: { x: y * Math.tan(incidence), y, heading: incidence }, leadingTrack: [], trailingTrack: [] };
};

const drawTrack = ({ context, toX, toY }: Scene, track: readonly Point[]) => {
  context.strokeStyle = TRACK;
  context.lineWidth = 1.5;
  context.setLineDash([3, 4]);
  context.beginPath();
  track.forEach(({ x, y }, index) => (index ? context.lineTo(toX(x), toY(y)) : context.moveTo(toX(x), toY(y))));
  context.stroke();
  context.setLineDash([]);
};

/** The straight paths in and out, meeting where the car is aimed to cross, with the angles each makes with the normal. */
const drawAngles = ({ context, toX, toY }: Scene, incidence: number, refraction: number) => {
  const corner = [toX(0), toY(0)] as const;
  const reach = GUIDE_LENGTH * VIEW_HALF_HEIGHT;
  const incoming = [-Math.sin(incidence), -Math.cos(incidence)] as const;
  const outgoing = [Math.sin(refraction), Math.cos(refraction)] as const;
  line(context, toX(incoming[0] * reach), toY(incoming[1] * reach), corner[0], corner[1], INCIDENT, 1.5, [6, 5]);
  line(context, corner[0], corner[1], toX(outgoing[0] * reach), toY(outgoing[1] * reach), REFRACTED, 1.5, [6, 5]);
  drawAngle(context, corner, [0, -1], incoming, `θ₁ ${fmt(incidence / RADIANS, 3)}°`, INCIDENT);
  drawAngle(context, corner, [0, 1], outgoing, `θ₂ ${fmt(refraction / RADIANS, 3)}°`, REFRACTED);
};

const drawCar = (frame: CanvasFrame, { car, leadingTrack, trailingTrack }: Drive, incidence: number, refraction: number) => {
  const scene = drawBoundaryScene(frame, ASPHALT, MUD);
  const { context, toX, toY, scale } = scene;
  drawTrack(scene, leadingTrack);
  drawTrack(scene, trailingTrack);

  // The axle is the front axle: the body trails behind it.
  context.save();
  context.translate(toX(car.x), toY(car.y));
  context.rotate(-car.heading);
  context.fillStyle = BODY;
  context.globalAlpha = 0.85;
  context.fillRect((-GROUND.axle / 2 + WHEEL_WIDTH) * scale, (-BODY_LENGTH + 0.3) * scale, (GROUND.axle - 2 * WHEEL_WIDTH) * scale, BODY_LENGTH * scale);
  context.globalAlpha = 1;
  context.restore();

  for (const wheel of Object.values(carWheels(car, GROUND.axle))) {
    const isSlowed = wheelSpeed(wheel, GROUND) === GROUND.slowSpeed;
    context.save();
    context.translate(toX(wheel.x), toY(wheel.y));
    context.rotate(-car.heading);
    context.fillStyle = isSlowed ? SLOW_WHEEL : FAST_WHEEL;
    context.fillRect((-WHEEL_WIDTH / 2) * scale, (-WHEEL_LENGTH / 2) * scale, WHEEL_WIDTH * scale, WHEEL_LENGTH * scale);
    context.restore();
  }

  // Drawn last, so the car never hides an angle.
  drawAngles(scene, incidence, refraction);
};

export const CarLab = () => {
  const [incidence, setIncidence] = useState(45);
  const [isPaused, setIsPaused] = useState(false);
  const [, refresh] = useReducer((count: number) => count + 1, 0);
  const drive = useRef(startDrive(incidence * RADIANS));
  const heading = drive.current.car.heading / RADIANS;
  const predicted = Math.asin((GROUND.slowSpeed / GROUND.fastSpeed) * Math.sin(incidence * RADIANS)) / RADIANS;

  const changeIncidence = (value: number) => {
    setIncidence(value);
    drive.current = startDrive(value * RADIANS);
  };

  const reset = () => {
    drive.current = startDrive(incidence * RADIANS);
    refresh();
  };

  const advance = (seconds: number) => {
    const current = drive.current;
    current.car = stepCar(current.car, seconds, GROUND);
    const { leading, trailing } = carWheels(current.car, GROUND.axle);
    current.leadingTrack.push(leading);
    current.trailingTrack.push(trailing);
    if (current.car.y > VIEW_HALF_HEIGHT + EDGE_MARGIN) drive.current = startDrive(incidence * RADIANS);
  };

  return (
    <div>
      <SimulationCanvas
        label="A car driving at an angle from asphalt into mud. The wheel that reaches the mud first slows down first, so the car swings round towards the normal"
        height={{ wide: 340, narrow: 320 }}
        onDraw={(frame) => drawCar(frame, drive.current, incidence * RADIANS, predicted * RADIANS)}
        onAdvance={advance}
        onReadout={refresh}
        isPaused={isPaused}
      />
      <SimLegend
        items={[
          { color: FAST_WHEEL, label: 'wheel on asphalt (fast)' },
          { color: SLOW_WHEEL, label: 'wheel in mud (slowed)' },
          { color: TRACK, label: 'wheel tracks' },
          { color: INCIDENT, label: 'path in, θ₁' },
          { color: REFRACTED, label: 'path out by Snell\'s law, θ₂' },
        ]}
      />
      <ControlBar>
        <SliderControl label="Angle from the normal on asphalt, θ₁" value={incidence} text={`${incidence}°`} min={10} max={70} step={1} onChange={changeIncidence} />
        <Button variant="outlined" size="small" aria-pressed={isPaused} onClick={() => setIsPaused(!isPaused)}>
          {isPaused ? 'Play' : 'Pause'}
        </Button>
        <Button variant="outlined" size="small" onClick={reset}>
          Reset
        </Button>
        <Readout>
          Car&apos;s angle from the normal now: <strong>{fmt(heading, 3)}°</strong>
          <br />
          Angle in the mud, θ₂, by Snell&apos;s law with half the speed: <strong>{fmt(predicted, 3)}°</strong>
        </Readout>
        <Alert severity="info">
          One front wheel reaches the mud first and slows while the other is still on asphalt, so the car swings round towards the normal. Light does the same at glass. <strong>Fast to slow: bend towards the normal. Slow to fast: bend away.</strong>
        </Alert>
      </ControlBar>
    </div>
  );
};
