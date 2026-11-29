import Alert from '@mui/material/Alert';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { useRef, useState } from 'react';
import { ControlBar, Readout } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { hexToRgb } from './canvasKit';
import { BANDS, LIGHT_COLORS, bandLabel, bandSpacing, screenBrightness, slitReading } from './twoSlitsMaths';

const REFERENCE_FRONT_PX = 15;
const REFERENCE_NM = 532;
const FRONT_SPEED_PX = 30;
const SCREEN_DARK = '#05070d';

const drawSlits = ({ context, width, height }: CanvasFrame, nm: number, hex: string, band: number, seconds: number) => {
  clear(context, width, height);
  const isNarrow = width < NARROW_WIDTH_PX;
  const centre = height / 2 + 6;
  const slitX = width * (isNarrow ? 0.2 : 0.24);
  const screenX = width * (isNarrow ? 0.84 : 0.86);
  const half = height * 0.07;
  const frontGap = REFERENCE_FRONT_PX * (nm / REFERENCE_NM);
  const spacing = bandSpacing(height, nm);
  const s1 = centre - half;
  const s2 = centre + half;
  const target = centre - band * spacing;
  const travelled = (seconds * FRONT_SPEED_PX) % frontGap;

  context.fillStyle = palette.muted;
  context.fillRect(6, centre - 9, isNarrow ? 26 : 40, 18);
  if (!isNarrow) drawRichText(context, 'laser', 6, centre + 26, palette.muted, 10);

  for (let x = (isNarrow ? 34 : 48) + travelled; x < slitX - 3; x += frontGap) line(context, x, centre - half - 10, x, centre + half + 10, hex, 2);

  context.save();
  context.beginPath();
  context.rect(slitX + 2, 0, screenX - slitX - 2, height);
  context.clip();
  context.strokeStyle = hex;
  context.lineWidth = 1.4;
  const reach = Math.hypot(screenX - slitX, height);
  [s1, s2].forEach((y) => {
    for (let r = travelled; r < reach; r += frontGap) {
      context.globalAlpha = 0.5 * Math.max(0, 1 - r / reach);
      context.beginPath();
      context.arc(slitX, y, r, -Math.PI / 2, Math.PI / 2);
      context.stroke();
    }
  });
  context.restore();
  context.globalAlpha = 1;

  const post = 6;
  const slit = 6;
  context.fillStyle = palette.muted;
  context.fillRect(slitX - post / 2, 0, post, s1 - slit / 2);
  context.fillRect(slitX - post / 2, s1 + slit / 2, post, s2 - s1 - slit);
  context.fillRect(slitX - post / 2, s2 + slit / 2, post, height - s2 - slit / 2);
  drawRichText(context, 'S1', slitX - 8, s1 - 6, palette.ink, 11, 'right');
  drawRichText(context, 'S2', slitX - 8, s2 + 14, palette.ink, 11, 'right');

  const screenWidth = Math.max(18, width * 0.05);
  const [r, g, b] = hexToRgb(hex);
  context.fillStyle = SCREEN_DARK;
  context.fillRect(screenX, 0, screenWidth, height);
  for (let y = 0; y < height; y++) {
    context.fillStyle = `rgba(${r},${g},${b},${screenBrightness(centre - y, spacing, height).toFixed(3)})`;
    context.fillRect(screenX, y, screenWidth, 1);
  }
  drawRichText(context, 'screen', screenX + screenWidth / 2, height - 6, palette.muted, 10, 'center');

  line(context, slitX, s1, screenX, target, palette.yellow, 1.8, [6, 4]);
  line(context, slitX, s2, screenX, target, palette.green, 1.8, [6, 4]);
  line(context, screenX - 10, target, screenX - 2, target, palette.ink, 2);
  drawRichText(context, bandLabel(band), screenX - 12, target - 6, palette.ink, 11, 'right');
  drawRichText(context, `λ = ${nm} nm`, slitX + 8, height - 8, palette.ink, 11);
  drawRichText(context, 'not to scale', screenX - 6, 16, palette.muted, 10, 'right');
};

export const TwoSlits = () => {
  const [color, setColor] = useState<(typeof LIGHT_COLORS)[number]>(LIGHT_COLORS[0]);
  const [band, setBand] = useState<number>(0);
  const seconds = useRef(0);
  const reading = slitReading(band, color.nm);

  return (
    <div>
      <ToggleButtonGroup exclusive size="small" value={color.nm} aria-label="Colour of light" sx={{ mr: 1 }} onChange={(_, nm: number | null) => setColor(LIGHT_COLORS.find((c) => c.nm === nm) ?? color)}>
        {LIGHT_COLORS.map(({ nm, name }) => (
          <ToggleButton key={nm} value={nm}>{`${name} ${nm} nm`}</ToggleButton>
        ))}
      </ToggleButtonGroup>
      <ToggleButtonGroup exclusive size="small" value={band} aria-label="Band on the screen" onChange={(_, value: number | null) => value != null && setBand(value)}>
        {BANDS.map(({ value, name }) => (
          <ToggleButton key={value} value={value}>
            {name}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <SimulationCanvas
        label="Light through two slits onto a screen"
        height={{ wide: 380, narrow: 300 }}
        onAdvance={(delta) => (seconds.current += delta)}
        onDraw={(frame) => drawSlits(frame, color.nm, color.hex, band, seconds.current)}
      />
      <ControlBar>
        <Readout>
          Path difference: <strong>{reading.pathDifference}</strong>
          <br />
          Waves arrive: <strong>{reading.phase}</strong>
          <br />
          On the screen: <strong>{reading.result}</strong>
        </Readout>
        <Alert severity={reading.verdict.severity}>{reading.verdict.text}</Alert>
      </ControlBar>
    </div>
  );
};
