import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import { useReducer, useRef, useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { drawBoundaryScene, inMedium, VIEW_HALF_HEIGHT, type Medium, type Scene } from './boundaryScene';
import { refract } from './snell';

const AIR: Medium = { name: 'air: fast', color: palette.cyan, alpha: 0.05 };
const GLASS: Medium = { name: 'glass: slow', color: palette.cyan, alpha: 0.11 };
const AIR_INDEX = 1;
const GLASS_INDEX = 1.5;
const SPEED_RATIO = AIR_INDEX / GLASS_INDEX;
const RADIANS = Math.PI / 180;
/** World units per second for the fronts in air. */
const FAST_SPEED = 1.6;
const WAVELENGTH = 2.4;
const SOURCE_SPACING = 1.4;
const LINE_REACH = 40;
const OTHER_FRONT_ALPHA = 0.7;

const AIR_FRONT = palette.orange;
const GLASS_FRONT = palette.cyan;
const GHOST = palette.muted;
const WAVELET = palette.yellow;

type Side = 'top' | 'bottom';
type Span = { readonly first: number; readonly last: number };

/** Draws the straight wavefront x sin(angle) + y cos(angle) = distance. */
const drawFront = ({ context, toX, toY }: Scene, distance: number, angle: number, color: string, width: number, dash: number[] = []) => {
  const footX = distance * Math.sin(angle);
  const footY = distance * Math.cos(angle);
  const alongX = LINE_REACH * Math.cos(angle);
  const alongY = -LINE_REACH * Math.sin(angle);
  line(context, toX(footX - alongX), toY(footY - alongY), toX(footX + alongX), toY(footY + alongY), color, width, dash);
};

/** Half circles of `radius` ahead of the front x sin(angle) + y cos(angle) = distance, from sources along the part of it on one side. */
const drawWavelets = ({ context, toX, toY, scale }: Scene, side: Side, distance: number, angle: number, radius: number) => {
  const ahead = Math.atan2(Math.cos(angle), Math.sin(angle));
  context.strokeStyle = WAVELET;
  context.fillStyle = WAVELET;
  context.lineWidth = 1.2;

  for (let along = -LINE_REACH; along <= LINE_REACH; along += SOURCE_SPACING) {
    const x = distance * Math.sin(angle) + along * Math.cos(angle);
    const y = distance * Math.cos(angle) - along * Math.sin(angle);
    const isOnSide = side === 'top' ? y < 0 : y > 0;
    if (!isOnSide) continue;

    context.beginPath();
    context.arc(toX(x), toY(y), radius * scale, ahead - Math.PI / 2, ahead + Math.PI / 2);
    context.stroke();
    context.fillRect(toX(x) - 2, toY(y) - 2, 4, 4);
  }
};

/**
 * A train of fronts one wavelength apart. Each front is at `phase` (distance travelled in air) in air and `phase` x SPEED_RATIO in glass,
 * so the two parts meet on the boundary. The front at `phase` itself is followed: it is drawn bold, with its wavelets.
 */
const drawHuygens = (scene: Scene, phase: number, span: Span, incidence: number, refraction: number) => {
  const firstFront = Math.ceil((span.first - phase) / WAVELENGTH);
  const lastFront = Math.floor((span.last - phase) / WAVELENGTH);

  for (let front = firstFront; front <= lastFront; front++) {
    const distance = phase + front * WAVELENGTH;
    const isFollowed = front === 0;
    scene.context.globalAlpha = isFollowed ? 1 : OTHER_FRONT_ALPHA;
    const width = isFollowed ? 3 : 2;
    inMedium(scene, 'top', () => drawFront(scene, distance, incidence, AIR_FRONT, width));
    inMedium(scene, 'bottom', () => drawFront(scene, distance * SPEED_RATIO, refraction, GLASS_FRONT, width));
  }
  scene.context.globalAlpha = 1;

  inMedium(scene, 'bottom', () => drawFront(scene, phase, incidence, GHOST, 2, [6, 6]));
  inMedium(scene, 'top', () => drawWavelets(scene, 'top', phase, incidence, WAVELENGTH));
  inMedium(scene, 'bottom', () => drawWavelets(scene, 'bottom', phase * SPEED_RATIO, refraction, WAVELENGTH * SPEED_RATIO));
};

/** Phases at which any part of a front is on the canvas: from the top left corner in air to the bottom right corner in glass. */
const visibleSpan = (halfWidth: number): Span => {
  const reach = halfWidth + VIEW_HALF_HEIGHT;

  return { first: -reach, last: reach / SPEED_RATIO };
};

/** Phases at which the bold front meets the boundary inside the canvas, from the left edge to the right, so both its parts stay in view. */
const crossingSpan = (halfWidth: number, incidence: number): Span => {
  const edge = halfWidth * Math.sin(incidence);

  return { first: -edge, last: edge };
};

export const HuygensLab = () => {
  const [incidence, setIncidence] = useState(40);
  const [isPaused, setIsPaused] = useState(false);
  const [, refresh] = useReducer((count: number) => count + 1, 0);
  /** Undefined until the first drawing, which starts the bold front where it meets the boundary at the left edge. */
  const phase = useRef<number>(undefined);
  const crossing = useRef<Span>({ first: 0, last: 0 });
  const refraction = refract(AIR_INDEX, GLASS_INDEX, incidence).refraction ?? 0;

  const draw = (frame: CanvasFrame) => {
    const scene = drawBoundaryScene(frame, AIR, GLASS);
    crossing.current = crossingSpan(scene.halfWidth, incidence * RADIANS);
    phase.current ??= crossing.current.first;
    drawHuygens(scene, phase.current, visibleSpan(scene.halfWidth), incidence * RADIANS, refraction * RADIANS);
  };

  const advance = (seconds: number) => {
    if (phase.current === undefined) return;

    const { first, last } = crossing.current;
    phase.current += FAST_SPEED * seconds;
    // Going back a whole number of wavelengths keeps the train of fronts in step, so it does not jump.
    const lap = Math.ceil((last - first) / WAVELENGTH) * WAVELENGTH;
    if (phase.current > last) phase.current -= lap;
  };

  const reset = () => {
    phase.current = undefined;
    refresh();
  };

  return (
    <div>
      <SimulationCanvas
        label="Straight wavefronts in air reaching glass at an angle. Every point on a wavefront sends out a wavelet ahead of it, and the wavelets join to make the next wavefront. In the glass the wavelets are smaller, so the fronts are closer together and turned towards the normal"
        height={{ wide: 340, narrow: 320 }}
        onDraw={draw}
        onAdvance={advance}
        isPaused={isPaused}
      />
      <SimLegend
        items={[
          { color: AIR_FRONT, label: 'wavefronts in air' },
          { color: GLASS_FRONT, label: 'wavefronts in glass' },
          { color: WAVELET, label: 'Huygens wavelets from the bold front' },
          { color: GHOST, label: 'where the bold front would be if it had not slowed' },
        ]}
      />
      <ControlBar>
        <SliderControl label="Angle of incidence, θ₁" value={incidence} text={`${incidence}°`} min={10} max={70} step={1} onChange={setIncidence} />
        <Button variant="outlined" size="small" aria-pressed={isPaused} onClick={() => setIsPaused(!isPaused)}>
          {isPaused ? 'Play' : 'Pause'}
        </Button>
        <Button variant="outlined" size="small" onClick={reset}>
          Reset
        </Button>
        <Readout>
          Wavelet speed in glass: <strong>{fmt(SPEED_RATIO, 2)}</strong> of the speed in air
          <br />
          Angle of refraction, θ₂: <strong>{fmt(refraction, 3)}°</strong>
        </Readout>
        <Alert severity="info">
          Every point on a wavefront sends out a wavelet ahead of it, and the wavelets join up to make the next wavefront. In the glass the wavelets grow more slowly, so the part of the front that reaches the glass first falls behind and the front swings round. <strong>Fast to slow: bend towards the normal.</strong>
        </Alert>
      </ControlBar>
    </div>
  );
};
