import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import { useRef, useState, type PointerEvent } from 'react';
import { arrow, clear } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { ORBITALS, sampleOrbital, type Orbital, type OrbitalName, type Vec3 } from './orbitals';

const VIEW_RADIUS = 9;
const DRAG_RADIANS_PER_PIXEL = 0.01;
const MAX_TILT = 1.5;
const DOT_SIZE = 2;
const LEVEL_RGB: Record<Orbital['level'], string> = { 1: '120,217,247', 2: '240,166,106', 3: '197,162,255' };
const AXES = [
  { direction: [1, 0, 0], name: 'x', color: '#ff7b7b' },
  { direction: [0, 1, 0], name: 'y', color: '#ffd166' },
  { direction: [0, 0, 1], name: 'z', color: '#9be564' },
] as const;
const ZERO_WIDTH = '​';

type Rotation = { readonly turn: number; readonly tilt: number };

const INITIAL_ROTATION: Rotation = { turn: 0.5, tilt: 0.32 };
const INITIAL_SHOWN: readonly OrbitalName[] = ['1s', '2p'];

/** Turns a point about the vertical axis, then tilts it. Returns the screen offset and the depth. */
const project = ([x, y, z]: Vec3, { turn, tilt }: Rotation) => {
  const turnedX = x * Math.cos(turn) + z * Math.sin(turn);
  const turnedZ = -x * Math.sin(turn) + z * Math.cos(turn);

  return { x: turnedX, y: y * Math.cos(tilt) - turnedZ * Math.sin(tilt), depth: y * Math.sin(tilt) + turnedZ * Math.cos(tilt) };
};

const labelFor = (shown: readonly OrbitalName[]) =>
  `Three-dimensional cloud of dots showing where the hydrogen electron is likely to be. Orbitals shown: ${shown.length ? shown.join(', ') : 'none'}. Colour shows the energy level. Drag to turn the cloud.`;

export const ElectronClouds = () => {
  const [shown, setShown] = useState<readonly OrbitalName[]>(INITIAL_SHOWN);
  const [rotation, setRotation] = useState(INITIAL_ROTATION);
  const dots = useRef(new Map<OrbitalName, readonly Vec3[]>());
  const drag = useRef<{ x: number; y: number } | undefined>(undefined);

  const dotsOf = (orbital: Orbital) => {
    const cached = dots.current.get(orbital.name);
    if (cached) return cached;

    const sampled = sampleOrbital(orbital, Math.random);
    dots.current.set(orbital.name, sampled);

    return sampled;
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);

    const centreX = width / 2;
    const centreY = height / 2;
    const scale = Math.min(width, height) / (2 * VIEW_RADIUS + 4);

    ORBITALS.filter(({ name }) => shown.includes(name)).forEach((orbital) => {
      dotsOf(orbital).forEach((dot) => {
        const { x, y, depth } = project(dot, rotation);
        const alpha = 0.35 + (0.45 * (depth + VIEW_RADIUS)) / (2 * VIEW_RADIUS);

        context.fillStyle = `rgba(${LEVEL_RGB[orbital.level]},${alpha.toFixed(2)})`;
        context.fillRect(centreX + x * scale, centreY - y * scale, DOT_SIZE, DOT_SIZE);
      });
    });

    const origin = project([0, 0, 0], rotation);
    AXES.forEach(({ direction, name, color }) => {
      const tip = project([direction[0] * (VIEW_RADIUS - 1), direction[1] * (VIEW_RADIUS - 1), direction[2] * (VIEW_RADIUS - 1)], rotation);
      const endX = centreX + tip.x * scale;
      const endY = centreY - tip.y * scale;

      arrow(context, centreX + origin.x * scale, centreY - origin.y * scale, endX, endY, color, 2, 8);
      drawRichText(context, name, endX + 6, endY - 4, color, 13);
    });

    context.fillStyle = palette.orange;
    context.beginPath();
    context.arc(centreX, centreY, 3, 0, 7);
    context.fill();

    drawRichText(context, `${ZERO_WIDTH}dots = probability; colour = energy level (cyan n=1, orange n=2, violet n=3)`, 8, 16, palette.ink, 10);
    drawRichText(context, `${ZERO_WIDTH}${shown.length ? `shown: ${ORBITALS.filter(({ name }) => shown.includes(name)).map(({ name }) => name).join(' ')}` : 'tick an orbital above'}`, 8, height - 10, palette.muted, 10);
  };

  const startDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    drag.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const moveDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    const from = drag.current;
    if (!from) return;

    drag.current = { x: event.clientX, y: event.clientY };
    setRotation(({ turn, tilt }) => ({
      turn: turn + (event.clientX - from.x) * DRAG_RADIANS_PER_PIXEL,
      tilt: Math.max(-MAX_TILT, Math.min(MAX_TILT, tilt + (event.clientY - from.y) * DRAG_RADIANS_PER_PIXEL)),
    }));
  };

  const endDrag = () => {
    drag.current = undefined;
  };

  const toggle = (name: OrbitalName, isOn: boolean) => setShown((current) => (isOn ? [...current, name] : current.filter((candidate) => candidate !== name)));

  return (
    <div>
      <SimulationCanvas label={labelFor(shown)} height={{ wide: 340, narrow: 300 }} onDraw={draw} onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} />
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '0 10px', mt: 0.75 }}>
        {ORBITALS.map(({ name }) => (
          <FormControlLabel
            key={name}
            label={name}
            control={<Checkbox size="small" checked={shown.includes(name)} onChange={(event) => toggle(name, event.target.checked)} />}
            sx={{ '& .MuiFormControlLabel-label': { fontSize: 13 } }}
          />
        ))}
      </Box>
    </div>
  );
};
