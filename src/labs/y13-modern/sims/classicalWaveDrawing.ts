import { arrow, clear, line } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { BALL_COUNT, ESCAPE_ENERGY, type WaveRun } from './classicalWave';

type Context = CanvasRenderingContext2D;

const ZERO_WIDTH = '​';
const WATER_TOP = 'rgba(56,120,205,.5)';
const WATER_DEEP = 'rgba(20,60,130,.45)';
const WAVE_LINE = '#87bbec';
const WATER_LEVEL = '#56657f';
const PLANK = '#b98a56';
const PLANK_EDGE = '#e2b47f';
const SPEED_BASE = 70;
/** Width of the solid metal on each side of the hollow. */
const SIDE = 44;

const fillBall = (context: Context, x: number, y: number, color: string) => {
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, 7, 0, 7);
  context.fill();
};

/** Draws the water, the floating plank, the balls on it and the balls that have escaped. */
export const drawWaves = (context: Context, width: number, height: number, amplitude: number, run: WaveRun) => {
  clear(context, width, height);

  const level = height * 0.66;
  const swing = amplitude * 4;
  const wavelength = Math.max(260, width / 2.2);
  const wavenumber = (2 * Math.PI) / wavelength;
  const surface = (x: number) => level - swing * Math.sin(wavenumber * x - run.phase);

  context.beginPath();
  context.moveTo(0, height);
  for (let x = 0; x <= width; x += 4) context.lineTo(x, surface(x));
  context.lineTo(width, height);
  context.closePath();
  context.fillStyle = WATER_TOP;
  context.fill();

  context.beginPath();
  for (let x = 0; x <= width; x += 4) (x ? context.lineTo(x, surface(x)) : context.moveTo(x, surface(x)));
  context.strokeStyle = WAVE_LINE;
  context.lineWidth = 2.4;
  context.stroke();

  context.beginPath();
  context.moveTo(0, height);
  for (let x = 0; x <= width; x += 4) context.lineTo(x, surface(x) + 26);
  context.lineTo(width, height);
  context.closePath();
  context.fillStyle = WATER_DEEP;
  context.fill();

  line(context, 0, level, width, level, WATER_LEVEL, 1, [4, 5]);
  if (swing > 3) {
    arrow(context, 26, level, 26, level - swing, palette.yellow, 1.8, 7);
    arrow(context, 26, level, 26, level + swing, palette.yellow, 1.8, 7);
  }
  drawRichText(context, `${ZERO_WIDTH}amplitude`, 38, level - Math.max(swing, 10) - 6, palette.yellow, 11);
  drawRichText(context, `${ZERO_WIDTH}waves travel this way →`, width - 12, height - 12, palette.muted, 11, 'right');

  const centreX = width / 2;
  const plankLength = Math.min(300, width * 0.55);
  const slope = swing * wavenumber * Math.cos(wavenumber * centreX - run.phase);
  const tilt = Math.atan(-slope) * 0.7;
  const escapeHeight = Math.min(height * 0.4, 170);
  const slotX = (slot: number) => -plankLength / 2 + (plankLength * (slot + 0.5)) / BALL_COUNT;

  context.save();
  context.translate(centreX, surface(centreX) - 4);
  context.rotate(tilt);
  context.fillStyle = PLANK;
  context.strokeStyle = PLANK_EDGE;
  context.lineWidth = 1.5;
  context.beginPath();
  context.rect(-plankLength / 2, -6, plankLength, 12);
  context.fill();
  context.stroke();
  // The balls sit in a hollow sunk into solid metal. Its top surface is the escape energy: a ball must climb out onto it.
  const rimY = -6 - escapeHeight;
  [-1, 1].forEach((side) => {
    const blockX = side < 0 ? -plankLength / 2 - SIDE : plankLength / 2;
    context.beginPath();
    context.rect(blockX, rimY, SIDE, escapeHeight + 12);
    context.fill();
    context.stroke();
  });
  line(context, -plankLength / 2, rimY, plankLength / 2, rimY, palette.red, 1.4, [6, 5]);
  drawRichText(context, `${ZERO_WIDTH}escape energy (top of the well)`, 0, rimY - 8, palette.red, 11, 'center');

  run.balls
    .filter((ball) => ball.wait <= 0)
    .forEach((ball) => {
      const apex = 3 + (Math.min(ball.energy, ESCAPE_ENERGY) / ESCAPE_ENERGY) * (escapeHeight - 10);
      const x = slotX(ball.slot);
      const y = -6 - 7 - 4 * apex * ball.progress * (1 - ball.progress);

      fillBall(context, x, y, palette.cyan);
      context.fillStyle = 'rgba(255,255,255,.55)';
      context.beginPath();
      context.arc(x - 2, y - 2.5, 2, 0, 7);
      context.fill();
    });

  run.flying.forEach((flyer) => {
    const speed = SPEED_BASE + 16 * Math.sqrt(flyer.kinetic);
    // Fast enough sideways to clear the rim before falling back to its height.
    const startX = slotX(flyer.slot);
    const toRimEdge = plankLength / 2 + SIDE -Math.abs(startX);
    const backToRimSeconds = (speed * 0.85) / 170;
    const sideways = Math.max(speed * 0.55, toRimEdge / backToRimSeconds);
    const x = startX + flyer.direction * sideways * flyer.seconds;
    const y = rimY - speed * 0.85 * flyer.seconds + 170 * flyer.seconds ** 2;

    fillBall(context, x, y, palette.yellow);
  });
  context.restore();
};
