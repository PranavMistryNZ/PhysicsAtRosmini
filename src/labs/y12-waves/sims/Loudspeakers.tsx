import Alert from '@mui/material/Alert';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { useMemo, useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { fixed, fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { dot, hexToRgb, mixRgb, polyline } from './canvasKit';
import {
  GRID_X,
  GRID_Y,
  LISTENER_MAX_X_M,
  LISTENER_MIN_Y_M,
  ROOM_DEPTH_M,
  ROOM_WIDTH_M,
  SPEAKER_Y_M,
  cellIntensity,
  distanceGrids,
  listenerReading,
  listenerVerdict,
  loudness,
  speakerPositions,
} from './loudspeakersMaths';

type View = 'live' | 'avg';
type Room = { readonly view: View; readonly flip: 0 | 1; readonly frequency: number; readonly separation: number; readonly x: number; readonly y: number };

const BACKGROUND = hexToRgb(palette.background);
const SOUND = hexToRgb(palette.cyan);
const GRAPH_HEIGHT = 96;
const GRAPH_STEPS = 400;
const WALK_MARGIN_M = 0.3;
const SPEAKER_COLORS = [palette.yellow, palette.green] as const;

const signed = (value: number) => `${value > 0 ? '+' : ''}${fixed(value, 2)} m`;

/** Where the room sits in the canvas: metres to pixels, centred sideways, with the graph below. */
const layoutOf = (width: number, height: number) => {
  const scale = Math.min(width / ROOM_WIDTH_M, (height - GRAPH_HEIGHT) / ROOM_DEPTH_M);

  return { scale, left: (width - scale * ROOM_WIDTH_M) / 2 };
};

const drawRoom = ({ context, width, height }: CanvasFrame, room: Room, grids: ReturnType<typeof distanceGrids>, seconds: number, buffer: { canvas: HTMLCanvasElement; image: ImageData }) => {
  clear(context, width, height);
  const { scale, left } = layoutOf(width, height);
  const roomHeight = ROOM_DEPTH_M * scale;
  const toX = (x: number) => left + (x + ROOM_WIDTH_M / 2) * scale;
  const toY = (y: number) => y * scale;
  const isAverage = room.view === 'avg';
  const omegaT = 2 * Math.PI * 0.8 * seconds;

  for (let cell = 0; cell < GRID_X * GRID_Y; cell++) {
    const intensity = cellIntensity(grids.r1[cell] ?? 0, grids.r2[cell] ?? 0, room.frequency, omegaT, room.flip, isAverage);
    const [r, g, b] = mixRgb(BACKGROUND, SOUND, intensity);
    buffer.image.data.set([r, g, b, 255], cell * 4);
  }
  buffer.canvas.getContext('2d')?.putImageData(buffer.image, 0, 0);
  context.imageSmoothingEnabled = true;
  context.drawImage(buffer.canvas, left, 0, scale * ROOM_WIDTH_M, roomHeight);
  context.fillStyle = palette.background;
  context.fillRect(left, 0, scale * ROOM_WIDTH_M, toY(SPEAKER_Y_M) + 2);

  line(context, toX(-LISTENER_MAX_X_M), toY(room.y), toX(LISTENER_MAX_X_M), toY(room.y), palette.ink, 1.2, [6, 5]);
  const speakers = speakerPositions(room.separation);
  speakers.forEach(([x, y], index) => {
    line(context, toX(x), toY(y), toX(room.x), toY(room.y), SPEAKER_COLORS[index] ?? palette.ink, 1.8, [6, 5]);
  });
  speakers.forEach(([x, y], index) => {
    context.fillStyle = SPEAKER_COLORS[index] ?? palette.ink;
    context.fillRect(toX(x) - 11, toY(y) - 14, 22, 16);
    drawRichText(context, `S${index + 1}`, toX(x), toY(y) - 18, palette.ink, 11, 'center');
  });
  dot(context, toX(room.x), toY(room.y), 7, palette.orange);
  drawRichText(context, 'P', toX(room.x) + (room.x > 3 ? -12 : 12), toY(room.y) - 9, palette.ink, 13, room.x > 3 ? 'right' : 'left');

  const scaleY = toY(SPEAKER_Y_M) + 20;
  line(context, left + scale * ROOM_WIDTH_M - 12 - scale, scaleY, left + scale * ROOM_WIDTH_M - 12, scaleY, palette.ink, 2);
  drawRichText(context, '1 m', left + scale * ROOM_WIDTH_M - 12 - scale / 2, scaleY - 6, palette.ink, 11, 'center');
  drawRichText(context, 'top view', left + 10, toY(SPEAKER_Y_M) - 4, palette.muted, 10);
  drawRichText(context, isAverage ? 'bright = loud · dark = quiet' : 'bright = compression · dark = rarefaction', left + 10, roomHeight - 12, palette.ink, 11);

  const graphTop = roomHeight + 18;
  const graphBottom = height - 22;
  drawRichText(context, 'loudness along the dashed line (higher = louder)', left + 10, roomHeight + 13, palette.muted, 11);
  line(context, toX(-LISTENER_MAX_X_M), graphBottom, toX(LISTENER_MAX_X_M), graphBottom, palette.axis, 1);
  const curve = Array.from({ length: GRAPH_STEPS + 1 }, (_, j): [number, number] => {
    const x = -LISTENER_MAX_X_M + ((2 * LISTENER_MAX_X_M) * j) / GRAPH_STEPS;

    return [toX(x), graphBottom - (graphBottom - graphTop - 4) * loudness(x, room.y, room.separation, room.frequency, room.flip)];
  });
  polyline(context, curve, palette.cyan, 2.2);
  line(context, toX(room.x), graphTop, toX(room.x), graphBottom, palette.orange, 1.5);
  drawRichText(context, '−4 m', toX(-LISTENER_MAX_X_M), height - 8, palette.muted, 10);
  drawRichText(context, '0', toX(0), height - 8, palette.muted, 10, 'center');
  drawRichText(context, '+4 m', toX(LISTENER_MAX_X_M), height - 8, palette.muted, 10, 'right');
};

export const Loudspeakers = () => {
  const [room, setRoom] = useState<Room>({ view: 'live', flip: 0, frequency: 340, separation: 2, x: 0, y: 3.8 });
  const seconds = useRef(0);
  const grids = useMemo(() => distanceGrids(room.separation), [room.separation]);
  const buffer = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = GRID_X;
    canvas.height = GRID_Y;

    return { canvas, image: new ImageData(GRID_X, GRID_Y) };
  }, []);
  const update = (change: Partial<Room>) => setRoom({ ...room, ...change });
  const reading = listenerReading(room.x, room.y, room.separation, room.frequency);
  const verdict = listenerVerdict(reading.wavelengths, room.flip);

  const placeListener = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const { scale, left } = layoutOf(box.width, box.height);
    const x = (event.clientX - box.left - left) / scale - ROOM_WIDTH_M / 2;
    const y = (event.clientY - box.top) / scale;
    if (y > ROOM_DEPTH_M || y < LISTENER_MIN_Y_M || Math.abs(x) > LISTENER_MAX_X_M) return;

    update({ x: Number(x.toFixed(2)), y });
  };

  return (
    <div>
      <ToggleButtonGroup exclusive size="small" value={room.view} aria-label="View" onChange={(_, view: View | null) => view && update({ view })} sx={{ mr: 1 }}>
        <ToggleButton value="live">Sound waves moving</ToggleButton>
        <ToggleButton value="avg">Loud and quiet regions</ToggleButton>
      </ToggleButtonGroup>
      <ToggleButtonGroup exclusive size="small" value={room.flip} aria-label="Wiring" onChange={(_, flip: 0 | 1 | null) => flip != null && update({ flip })}>
        <ToggleButton value={0}>S2 wired normally</ToggleButton>
        <ToggleButton value={1}>S2 wires swapped</ToggleButton>
      </ToggleButtonGroup>
      <SimulationCanvas
        label="Top view of two loudspeakers in a room"
        height={{ wide: 460, narrow: 340 }}
        onAdvance={(delta) => (seconds.current += delta)}
        onDraw={(frame) => drawRoom(frame, room, grids, seconds.current, buffer)}
        onPointerDown={placeListener}
      />
      <ControlBar>
        <SliderControl label="Frequency, f" value={room.frequency} text={`${fixed(room.frequency, 0)} Hz`} min={170} max={850} step={5} onChange={(frequency) => update({ frequency })} />
        <SliderControl label="Speaker distance" value={room.separation} text={`${fixed(room.separation, 1)} m`} min={0.6} max={3.5} step={0.1} onChange={(separation) => update({ separation })} />
        <SliderControl label="Listener position" value={room.x} text={signed(room.x)} min={-LISTENER_MAX_X_M} max={LISTENER_MAX_X_M} step={0.02} onChange={(x) => update({ x })} />
        <Readout>
          Tap or click the room to move P. Wavelength: <strong>{fmt(reading.wavelength)} m</strong>
          <br />
          S1P: <strong>{fixed(reading.d1, 2)} m</strong>, S2P: <strong>{fixed(reading.d2, 2)} m</strong>
          <br />
          Path difference: <strong>{`${fixed(reading.pathDifference, 2)} m = ${fixed(reading.wavelengths, 2)}λ`}</strong>
        </Readout>
        <Alert severity={verdict.severity}>{verdict.text}</Alert>
      </ControlBar>
    </div>
  );
};
