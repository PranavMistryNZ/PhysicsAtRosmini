import { arrow, clear, line, wavelengthColor, wavy } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { NANOMETRES_PER_METRE } from './constants';
import { IONISED, LEVELS, levelEnergy, lowerLevel, seriesOf, transitionWavelength, type Jump } from './hydrogen';

type Context = CanvasRenderingContext2D;

export type SpectrumLine = { readonly wavelength: number; readonly lowerLevel: number };

export type SpectrumMode = 'emission' | 'absorption';

export type JumpAnimation = Jump & { readonly seconds: number };

export type EnergyLevelScene = {
  readonly level: number;
  readonly history: readonly Jump[];
  readonly lines: readonly SpectrumLine[];
  readonly animation: JumpAnimation | undefined;
  readonly mode: SpectrumMode;
};

/** Where the diagram put its levels, kept so a click can be turned into a level. */
export type DiagramGeometry = { readonly toY: (energy: number) => number; readonly right: number };

export const ANIMATION_SECONDS = 1.4;
/** Jumps kept as arrows on the diagram. */
export const HISTORY_LENGTH = 9;
/** Distance in pixels within which a click picks a level. */
export const PICK_DISTANCE = 9;

const ZERO_WIDTH = '​';
const plain = (text: string) => `${ZERO_WIDTH}${text}`;
const ENERGY_RANGE = 13.9;
const LEVEL_LINE = '#56657f';
const FAN_LINE = '#3a4560';
const SPECTRUM_MIN_NM = 80;
const SPECTRUM_MAX_NM = 2000;
const VISIBLE_MIN_NM = 380;
const VISIBLE_MAX_NM = 750;
const ULTRAVIOLET_BACKDROP = '#2a2540';
const INFRARED_BACKDROP = '#33201f';
const UNLIT_STRIP = '#05070d';
const OUT_OF_RANGE_LINE = '#d8d8e8';

const levelName = (n: number) => (n === IONISED ? '∞' : String(n));

const drawLevels = (context: Context, left: number, right: number, top: number, toY: (energy: number) => number, isNarrow: boolean, level: number) => {
  drawRichText(context, plain('Energy (eV)'), 10, 16, palette.muted, 11);
  drawRichText(context, plain('n ='), right - 18, top - 9, palette.muted, 11);

  LEVELS.forEach((n) => {
    const y = toY(levelEnergy(n));
    const isHere = n === level;
    line(context, left, y, right, y, isHere ? palette.ink : LEVEL_LINE, isHere ? 2.4 : 1.4, n === IONISED ? [5, 4] : []);

    if (n <= 3) {
      drawRichText(context, plain(`n = ${n}`), right + 6, y + 4, isHere ? palette.ink : palette.muted, 11);
    } else {
      // Levels 4 and up are crowded, so each is labelled along the top and joined to its line by a thin fan.
      const slot = n === IONISED ? 3 : n - 4;
      const labelX = right + 8 + slot * (isNarrow ? 20 : 30);
      line(context, right, y, labelX, top - 6, FAN_LINE, 0.8);
      drawRichText(context, plain(levelName(n)), labelX + 2, top - 9, isHere ? palette.ink : palette.muted, 11);
    }
    if (n <= 3 || n === IONISED) drawRichText(context, plain(levelEnergy(n).toFixed(2)), left - 6, y + 4, palette.muted, 10, 'right');
  });
};

const drawHistory = (context: Context, left: number, right: number, toY: (energy: number) => number, history: readonly Jump[]) => {
  const slot = (right - left - 40) / HISTORY_LENGTH;

  history.forEach((jump, index) => {
    const x = left + 30 + index * slot;
    arrow(context, x, toY(levelEnergy(jump.from)), x, toY(levelEnergy(jump.to)), seriesOf(lowerLevel(jump)).color, 2.2);
  });
};

const drawElectron = (context: Context, left: number, right: number, toY: (energy: number) => number, level: number, animation: JumpAnimation | undefined) => {
  const x = left + 18;
  let y = toY(levelEnergy(level));

  if (animation) {
    const fromY = toY(levelEnergy(animation.from));
    const toTarget = toY(levelEnergy(animation.to));
    y = fromY + (toTarget - fromY) * Math.min(1, animation.seconds / 0.5);

    const colour = wavelengthColor(transitionWavelength(animation.from, animation.to) * NANOMETRES_PER_METRE);
    const progress = Math.min(1, animation.seconds / 1.2);
    const span = right - left;
    if (animation.to < animation.from) {
      wavy(context, x + 10, y, x + 10 + progress * span * 0.5, y - 20 - progress * 20, colour);
    } else {
      const photonY = fromY - 10;
      wavy(context, x + 60 + (1 - progress) * span * 0.45, photonY, x + 12 + (1 - progress) * span * 0.45, photonY, colour);
    }
  }

  context.fillStyle = palette.cyan;
  context.beginPath();
  context.arc(x, y, 6, 0, 7);
  context.fill();
};

const spectrumBackdrop = (nm: number) => (nm >= VISIBLE_MIN_NM && nm <= VISIBLE_MAX_NM ? wavelengthColor(nm) : nm < VISIBLE_MIN_NM ? ULTRAVIOLET_BACKDROP : INFRARED_BACKDROP);

const drawSpectrum = (context: Context, width: number, top: number, lines: readonly SpectrumLine[], mode: SpectrumMode) => {
  const left = 40;
  const right = width - 20;
  const height = 40;
  const low = Math.log(SPECTRUM_MIN_NM);
  const high = Math.log(SPECTRUM_MAX_NM);
  const toX = (nm: number) => left + ((Math.log(nm) - low) / (high - low)) * (right - left);
  const isAbsorption = mode === 'absorption';

  for (let x = left; x < right; x++) {
    const nm = Math.exp(low + ((x - left) / (right - left)) * (high - low));
    context.fillStyle = isAbsorption ? spectrumBackdrop(nm) : UNLIT_STRIP;
    context.fillRect(x, top, 1, height);
  }
  lines.forEach(({ wavelength }) => {
    const nm = wavelength * NANOMETRES_PER_METRE;
    context.fillStyle = isAbsorption ? '#000' : nm >= VISIBLE_MIN_NM && nm <= VISIBLE_MAX_NM ? wavelengthColor(nm) : OUT_OF_RANGE_LINE;
    context.fillRect(toX(nm) - 1.2, top, 2.4, height);
  });
  context.strokeStyle = FAN_LINE;
  context.lineWidth = 1;
  context.strokeRect(left, top, right - left, height);

  [100, 200, 400, 600, 1000, 2000].forEach((nm) => {
    line(context, toX(nm), top + height, toX(nm), top + height + 5, palette.muted, 1);
    drawRichText(context, plain(String(nm)), toX(nm), top + height + 17, palette.muted, 10, 'center');
  });
  drawRichText(context, plain('wavelength (nm, log scale)'), right, top + height + 32, palette.muted, 10, 'right');
  drawRichText(context, plain('ultraviolet'), toX(150), top - 6, palette.muted, 10, 'center');
  drawRichText(context, plain('visible'), toX(540), top - 6, palette.muted, 10, 'center');
  drawRichText(context, plain('infrared'), toX(1300), top - 6, palette.muted, 10, 'center');
};

export const drawEnergyLevels = (context: Context, width: number, height: number, isNarrow: boolean, scene: EnergyLevelScene): DiagramGeometry => {
  clear(context, width, height);

  const left = isNarrow ? 60 : 90;
  const right = isNarrow ? width - 20 : width * 0.62;
  const top = 24;
  const bottom = height - 130;
  const toY = (energy: number) => top + ((0 - energy) / ENERGY_RANGE) * (bottom - top);

  drawLevels(context, left, right, top, toY, isNarrow, scene.level);
  drawHistory(context, left, right, toY, scene.history);
  drawElectron(context, left, right, toY, scene.level, scene.animation);
  drawSpectrum(context, width, height - 92, scene.lines, scene.mode);

  return { toY, right };
};
