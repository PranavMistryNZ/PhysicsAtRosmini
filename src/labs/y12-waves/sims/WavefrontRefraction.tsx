import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { drawGrip } from '../../../simulation/grip';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { pointerOnCanvas } from './canvasKit';
import { DEEP_SPEED, MAX_ANGLE_DEG, angleFromDrag, wavefrontRefraction } from './wavefrontRefractionMaths';

const GRIP_RADIUS = 22;
const SHALLOW_TINT = `${palette.cyan}22`;
const DEEP_TINT = `${palette.blue}14`;
const NOTE_SLOWER = 'The frequency is the same in both regions (the source sets it). The speed drops in shallow water, so the wavelength drops too, since $v = f\\lambda$. The wave bends towards the normal. Check the ratio: $\\frac{\\sin\\theta_1}{\\sin\\theta_2} = \\frac{v_1}{v_2}$.';
const NOTE_SAME = 'The shallow speed equals the deep speed, so the wave does not change direction at all.';

type Settings = { readonly angle: number; readonly share: number; readonly frequency: number };
type Handle = { readonly ox: number; readonly oy: number; readonly hx: number; readonly hy: number };

const degrees = (radians: number) => Math.round((radians * 180) / Math.PI);

/** Straight crests perpendicular to `direction`, spaced `spacing` apart along it. */
const crests = (context: CanvasRenderingContext2D, ox: number, oy: number, direction: readonly [number, number], spacing: number, reach: number, color: string) => {
  const [dx, dy] = direction;
  const count = Math.ceil(reach / spacing) + 1;
  context.strokeStyle = color;
  context.lineWidth = 2.2;
  context.setLineDash([]);
  context.beginPath();
  for (let i = -count; i <= count; i++) {
    const cx = ox + i * spacing * dx;
    const cy = oy + i * spacing * dy;
    context.moveTo(cx - dy * reach, cy + dx * reach);
    context.lineTo(cx + dy * reach, cy - dx * reach);
  }
  context.stroke();
};

const clipped = (context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, draw: () => void) => {
  context.save();
  context.beginPath();
  context.rect(x, y, width, height);
  context.clip();
  draw();
  context.restore();
};

const drawLab = ({ context, width, height }: CanvasFrame, settings: Settings, handle: { current: Handle | undefined }) => {
  clear(context, width, height);
  const { theta1, theta2, deepWavelength, shallowWavelength } = wavefrontRefraction(settings.angle, settings.share, settings.frequency);
  const ox = width / 2;
  const oy = height / 2;
  const reach = Math.hypot(width, height) * 1.2;
  const pixelsPerMetre = height / 2 / DEEP_SPEED;
  const incoming: [number, number] = [Math.sin(theta1), Math.cos(theta1)];
  const refracted: [number, number] | undefined = theta2 === undefined ? undefined : [Math.sin(theta2), Math.cos(theta2)];

  context.fillStyle = DEEP_TINT;
  context.fillRect(0, 0, width, oy);
  context.fillStyle = SHALLOW_TINT;
  context.fillRect(0, oy, width, height - oy);
  clipped(context, 0, 0, width, oy, () => crests(context, ox, oy, incoming, deepWavelength * pixelsPerMetre, reach, palette.yellow));
  if (refracted) clipped(context, 0, oy, width, height - oy, () => crests(context, ox, oy, refracted, shallowWavelength * pixelsPerMetre, reach, palette.cyan));

  line(context, 0, oy, width, oy, palette.axis, 2);
  line(context, ox, 0, ox, height, palette.muted, 1.2, [6, 5]);
  const hx = ox - 0.3 * height * Math.sin(theta1);
  const hy = oy - 0.3 * height * Math.cos(theta1);
  arrow(context, hx, hy, ox + incoming[0] * 0.12 * height, oy + incoming[1] * 0.12 * height, palette.orange, 2.5, 10);
  if (refracted) arrow(context, ox, oy, ox + refracted[0] * 0.3 * height, oy + refracted[1] * 0.3 * height, palette.orange, 2.5, 10);
  drawGrip(context, hx, hy);
  handle.current = { ox, oy, hx, hy };

  drawRichText(context, 'DEEP WATER · speed v₁', 12, 20, palette.muted, 11);
  drawRichText(context, 'SHALLOW WATER · speed v₂', 12, height - 30, palette.muted, 11);
  drawRichText(context, 'normal', ox + 6, 16, palette.muted, 9);
  drawRichText(context, `θ₁ = ${degrees(theta1)}°`, ox - 12, oy - 18, palette.orange, 12, 'right');
  if (theta2 !== undefined) drawRichText(context, `θ₂ = ${degrees(theta2)}°`, ox - 12, oy + 30, palette.orange, 12, 'right');
  drawRichText(context, 'drag the ● along the incoming ray to change the angle', 12, height - 10, palette.muted, 9);
};

export const WavefrontRefraction = () => {
  const [settings, setSettings] = useState<Settings>({ angle: 30, share: 0.6, frequency: 2 });
  const handle = useRef<Handle>(undefined);
  const isDragging = useRef(false);
  const { theta1, theta2, deepWavelength, shallowWavelength, shallowSpeed } = wavefrontRefraction(settings.angle, settings.share, settings.frequency);
  const update = (change: Partial<Settings>) => setSettings({ ...settings, ...change });

  const startDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    const [x, y] = pointerOnCanvas(event);
    if (!handle.current || Math.hypot(x - handle.current.hx, y - handle.current.hy) > GRIP_RADIUS) return;

    isDragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const drag = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!isDragging.current || !handle.current) return;

    const [x, y] = pointerOnCanvas(event);
    update({ angle: angleFromDrag(x - handle.current.ox, handle.current.oy - y) });
  };

  const endDrag = () => (isDragging.current = false);

  return (
    <div>
      <SimulationCanvas
        label="Water wavefronts crossing from deep water into shallow water, with the incoming and refracted rays"
        height={{ wide: 400, narrow: 300 }}
        onDraw={(frame) => drawLab(frame, settings, handle)}
        onPointerDown={startDrag}
        onPointerMove={drag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      />
      <ControlBar>
        <SliderControl label="Angle of incidence, θ₁" value={settings.angle} text={`${settings.angle}°`} min={-MAX_ANGLE_DEG} max={MAX_ANGLE_DEG} step={1} onChange={(angle) => update({ angle })} />
        <SliderControl label="Shallow-water speed, v₂ (as a share of v₁)" value={settings.share * 100} text={`${fmt(settings.share, 2)} × v₁`} min={30} max={100} step={5} onChange={(percent) => update({ share: percent / 100 })} />
        <SliderControl label="Frequency, f" value={settings.frequency} text={`${settings.frequency} Hz`} min={1} max={3} step={1} onChange={(frequency) => update({ frequency })} />
        <Readout>
          Angle in deep water, θ₁: <strong>{degrees(theta1)}°</strong>
          <br />
          Angle in shallow water, θ₂: <strong>{theta2 === undefined ? '–' : `${degrees(theta2)}°`}</strong>
          <br />
          Wavelength in deep water: <strong>{fmt(deepWavelength, 3)} m</strong>
          <br />
          Wavelength in shallow water: <strong>{fmt(shallowWavelength, 3)} m</strong>
          <br />
          Speed in shallow water: <strong>{fmt(shallowSpeed, 2)} m s⁻¹</strong>
          <p>
            <MathText>{shallowSpeed < DEEP_SPEED ? NOTE_SLOWER : NOTE_SAME}</MathText>
          </p>
        </Readout>
      </ControlBar>
    </div>
  );
};
