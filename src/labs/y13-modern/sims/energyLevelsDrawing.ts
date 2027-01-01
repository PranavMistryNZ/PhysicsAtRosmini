import { arrow, clear, line, wavelengthColor, wavy } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText, plain } from '../../../simulation/richText';
import { ELEMENTARY_CHARGE, LIGHT_SPEED, NANOMETRES_PER_METRE } from './constants';
import { IONISED, LEVELS, levelEnergy, lowerLevel, seriesOf, transitionWavelength, type Jump } from './hydrogen';
type Context = CanvasRenderingContext2D;

export type SpectrumLine = { readonly wavelength: number; readonly lowerLevel: number };

export type SpectrumMode = 'emission' | 'absorption';

export type SpectrumAxis = 'wavelength' | 'frequency';

export type EnergyUnit = 'eV' | 'J';

export type JumpAnimation = Jump & { readonly seconds: number };

/** A jump being dragged out on the diagram, drawn at the pointer's x. */
export type JumpPreview = Jump & { readonly x: number };

export type EnergyLevelScene = {
  readonly level: number;
  readonly history: readonly Jump[];
  readonly lines: readonly SpectrumLine[];
  readonly animation: JumpAnimation | undefined;
  readonly preview: JumpPreview | undefined;
  readonly mode: SpectrumMode;
  readonly axis: SpectrumAxis;
  readonly unit: EnergyUnit;
};

/** Where the diagram put its levels, kept so a click can be turned into a level. */
export type DiagramGeometry = { readonly toY: (energy: number) => number; readonly right: number };

export const ANIMATION_SECONDS = 1.4;
/** How long the electron takes to move between levels, at the start of a jump. */
export const ELECTRON_MOVE_SECONDS = 0.5;
/** How long the photon takes to leave or arrive. */
export const PHOTON_SECONDS = 1.2;

/** The jump one frame later, or undefined once it has finished. */
export const advanceJump = (running: JumpAnimation | undefined, seconds: number) => {
  if (!running) return undefined;

  const elapsed = running.seconds + seconds;
  return elapsed > ANIMATION_SECONDS ? undefined : { ...running, seconds: elapsed };
};
/** Jumps kept as arrows on the diagram. */
export const HISTORY_LENGTH = 9;
/** Distance in pixels within which a click picks a level. */
export const PICK_DISTANCE = 9;

const ENERGY_RANGE = 13.9;
export const LEVEL_LINE = '#56657f';
export const FAN_LINE = '#3a4560';
const SPECTRUM_MIN_NM = 80;
const SPECTRUM_MAX_NM = 2000;
const VISIBLE_MIN_NM = 380;
const VISIBLE_MAX_NM = 750;
const ULTRAVIOLET_BACKDROP = '#2a2540';
const INFRARED_BACKDROP = '#33201f';
const UNLIT_STRIP = '#05070d';
const OUT_OF_RANGE_LINE = '#d8d8e8';
/** Just past the Lyman series limit, so every hydrogen line fits. */
const FREQUENCY_AXIS_MAX_HZ = 3.5e15;
const FREQUENCY_TICK_HZ = 0.5e15;
const REGION_BAND_HEIGHT = 5;
/** A generous width per character of a series name at the label size, for spacing the names. */
const SERIES_NAME_CHAR_PX = 6;
const SERIES_NAME_GAP_PX = 6;
/** Level energies in joules are labelled in units of this. */
const JOULE_LABEL_UNIT = 1e-19;
/** A dragged jump is drawn see-through until it is made. */
const PREVIEW_ALPHA = 0.65;
const HISTORY_INSET_LEFT = 30;
const HISTORY_INSET_RIGHT = 10;
const HISTORY_COLUMNS = 3;
/** Arrows in one column spread no further apart than this, so a few stay grouped. */
const MAX_ARROW_GAP = 26;
/** Room right of the levels on a narrow canvas for the leader lines and the "n = ∞" labels. */
const NARROW_LABEL_ROOM = 84;
const LEVEL_LABEL_SIZE = 13;
/** Top to bottom, the levels whose labels are stacked above n = 3. */
const CROWDED_LEVELS = [IONISED, 6, 5, 4];
/** The lowest stacked label stays this far above the n = 3 label. */
const CROWDED_LABEL_CLEARANCE = 17;
const LEADER_LENGTH = 24;
/** On a wide canvas, the fanned level labels end this far right of the levels. */
export const WIDE_LABEL_ROOM = 120;
/** On a wide canvas the levels end this fraction of the width from the left, leaving the right free for the working. */
export const WIDE_LEVELS_FRACTION = 0.55;
const SPECTRUM_ROOM = 130;

const levelName = (n: number) => (n === IONISED ? '∞' : String(n));

const levelLabel = (energyEv: number, unit: EnergyUnit) => (unit === 'eV' ? energyEv.toFixed(2) : ((energyEv * ELEMENTARY_CHARGE) / JOULE_LABEL_UNIT).toPrecision(3));

/** Levels 4 and up are too close to label in place: their labels are stacked evenly from the top down to just above n = 3. */
const crowdedLabelY = (n: number, top: number, toY: (energy: number) => number) => {
  const first = top - 6;
  const last = toY(levelEnergy(3)) - CROWDED_LABEL_CLEARANCE;
  const slot = CROWDED_LEVELS.indexOf(n);

  return first + (slot * (last - first)) / (CROWDED_LEVELS.length - 1);
};

const drawLevels = (context: Context, left: number, right: number, top: number, toY: (energy: number) => number, level: number, unit: EnergyUnit) => {
  drawRichText(context, plain(unit === 'eV' ? 'Energy (eV)' : 'Energy (×10⁻¹⁹ J)'), 10, 16, palette.muted, 11);

  LEVELS.forEach((n) => {
    const y = toY(levelEnergy(n));
    const isHere = n === level;
    const labelColour = isHere ? palette.cyan : palette.ink;
    line(context, left, y, right, y, isHere ? palette.ink : LEVEL_LINE, isHere ? 2.4 : 1.4, n === IONISED ? [5, 4] : []);

    if (CROWDED_LEVELS.includes(n)) {
      const labelY = crowdedLabelY(n, top, toY);
      line(context, right, y, right + LEADER_LENGTH, labelY, FAN_LINE, 1);
      drawRichText(context, plain(`n = ${levelName(n)}`), right + LEADER_LENGTH + 4, labelY, labelColour, LEVEL_LABEL_SIZE, 'left', 'middle');
    } else {
      drawRichText(context, plain(`n = ${n}`), right + 8, y, labelColour, LEVEL_LABEL_SIZE, 'left', 'middle');
    }
    if (n <= 3 || n === IONISED) drawRichText(context, plain(levelLabel(levelEnergy(n), unit)), left - 6, y + 4, palette.muted, 10, 'right');
  });
};

/** Lyman arrows go in the left column, Balmer in the middle, Paschen and the series past it on the right. */
const historyColumn = (jump: Jump) => Math.min(lowerLevel(jump), HISTORY_COLUMNS) - 1;

const drawHistory = (context: Context, left: number, right: number, toY: (energy: number) => number, history: readonly Jump[]) => {
  const columnWidth = (right - left - HISTORY_INSET_LEFT - HISTORY_INSET_RIGHT) / HISTORY_COLUMNS;

  for (let column = 0; column < HISTORY_COLUMNS; column++) {
    const jumps = history.filter((jump) => historyColumn(jump) === column);
    const gap = Math.min(MAX_ARROW_GAP, columnWidth / jumps.length);
    const centre = left + HISTORY_INSET_LEFT + (column + 0.5) * columnWidth;
    const firstX = centre - (gap * (jumps.length - 1)) / 2;

    jumps.forEach((jump, index) => {
      const x = firstX + index * gap;
      arrow(context, x, toY(levelEnergy(jump.from)), x, toY(levelEnergy(jump.to)), seriesOf(lowerLevel(jump)).color, 2.2);
    });
  }
};

const gapText = (gapEv: number, unit: EnergyUnit) => (unit === 'eV' ? `ΔE = ${gapEv.toFixed(2)} eV` : `ΔE = ${levelLabel(gapEv, 'J')} ×10⁻¹⁹ J`);

/** The jump a drag would make, in its series colour, with the energy it would take in or give out. */
const drawPreview = (context: Context, left: number, right: number, toY: (energy: number) => number, preview: JumpPreview, unit: EnergyUnit) => {
  const x = Math.min(right - HISTORY_INSET_RIGHT, Math.max(left + HISTORY_INSET_LEFT, preview.x));
  const fromY = toY(levelEnergy(preview.from));
  const toTargetY = toY(levelEnergy(preview.to));
  const colour = seriesOf(lowerLevel(preview)).color;

  context.globalAlpha = PREVIEW_ALPHA;
  arrow(context, x, fromY, x, toTargetY, colour, 2.2);
  context.globalAlpha = 1;

  const gapEv = Math.abs(levelEnergy(preview.to) - levelEnergy(preview.from));
  const isRightHalf = x > (left + right) / 2;
  drawRichText(context, plain(gapText(gapEv, unit)), isRightHalf ? x - 8 : x + 8, (fromY + toTargetY) / 2, colour, 11, isRightHalf ? 'right' : 'left');
};

const drawElectron = (context: Context, left: number, right: number, toY: (energy: number) => number, level: number, animation: JumpAnimation | undefined) => {
  const x = left + 18;
  let y = toY(levelEnergy(level));

  if (animation) {
    const fromY = toY(levelEnergy(animation.from));
    const toTarget = toY(levelEnergy(animation.to));
    y = fromY + (toTarget - fromY) * Math.min(1, animation.seconds / ELECTRON_MOVE_SECONDS);

    const colour = wavelengthColor(transitionWavelength(animation.from, animation.to) * NANOMETRES_PER_METRE);
    const progress = Math.min(1, animation.seconds / PHOTON_SECONDS);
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

const frequencyOf = (nm: number) => LIGHT_SPEED / (nm / NANOMETRES_PER_METRE);

/** How one spectrum axis maps wavelengths to x, and what it writes along the strip. */
type SpectrumScale = {
  readonly toX: (nm: number) => number;
  readonly nmAt: (x: number) => number;
  readonly ticks: readonly { readonly nm: number; readonly text: string }[];
  readonly title: string;
  /** Where the region names sit, as wavelengths. */
  readonly regions: readonly { readonly nm: number; readonly text: string }[];
  /** The low-frequency end is on the left. */
  readonly isLowFrequencyLeft: boolean;
};

const spectrumScale = (axis: SpectrumAxis, left: number, right: number): SpectrumScale => {
  const span = right - left;

  if (axis === 'frequency') {
    const toX = (nm: number) => left + (frequencyOf(nm) / FREQUENCY_AXIS_MAX_HZ) * span;
    const tickSteps = Math.round(FREQUENCY_AXIS_MAX_HZ / FREQUENCY_TICK_HZ);
    const ticks = Array.from({ length: tickSteps + 1 }, (_, step) => ({ nm: frequencyOf(1) / (step * FREQUENCY_TICK_HZ), text: String((step * FREQUENCY_TICK_HZ) / 1e15) }));

    return {
      toX,
      nmAt: (x) => frequencyOf(1) / (((x - left) / span) * FREQUENCY_AXIS_MAX_HZ),
      ticks,
      title: 'frequency (×10¹⁵ Hz)',
      regions: [
        { nm: 1300, text: 'IR' },
        { nm: 540, text: 'visible' },
        { nm: 150, text: 'ultraviolet' },
      ],
      isLowFrequencyLeft: true,
    };
  }

  const low = Math.log(SPECTRUM_MIN_NM);
  const high = Math.log(SPECTRUM_MAX_NM);

  return {
    toX: (nm) => left + ((Math.log(nm) - low) / (high - low)) * span,
    nmAt: (x) => Math.exp(low + ((x - left) / span) * (high - low)),
    ticks: [100, 200, 400, 600, 1000, 2000].map((nm) => ({ nm, text: String(nm) })),
    title: 'wavelength (nm, log scale)',
    regions: [
      { nm: 150, text: 'ultraviolet' },
      { nm: 540, text: 'visible' },
      { nm: 1300, text: 'infrared' },
    ],
    isLowFrequencyLeft: false,
  };
};

/** Names each of the first three series over the lines of it on the strip, pushed apart where a narrow strip crowds them. */
const drawSeriesNames = (context: Context, lines: readonly SpectrumLine[], toX: (nm: number) => number, left: number, right: number, y: number) => {
  const names = [1, 2, 3].flatMap((lower) => {
    const xs = lines.filter((spectrumLine) => spectrumLine.lowerLevel === lower).map(({ wavelength }) => toX(wavelength * NANOMETRES_PER_METRE));
    if (xs.length === 0) return [];

    const series = seriesOf(lower);
    const halfWidth = (series.name.length * SERIES_NAME_CHAR_PX) / 2;
    return [{ series, halfWidth, centre: Math.max(left + halfWidth, (Math.min(...xs) + Math.max(...xs)) / 2) }];
  });

  let previousRight = -Infinity;
  names
    .toSorted((a, b) => a.centre - b.centre)
    .forEach(({ series, halfWidth, centre }) => {
      const x = Math.min(right - halfWidth, Math.max(centre, previousRight + SERIES_NAME_GAP_PX + halfWidth));
      previousRight = x + halfWidth;
      drawRichText(context, plain(series.name), x, y, series.color, 10, 'center');
    });
};

const drawSpectrum = (context: Context, width: number, top: number, lines: readonly SpectrumLine[], mode: SpectrumMode, axis: SpectrumAxis) => {
  const left = 40;
  const right = width - 20;
  const height = 40;
  const bandBottom = top + height + REGION_BAND_HEIGHT;
  const { toX, nmAt, ticks, title, regions, isLowFrequencyLeft } = spectrumScale(axis, left, right);
  const isAbsorption = mode === 'absorption';

  for (let x = left; x < right; x++) {
    const backdrop = spectrumBackdrop(nmAt(x + 0.5));
    context.fillStyle = isAbsorption ? backdrop : UNLIT_STRIP;
    context.fillRect(x, top, 1, height);
    context.fillStyle = backdrop;
    context.fillRect(x, top + height, 1, REGION_BAND_HEIGHT);
  }
  lines.forEach(({ wavelength }) => {
    const nm = wavelength * NANOMETRES_PER_METRE;
    context.fillStyle = isAbsorption ? '#000' : nm >= VISIBLE_MIN_NM && nm <= VISIBLE_MAX_NM ? wavelengthColor(nm) : OUT_OF_RANGE_LINE;
    context.fillRect(toX(nm) - 1.2, top, 2.4, height);
  });
  context.strokeStyle = FAN_LINE;
  context.lineWidth = 1;
  context.strokeRect(left, top, right - left, height);

  ticks.forEach(({ nm, text }) => {
    line(context, toX(nm), bandBottom, toX(nm), bandBottom + 4, palette.muted, 1);
    drawRichText(context, plain(text), toX(nm), bandBottom + 15, palette.muted, 10, 'center');
  });

  const titleY = bandBottom + 29;
  const lowEnd = 'low f (red end)';
  const highEnd = 'high f';
  drawRichText(context, plain(isLowFrequencyLeft ? lowEnd : highEnd), left, titleY, palette.muted, 10);
  drawRichText(context, plain(title), (left + right) / 2, titleY, palette.muted, 10, 'center');
  drawRichText(context, plain(isLowFrequencyLeft ? highEnd : lowEnd), right, titleY, palette.muted, 10, 'right');

  regions.forEach(({ nm, text }) => drawRichText(context, plain(text), toX(nm), top - 20, palette.muted, 10, 'center'));
  drawSeriesNames(context, lines, toX, left, right, top - 6);
};

export const drawEnergyLevels = (context: Context, width: number, height: number, isNarrow: boolean, scene: EnergyLevelScene): DiagramGeometry => {
  clear(context, width, height);

  const left = isNarrow ? 60 : 90;
  const right = isNarrow ? width - NARROW_LABEL_ROOM : width * WIDE_LEVELS_FRACTION;
  const top = 24;
  const bottom = height - SPECTRUM_ROOM;
  const toY = (energy: number) => top + ((0 - energy) / ENERGY_RANGE) * (bottom - top);

  drawLevels(context, left, right, top, toY, scene.level, scene.unit);
  drawHistory(context, left, right, toY, scene.history);
  if (scene.preview) drawPreview(context, left, right, toY, scene.preview, scene.unit);
  drawElectron(context, left, right, toY, scene.level, scene.animation);
  drawSpectrum(context, width, height - 92, scene.lines, scene.mode, scene.axis);

  return { toY, right };
};
