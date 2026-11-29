import Alert from '@mui/material/Alert';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useMemo, useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { fixed, fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { dot, hexToRgb, mixRgb } from './canvasKit';
import {
  BARRIER_X_CM,
  GRID_X,
  GRID_Y,
  TANK_HEIGHT_CM,
  TANK_WIDTH_CM,
  cellBrightness,
  gapField,
  probePoint,
  spreadingLabel,
  twoSourceField,
  twoSourcePositions,
  type Point,
  type RippleField,
} from './rippleTankMaths';

type Mode = 'gap' | 'two';
type View = 'live' | 'avg';

const BACKGROUND = hexToRgb(palette.background);
const CREST = hexToRgb(palette.cyan);
const WALL = hexToRgb(palette.muted);
const SCALE_BAR_CM = 5;
const GAP_TIP = 'Make the gap about the same as the wavelength: the waves spread out in semicircles. Make it several wavelengths wide: they go almost straight through.';
const TWO_TIP = 'Choose Average to see the nodal lines. Shorten the wavelength or move the sources apart: the lines crowd closer together.';

type Tank = { readonly mode: Mode; readonly view: View; readonly wavelength: number; readonly gap: number; readonly separation: number; readonly probe: Point | undefined };

const fieldImage = (field: RippleField, seconds: number, isAverage: boolean, image: ImageData) => {
  const omegaT = 2 * Math.PI * seconds;
  const { data } = image;

  for (let cell = 0; cell < GRID_X * GRID_Y; cell++) {
    const isWall = field.wall[cell] === 1;
    const brightness = isWall ? 0 : cellBrightness(field, cell, omegaT, isAverage);
    const [r, g, b] = isWall ? WALL : mixRgb(BACKGROUND, CREST, brightness);
    data[cell * 4] = r;
    data[cell * 4 + 1] = g;
    data[cell * 4 + 2] = b;
    data[cell * 4 + 3] = 255;
  }
};

const drawTank = ({ context, width, height }: CanvasFrame, tank: Tank, field: RippleField, seconds: number, buffer: { canvas: HTMLCanvasElement; image: ImageData }) => {
  clear(context, width, height);
  const scale = Math.min(width / TANK_WIDTH_CM, height / TANK_HEIGHT_CM);
  const offsetX = (width - scale * TANK_WIDTH_CM) / 2;
  const toX = (cm: number) => offsetX + cm * scale;
  const toY = (cm: number) => cm * scale;

  fieldImage(field, seconds, tank.view === 'avg', buffer.image);
  buffer.canvas.getContext('2d')?.putImageData(buffer.image, 0, 0);
  context.imageSmoothingEnabled = true;
  context.drawImage(buffer.canvas, offsetX, 0, scale * TANK_WIDTH_CM, scale * TANK_HEIGHT_CM);

  const barRight = width - 14;
  line(context, barRight - SCALE_BAR_CM * scale, height - 14, barRight, height - 14, palette.ink, 2);
  drawRichText(context, '5 cm', barRight - (SCALE_BAR_CM * scale) / 2, height - 20, palette.ink, 11, 'center');
  drawRichText(context, `λ = ${fixed(tank.wavelength, 1)} cm`, offsetX + 6, height - 12, palette.ink, 11);

  if (tank.mode === 'gap') {
    const gapX = toX(BARRIER_X_CM + 0.9);
    const top = toY(TANK_HEIGHT_CM / 2 - tank.gap / 2);
    drawRichText(context, 'straight waves in →', offsetX + 6, 32, palette.ink, 11);
    line(context, gapX, top, gapX, toY(TANK_HEIGHT_CM / 2 + tank.gap / 2), palette.yellow, 1.5);
    drawRichText(context, `gap ${fixed(tank.gap, 1)} cm`, gapX + 5, top - 6, palette.yellow, 11);
    return;
  }

  const sources = twoSourcePositions(tank.separation);
  sources.forEach(([x, y], index) => {
    dot(context, toX(x), toY(y), 6, palette.orange);
    drawRichText(context, `S${index + 1}`, toX(x) - 12, toY(y) + 4, palette.ink, 12, 'right');
  });

  if (!tank.probe) return;
  const [probeX, probeY] = tank.probe;
  sources.forEach(([x, y], index) => line(context, toX(x), toY(y), toX(probeX), toY(probeY), index ? palette.green : palette.yellow, 1.5, [5, 4]));
  dot(context, toX(probeX), toY(probeY), 5, palette.ink);
  drawRichText(context, 'P', toX(probeX) + 8, toY(probeY) - 6, palette.ink, 13);
};

const ProbeVerdict = ({ tank }: { tank: Tank }) => {
  if (!tank.probe) return <Alert severity="info">Place P to test it.</Alert>;

  const { kind, wavelengths } = probePoint(tank.probe, tank.separation, tank.wavelength);
  const whole = Math.round(wavelengths);
  if (kind === 'antinodal') return <Alert severity="success">{`About ${whole} whole wavelength${whole === 1 ? '' : 's'}: the waves arrive in step and reinforce. P is on an antinodal line.`}</Alert>;
  if (kind === 'nodal') return <Alert severity="error">{`About ${Math.floor(wavelengths)}½ wavelengths: a crest meets a trough and they cancel. P is on a nodal line.`}</Alert>;

  return <Alert severity="info">Neither a whole nor a half number of wavelengths: partly reinforcing. P is between the lines.</Alert>;
};

export const RippleTank = () => {
  const [tank, setTank] = useState<Tank>({ mode: 'gap', view: 'live', wavelength: 1.5, gap: 2, separation: 4, probe: undefined });
  const seconds = useRef(0);
  const buffer = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = GRID_X;
    canvas.height = GRID_Y;

    return { canvas, image: new ImageData(GRID_X, GRID_Y) };
  }, []);
  const field = useMemo(() => (tank.mode === 'gap' ? gapField(tank.wavelength, tank.gap) : twoSourceField(tank.wavelength, tank.separation)), [tank.mode, tank.wavelength, tank.gap, tank.separation]);
  const update = (change: Partial<Tank>) => setTank({ ...tank, ...change });
  const ratio = tank.gap / tank.wavelength;
  const probe = tank.probe && tank.mode === 'two' ? probePoint(tank.probe, tank.separation, tank.wavelength) : undefined;

  const placeProbe = (event: PointerEvent<HTMLCanvasElement>) => {
    if (tank.mode !== 'two') return;

    const box = event.currentTarget.getBoundingClientRect();
    const scale = Math.min(box.width / TANK_WIDTH_CM, box.height / TANK_HEIGHT_CM);
    const x = (event.clientX - box.left - (box.width - scale * TANK_WIDTH_CM) / 2) / scale;
    const y = (event.clientY - box.top) / scale;
    if (x < 0 || y < 0 || x > TANK_WIDTH_CM || y > TANK_HEIGHT_CM) return;

    update({ probe: [x, y] });
  };

  return (
    <div>
      <ToggleButtonGroup exclusive size="small" value={tank.mode} aria-label="Experiment" onChange={(_, mode: Mode | null) => mode && update({ mode, probe: undefined })} sx={{ mr: 1 }}>
        <ToggleButton value="gap">Single gap · diffraction</ToggleButton>
        <ToggleButton value="two">Two sources · interference</ToggleButton>
      </ToggleButtonGroup>
      <ToggleButtonGroup exclusive size="small" value={tank.view} aria-label="View" onChange={(_, view: View | null) => view && update({ view })}>
        <ToggleButton value="live">Waves moving</ToggleButton>
        <ToggleButton value="avg">Average (shows nodal lines)</ToggleButton>
      </ToggleButtonGroup>
      <SimulationCanvas
        label="Top view of a ripple tank"
        height={{ wide: 420, narrow: 260 }}
        onAdvance={(delta) => (seconds.current += delta)}
        onDraw={(frame) => drawTank(frame, tank, field, seconds.current, buffer)}
        onPointerDown={placeProbe}
      />
      <ControlBar>
        <SliderControl label="Wavelength, λ" value={tank.wavelength} text={`${fixed(tank.wavelength, 1)} cm`} min={0.6} max={3} step={0.1} onChange={(wavelength) => update({ wavelength })} />
        {tank.mode === 'gap' ? (
          <SliderControl label="Gap width" value={tank.gap} text={`${fixed(tank.gap, 1)} cm`} min={0.6} max={8} step={0.1} onChange={(gap) => update({ gap })} />
        ) : (
          <SliderControl label="Distance between sources" value={tank.separation} text={`${fixed(tank.separation, 1)} cm`} min={1.5} max={8} step={0.1} onChange={(separation) => update({ separation })} />
        )}
        <Typography variant="body2" sx={{ color: 'text.secondary', gridColumn: '1 / -1' }}>
          {tank.mode === 'gap' ? GAP_TIP : TWO_TIP}
        </Typography>
        <Readout>
          {tank.mode === 'gap' ? (
            <>
              Gap ÷ wavelength: <strong>{fmt(ratio, 2)}</strong>
              <br />
              Spreading: <strong>{spreadingLabel(ratio)}</strong>
            </>
          ) : (
            <>
              Tap or click anywhere in the tank to place point P.
              <br />
              <MathText>{'$S_{1}P$:'}</MathText> <strong>{probe ? `${fmt(probe.d1)} cm` : '–'}</strong>
              <br />
              <MathText>{'$S_{2}P$:'}</MathText> <strong>{probe ? `${fmt(probe.d2)} cm` : '–'}</strong>
              <br />
              Path difference: <strong>{probe ? `${fmt(probe.pathDifference)} cm = ${fmt(probe.wavelengths, 2)}λ` : '–'}</strong>
              <ProbeVerdict tank={tank} />
            </>
          )}
        </Readout>
      </ControlBar>
    </div>
  );
};
