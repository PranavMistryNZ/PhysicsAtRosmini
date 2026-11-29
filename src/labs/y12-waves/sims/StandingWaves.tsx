import Button from '@mui/material/Button';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { drawGrip } from '../../../simulation/grip';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { clamp, dot, pointerOnCanvas, polyline } from './canvasKit';
import { HARMONICS, MAX_LENGTH_M, MIN_LENGTH_M, WAVE_SPEED, harmonic, nodeCountText, standingShare, travellingShares } from './standing';

const STEPS = 240;
const GRIP_RADIUS = 22;
const CANVAS_METRES = 2;

type StringState ={ readonly n: number; readonly length: number; readonly showTravelling: boolean };
type Layout = { readonly left: number; readonly pixelsPerMetre: number; readonly centreY: number; readonly endX: number };

const curve = (length: number, left: number, pixelsPerMetre: number, y: (x: number) => number): [number, number][] =>
  Array.from({ length: STEPS + 1 }, (_, i) => {
    const x = (length * i) / STEPS;

    return [left + x * pixelsPerMetre, y(x)];
  });

const drawString = ({ context, width, height }: CanvasFrame, string: StringState, seconds: number, layout: { current: Layout | undefined }) => {
  clear(context, width, height);
  const { n, length } = string;
  const left = width * 0.08;
  const pixelsPerMetre = (width * 0.84) / CANVAS_METRES;
  const centreY = height / 2;
  const swing = height * 0.22;
  const endX = left + length * pixelsPerMetre;
  layout.current = { left, pixelsPerMetre, centreY, endX };

  context.fillStyle = palette.axis;
  context.fillRect(left - 12, centreY - 44, 6, 88);
  context.fillRect(endX + 6, centreY - 44, 6, 88);

  const envelope = (sign: number) => curve(length, left, pixelsPerMetre, (x) => centreY + sign * swing * Math.sin((n * Math.PI * x) / length));
  context.setLineDash([4, 5]);
  polyline(context, [...envelope(-1), ...envelope(1).reverse()], palette.muted, 1);
  context.setLineDash([]);

  if (string.showTravelling) {
    context.globalAlpha = 0.6;
    polyline(context, curve(length, left, pixelsPerMetre, (x) => centreY - swing * travellingShares(n, length, x, seconds).forward), palette.yellow, 1.4);
    polyline(context, curve(length, left, pixelsPerMetre, (x) => centreY - swing * travellingShares(n, length, x, seconds).backward), palette.cyan, 1.4);
    context.globalAlpha = 1;
  }
  polyline(context, curve(length, left, pixelsPerMetre, (x) => centreY + swing * standingShare(n, length, x, seconds)), palette.orange, 3);

  for (let m = 0; m <= n; m++) dot(context, left + ((m * length) / n) * pixelsPerMetre, centreY, 4, palette.ink);
  for (let m = 0; m < n; m++) drawRichText(context, 'A', left + (((m + 0.5) * length) / n) * pixelsPerMetre, centreY - swing - 8, palette.orange, 11, 'center');
  drawRichText(context, 'nodes ● stay still · antinodes A have the largest swing', 12, height - 10, palette.muted, 9);
  drawGrip(context, endX, centreY);
  drawRichText(context, 'drag the end ● to change the length', endX, centreY + swing + 26, palette.muted, 9, 'center');
};

export const StandingWaves = () => {
  const [string, setString] = useState<StringState>({ n: 2, length: 1.2, showTravelling: false });
  const seconds = useRef(0);
  const layout = useRef<Layout>(undefined);
  const isDragging = useRef(false);
  const { frequency, wavelength } = harmonic(string.n, string.length);
  const update = (change: Partial<StringState>) => setString({ ...string, ...change });

  const startDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    const [x, y] = pointerOnCanvas(event);
    if (!layout.current || Math.hypot(x - layout.current.endX, y - layout.current.centreY) > GRIP_RADIUS) return;

    isDragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const drag = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!isDragging.current || !layout.current) return;

    const [x] = pointerOnCanvas(event);
    update({ length: Math.round(clamp((x - layout.current.left) / layout.current.pixelsPerMetre, MIN_LENGTH_M, MAX_LENGTH_M) * 20) / 20 });
  };

  const endDrag = () => (isDragging.current = false);

  return (
    <div>
      <ToggleButtonGroup exclusive size="small" value={string.n} aria-label="Harmonic" onChange={(_, n: number | null) => n && update({ n })}>
        {HARMONICS.map((n) => (
          <ToggleButton key={n} value={n}>{`n = ${n}`}</ToggleButton>
        ))}
      </ToggleButtonGroup>
      <SimulationCanvas
        label="A string fixed at both ends vibrating in a standing wave pattern with nodes and antinodes"
        height={{ wide: 320, narrow: 240 }}
        onAdvance={(delta) => (seconds.current += delta)}
        onDraw={(frame) => drawString(frame, string, seconds.current, layout)}
        onPointerDown={startDrag}
        onPointerMove={drag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      />
      <ControlBar>
        <SliderControl label="Length of the string, L" value={string.length} text={`${fmt(string.length, 2)} m`} min={MIN_LENGTH_M} max={MAX_LENGTH_M} step={0.05} onChange={(length) => update({ length })} />
        <Button variant="outlined" size="small" aria-pressed={string.showTravelling} onClick={() => update({ showTravelling: !string.showTravelling })}>
          Show the two travelling waves
        </Button>
        <Readout>
          <MathText>{'Frequency, $f_{n}$:'}</MathText> <strong>{fmt(frequency, 3)} Hz</strong>
          <br />
          <MathText>{'Wavelength, $\\lambda = \\frac{2L}{n}$:'}</MathText> <strong>{fmt(wavelength, 3)} m</strong>
          <br />
          Nodes and antinodes: <strong>{nodeCountText(string.n)}</strong>
          <p>
            <MathText>{`Only certain frequencies make a standing wave: $f_{n} = \\frac{n\\,v}{2L}$. Here $v = ${WAVE_SPEED}\\,\\mathrm{m\\,s^{-1}}$ and the harmonic is n = ${string.n}. The wavelength is $\\lambda = \\frac{2L}{n}$, so the string always fits a whole number of half-wavelengths between its fixed ends. Nodes are spaced $\\frac{\\lambda}{2}$ apart.`}</MathText>
          </p>
        </Readout>
      </ControlBar>
    </div>
  );
};
