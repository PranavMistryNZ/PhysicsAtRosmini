import { useRef, useState } from 'react';
import { ControlBar, SliderControl } from '../../../simulation/controls';
import { arrow, ball, clear, line, path, type Point } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { ActionButton, ButtonRow, MechReadout } from './MechControls';
import { TAU } from './mechCommon';
import { offsetFromCentre, pointPosition, pointVelocity, rotationVelocity, speedOf, translationVelocity } from './rollPointsMaths';

const SHOW_OPTIONS = [
  ['paths', 'Paths'],
  ['vectors', 'Velocity vectors'],
] as const;
const LEGEND = [
  { color: palette.cyan, label: 'Translation $v$' },
  { color: palette.orange, label: 'Rotation $\\omega\\rho$' },
  { color: palette.yellow, label: 'Resultant velocity' },
];

type Show = (typeof SHOW_OPTIONS)[number][0];
type Params = { readonly speed: number; readonly radius: number; readonly rhoFraction: number; readonly show: Show };
type Run = { theta: number; spanMetres: number };

const MARGIN = 24;
const GROUND_GAP = 30;
const VIEW_METRES = 1.3;
const TOP_GAP = 50;
const TRAIL_TURNS = 1.5;
const TRAIL_STEP = 0.1;
const FADE_STEPS = 8;
const SPOKES = 6;
/** Arrow length per unit speed, in wheel radii, so the top arrow (2v) is one radius long and stays on the canvas. */
const ARROW_RADII_PER_SPEED = 0.5;
const COMPONENT_ALPHA = 0.5;
const MARKER_PX = 6;

const drawTrail = (context: CanvasRenderingContext2D, points: readonly Point[], toX: (x: number) => number, toY: (y: number) => number, color: string) => {
  const chunk = Math.ceil(points.length / FADE_STEPS);

  for (let step = 0; step < FADE_STEPS; step++) {
    context.globalAlpha = (step + 1) / FADE_STEPS;
    path(context, points.slice(step * chunk, (step + 1) * chunk + 1), toX, toY, color, 2);
  }
  context.globalAlpha = 1;
};

const draw = ({ context, width, height }: CanvasFrame, run: Run, { speed, radius, rhoFraction, show }: Params) => {
  clear(context, width, height);
  const groundY = height - GROUND_GAP;
  const s = (height - TOP_GAP - GROUND_GAP) / VIEW_METRES;
  const originX = MARGIN + radius * s;
  const toX = (x: number) => originX + x * s;
  const toY = (y: number) => groundY - y * s;
  run.spanMetres = (width - 2 * MARGIN - 2 * radius * s) / s;

  const { theta } = run;
  const rho = rhoFraction * radius;
  const [centreX, centreY] = [toX(radius * theta), toY(radius)];
  const onWheel = (distance: number, phi: number): Point => {
    const [dx, dy] = offsetFromCentre(distance, phi);

    return [centreX + dx * s, centreY - dy * s];
  };

  line(context, 0, groundY, width, groundY, palette.axis, 2);

  const trailStart = Math.max(0, theta - TRAIL_TURNS * TAU);
  const trailAngles = Array.from({ length: Math.ceil((theta - trailStart) / TRAIL_STEP) + 1 }, (_, index) => Math.min(theta, trailStart + index * TRAIL_STEP));
  drawTrail(context, trailAngles.map((angle) => pointPosition(radius, radius, angle)), toX, toY, palette.blue);
  drawTrail(context, trailAngles.map((angle) => pointPosition(radius, rho, angle)), toX, toY, palette.violet);

  context.beginPath();
  context.arc(centreX, centreY, radius * s, 0, TAU);
  context.strokeStyle = palette.grey;
  context.lineWidth = 2;
  context.stroke();
  for (let spoke = 0; spoke < SPOKES; spoke++) {
    const [rimX, rimY] = onWheel(radius, theta + (spoke * TAU) / SPOKES);
    line(context, centreX, centreY, rimX, rimY, palette.grey, 1);
  }

  if (show === 'vectors') {
    const arrowPxPerSpeed = (ARROW_RADII_PER_SPEED * radius * s) / speed;
    const velocityPoints = [
      { rho: 0, phi: theta },
      { rho: radius, phi: Math.PI },
      { rho: radius, phi: 0 },
      { rho: radius, phi: theta },
      { rho, phi: theta },
    ];
    velocityPoints.forEach((marked) => {
      const [x, y] = onWheel(marked.rho, marked.phi);
      const drawVector = ([vx, vy]: Point, color: string, alpha: number, lineWidth: number) => {
        context.globalAlpha = alpha;
        arrow(context, x, y, x + vx * arrowPxPerSpeed, y - vy * arrowPxPerSpeed, color, lineWidth);
        context.globalAlpha = 1;
      };

      drawVector(translationVelocity(speed), palette.cyan, COMPONENT_ALPHA, 1.5);
      drawVector(rotationVelocity(speed, radius, marked.rho, marked.phi), palette.orange, COMPONENT_ALPHA, 1.5);
      drawVector(pointVelocity(speed, radius, marked.rho, marked.phi), palette.yellow, 1, 2.4);
    });
  }

  const [rimX, rimY] = onWheel(radius, theta);
  const [innerX, innerY] = onWheel(rho, theta);
  ball(context, rimX, rimY, MARKER_PX, palette.blue);
  ball(context, innerX, innerY, MARKER_PX, palette.violet);
  ball(context, centreX, centreY, MARKER_PX - 1, palette.ink);
};

export const RollPointsSim = () => {
  const [params, setParams] = useState<Params>({ speed: 1.5, radius: 0.4, rhoFraction: 0.6, show: 'paths' });
  const [isPaused, setIsPaused] = useState(false);
  const run = useRef<Run>({ theta: 0, spanMetres: 2 });
  const [, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);

  const { speed, radius, rhoFraction } = params;
  const change = (patch: Partial<Params>) => setParams({ ...params, ...patch });
  const purpleSpeed = speedOf(pointVelocity(speed, radius, rhoFraction * radius, run.current.theta));
  const lines = [
    `Top of the wheel: **${fixed(2 * speed, 2)} m s⁻¹** ($2v$). Centre: **${fixed(speed, 2)} m s⁻¹** ($v$). Contact point: **0 m s⁻¹**.`,
    `Purple point at $\\rho$ = ${fixed(rhoFraction * radius, 2)} m: **${fixed(purpleSpeed, 2)} m s⁻¹**, which is $\\omega$ = ${fixed(speed / radius, 1)} rad s⁻¹ times its distance from the contact point.`,
  ];

  return (
    <div>
      <SimulationCanvas
        label="A wheel rolling along the ground with a rim point, an inner point and the centre marked, each leaving a trail, and optional velocity arrows showing the contact point at rest, the centre at v and the top at 2v"
        height={{ wide: 320, narrow: 320 }}
        isPaused={isPaused}
        onAdvance={(seconds) => {
          const next = run.current.theta + (speed / radius) * seconds;
          run.current.theta = radius * next > run.current.spanMetres ? 0 : next;
        }}
        onReadout={refresh}
        onDraw={(frame) => draw(frame, run.current, params)}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SegmentedControl label="Show" value={params.show} options={SHOW_OPTIONS} onChange={(show) => change({ show })} />
        <SliderControl label="Speed v" value={speed} text={`${fixed(speed, 1)} m s⁻¹`} min={0.5} max={3} step={0.1} onChange={(value) => change({ speed: value })} />
        <SliderControl label="Radius r" value={radius} text={`${fixed(radius, 2)} m`} min={0.2} max={0.6} step={0.01} onChange={(value) => change({ radius: value })} />
        <SliderControl label="Purple point, rho / r" value={rhoFraction} text={fixed(rhoFraction, 2)} min={0} max={1} step={0.05} onChange={(value) => change({ rhoFraction: value })} />
        <ButtonRow>
          <ActionButton label={isPaused ? 'Play' : 'Pause'} onClick={() => setIsPaused(!isPaused)} />
        </ButtonRow>
        <MechReadout lines={lines} />
      </ControlBar>
    </div>
  );
};
