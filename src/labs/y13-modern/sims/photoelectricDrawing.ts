import { clear, graphPaper, line, path, wavelengthColor, type PlotArea, type Point } from '../../../simulation/drawing';
import { fixed, sci } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText, drawRichTextOnBackdrop } from '../../../simulation/richText';
import { ELEMENTARY_CHARGE } from './constants';
import { drawCircuit } from './photocellCircuitDrawing';
import {
  FREQUENCY_MAX,
  FREQUENCY_UNIT,
  GRAPH_ENERGY_MAX,
  METALS,
  VISIBLE_MAX_NM,
  VISIBLE_MIN_NM,
  VOLTAGE_MAX,
  VOLTAGE_MIN,
  currentVoltageCurve,
  fitLine,
  frequencyOfWavelengthNm,
  maxKineticEnergy,
  photocurrent,
  photonEnergy,
  thresholdFrequency,
  thresholdWavelengthNm,
  wavelengthNm,
  type Metal,
  type RecordedPoint,
} from './photoelectric';

type Context = CanvasRenderingContext2D;

export type YAxisQuantity = 'ev' | 'j' | 'v';
export type GraphMode = 'frequency' | 'voltage';

/** An electron crossing the tube. Positions run 0 (emitter) to 1 (collector). */
export type Photoelectron = {
  x: number;
  readonly y: number;
  readonly startEnergy: number;
  direction: 1 | -1;
};

export type KeptCurve = {
  readonly points: readonly Point[];
  readonly label: string;
  readonly saturation: number;
};

export type PhotoelectricScene = {
  readonly metal: Metal;
  /** Hz. */
  readonly frequency: number;
  readonly intensity: number;
  readonly voltage: number;
  readonly graph: GraphMode;
  readonly yAxis: YAxisQuantity;
  readonly points: readonly RecordedPoint[];
  readonly keptCurves: readonly KeptCurve[];
  readonly electrons: readonly Photoelectron[];
  /** Smoothed photocurrent in microamps, for the meter and the drifting circuit electrons. */
  readonly current: number;
  /** Seconds, for the light waves and the circuit electrons. */
  readonly clock: number;
  readonly drag?: 'lamp' | 'supply';
  readonly dragPointer?: Point;
};

export type PhotoelectricHitAreas = {
  readonly graph: PlotArea;
  readonly lamp: PlotArea;
  readonly supply: PlotArea;
};

const INK = palette.ink;
const FADED_METALS = [2.1, 4.3, 5.6];
/** One eV in units of 10^-19 J, the unit of the exam's energy axis. */
const JOULE_AXIS_SCALE = ELEMENTARY_CHARGE / 1e-19;
/** Room below the work-function intercept, in axis units, so the intercept is not on the edge. */
const INTERCEPT_MARGIN = 0.3;
const MINOR_SQUARES = 5;
const X_LABEL_EVERY = 2;
const CROSS_HALF = 5;
/** Height of the rainbow strip that marks the visible band on the graph. */
const VISIBLE_STRIP = 10;
const VOLTAGE_Y_MAX = 2.2;
const VOLTAGE_Y_STEP = 0.5;
const VOLTAGE_X_STEP = 1;
const LABEL_BACKDROP = 'rgba(7,11,23,0.85)';
/** Pixels left of the stopping voltage dot needed for its label. */
const STOP_LABEL_ROOM = 84;

const ZERO_WIDTH = '​';
const plain = (text: string) => `${ZERO_WIDTH}${text}`;

/** The graph rectangle, in canvas pixels, kept so a click can be turned into a frequency. */
export type GraphArea = PlotArea;

const yAxisTitle = (yAxis: YAxisQuantity) => (yAxis === 'j' ? 'E_K (×10⁻¹⁹ J)' : yAxis === 'v' ? 'Stopping voltage (V)' : 'E_K (eV)');

/** Axis units per eV: the graph keeps energies in eV and only its labels change. */
const axisScale = (yAxis: YAxisQuantity) => (yAxis === 'j' ? JOULE_AXIS_SCALE : 1);

const axisUnit = (yAxis: YAxisQuantity) => ({ ev: 'eV', j: '× 10⁻¹⁹ J', v: 'V' })[yAxis];

const drawFadedMetal = (context: Context, workFunction: number, toX: (value: number) => number, toY: (value: number) => number) => {
  const metal = METALS.find((candidate) => candidate.workFunction === workFunction)!;
  const start = thresholdFrequency(workFunction);

  context.save();
  context.globalAlpha = 0.6;
  context.strokeStyle = metal.color;
  context.lineWidth = 1.6;
  context.beginPath();
  context.moveTo(toX(start / FREQUENCY_UNIT), toY(0));
  for (let frequency = start; frequency <= FREQUENCY_MAX * FREQUENCY_UNIT; frequency += 0.1 * FREQUENCY_UNIT) {
    const kinetic = maxKineticEnergy(frequency, workFunction);
    if (kinetic > GRAPH_ENERGY_MAX) break;
    context.lineTo(toX(frequency / FREQUENCY_UNIT), toY(kinetic));
  }
  context.stroke();
  context.restore();

  const endKinetic = maxKineticEnergy(FREQUENCY_MAX * FREQUENCY_UNIT, workFunction);
  if (endKinetic > 0 && endKinetic <= GRAPH_ENERGY_MAX) {
    const yOffset = endKinetic > GRAPH_ENERGY_MAX - 0.8 ? 12 : -6;
    drawRichText(context, plain(metal.name), toX(FREQUENCY_MAX) - 4, toY(endKinetic) + yOffset, metal.color, 10, 'right');
  }
};

const drawFit = (context: Context, area: PlotArea, scene: PhotoelectricScene, toX: (value: number) => number, toY: (value: number) => number) => {
  const mine = scene.points.filter((point) => point.workFunction === scene.metal.workFunction && !point.isZero);
  const fit = fitLine(mine);
  if (!fit) return;

  const valueAt = (frequencyUnits: number) => fit.intercept + fit.gradient * frequencyUnits * FREQUENCY_UNIT;
  const thresholdUnits = fit.thresholdFrequency / FREQUENCY_UNIT;

  context.save();
  context.beginPath();
  context.rect(area.x, area.y, area.width, area.height);
  context.clip();
  context.setLineDash([5, 5]);
  path(
    context,
    [
      [0, valueAt(0)],
      [thresholdUnits, 0],
    ],
    toX,
    toY,
    palette.red,
    1.6,
  );
  context.setLineDash([]);
  path(
    context,
    [
      [thresholdUnits, 0],
      [FREQUENCY_MAX, valueAt(FREQUENCY_MAX)],
    ],
    toX,
    toY,
    palette.red,
    2.6,
  );
  context.restore();

  const scale = axisScale(scene.yAxis);
  const interceptName = scene.yAxis === 'v' ? '−φ/e' : '−φ';
  const interceptText = `${interceptName} = ${fixed(fit.intercept * scale, 2)} ${axisUnit(scene.yAxis)}`;
  const isThresholdOnGraph = thresholdUnits > 0 && thresholdUnits < FREQUENCY_MAX;
  context.fillStyle = palette.red;
  context.beginPath();
  context.arc(toX(0), toY(valueAt(0)), 4, 0, 7);
  context.fill();
  drawRichText(context, interceptText, toX(0) + 8, toY(valueAt(0)) + 4, palette.red, 11);
  if (!isThresholdOnGraph) return;

  context.beginPath();
  context.arc(toX(thresholdUnits), toY(0), 4, 0, 7);
  context.fill();

  const thresholdX = toX(thresholdUnits);
  const labelY = toY(0) + 30;
  const alignRight = thresholdUnits > FREQUENCY_MAX * 0.72;
  const textX = alignRight ? thresholdX - 6 : thresholdX + 6;
  drawRichTextOnBackdrop(context, `f₀ = ${sci(fit.thresholdFrequency)} Hz`, textX, labelY, palette.red, 11, LABEL_BACKDROP, alignRight ? 'right' : 'left');
};

const drawFrequencyGraph = (context: Context, area: PlotArea, scene: PhotoelectricScene) => {
  const { x, y, width, height } = area;
  const phi = scene.metal.workFunction;
  const kinetic = maxKineticEnergy(scene.frequency, phi);

  // The axis runs down past −φ for the chosen metal, so the extended line meets it on the paper.
  const scale = axisScale(scene.yAxis);
  const axisMin = -Math.ceil(phi * scale + INTERCEPT_MARGIN);
  const axisMax = Math.ceil(GRAPH_ENERGY_MAX * scale);
  const range = { xMin: 0, xMax: FREQUENCY_MAX, yMin: axisMin / scale, yMax: axisMax / scale };
  const { toX, toY, xTicks, yTicks } = graphPaper(context, area, range, { xStep: 1, yStep: 1 / scale, minorPerStep: MINOR_SQUARES });

  xTicks.filter((tick) => tick > 0 && tick % X_LABEL_EVERY === 0).forEach((tick) => drawRichText(context, plain(String(tick)), toX(tick), toY(0) + 14, palette.muted, 10, 'center'));
  yTicks.forEach((value) => drawRichText(context, plain(fixed(value * scale, 1)), x - 6, toY(value) + 4, palette.muted, 10, 'right'));
  drawRichText(context, plain('f (×10¹⁴ Hz)'), x + width, toY(0) - 8, INK, 11, 'right');
  drawRichText(context, yAxisTitle(scene.yAxis), x + 6, y - 6, INK, 11);
  drawRichText(context, plain('click the graph to take a reading'), x + 8, y + 14, palette.muted, 10);

  const visibleStart = toX(frequencyOfWavelengthNm(VISIBLE_MAX_NM) / FREQUENCY_UNIT);
  const visibleEnd = toX(frequencyOfWavelengthNm(VISIBLE_MIN_NM) / FREQUENCY_UNIT);
  context.fillStyle = 'rgba(255,255,255,.04)';
  context.fillRect(visibleStart, y, visibleEnd - visibleStart, height);
  context.strokeStyle = palette.muted;
  context.lineWidth = 1;
  context.setLineDash([4, 4]);
  context.strokeRect(visibleStart, y, visibleEnd - visibleStart, height);
  context.setLineDash([]);

  // A rainbow along the bottom of the band: each pixel column takes the colour of its frequency.
  const stripTop = y + height - VISIBLE_STRIP;
  for (let column = Math.ceil(visibleStart); column < visibleEnd; column++) {
    const frequency = (FREQUENCY_MAX * FREQUENCY_UNIT * (column - x)) / width;
    context.fillStyle = wavelengthColor(wavelengthNm(frequency));
    context.fillRect(column, stripTop, 1, VISIBLE_STRIP);
  }
  drawRichText(context, plain('visible light'), (visibleStart + visibleEnd) / 2, stripTop - 6, INK, 10, 'center');

  context.save();
  context.strokeStyle = palette.red;
  context.lineWidth = 3;
  context.globalAlpha = 0.9;
  context.beginPath();
  context.moveTo(toX(0), toY(0));
  context.lineTo(toX(thresholdFrequency(phi) / FREQUENCY_UNIT), toY(0));
  context.stroke();
  context.restore();
  drawRichText(context, scene.yAxis === 'v' ? 'V_s = 0 V' : 'E_k = 0', toX(0) + 6, toY(0) - 34, palette.cyan, 10);
  drawRichText(context, `λ > ${fixed(thresholdWavelengthNm(phi), 0)} nm`, toX(0) + 6, toY(0) - 21, palette.cyan, 10);
  drawRichText(context, plain('no emission'), toX(0) + 6, toY(0) - 8, palette.cyan, 10);

  FADED_METALS.filter((workFunction) => workFunction !== phi).forEach((workFunction) => drawFadedMetal(context, workFunction, toX, toY));

  // Crosses, as the exam marks plotted results.
  scene.points.forEach((point) => {
    const colour = point.workFunction === phi ? palette.yellow : palette.grey;
    const pointX = toX(point.frequency / FREQUENCY_UNIT);
    const pointY = toY(point.kinetic);
    line(context, pointX - CROSS_HALF, pointY - CROSS_HALF, pointX + CROSS_HALF, pointY + CROSS_HALF, colour, 2.2);
    line(context, pointX - CROSS_HALF, pointY + CROSS_HALF, pointX + CROSS_HALF, pointY - CROSS_HALF, colour, 2.2);
  });
  context.strokeStyle = palette.cyan;
  context.lineWidth = 2;
  context.beginPath();
  context.arc(toX(scene.frequency / FREQUENCY_UNIT), toY(Math.max(kinetic, 0)), 7, 0, 7);
  context.stroke();

  drawFit(context, area, scene, toX, toY);
};

const drawVoltageGraph = (context: Context, area: PlotArea, scene: PhotoelectricScene) => {
  const { x, y, width, height } = area;
  const kinetic = maxKineticEnergy(scene.frequency, scene.metal.workFunction);
  const range = { xMin: VOLTAGE_MIN, xMax: VOLTAGE_MAX, yMin: 0, yMax: VOLTAGE_Y_MAX };
  const { toX, toY, xTicks, yTicks } = graphPaper(context, area, range, { xStep: VOLTAGE_X_STEP, yStep: VOLTAGE_Y_STEP, minorPerStep: MINOR_SQUARES });

  xTicks.forEach((tick) => drawRichText(context, plain(String(tick)), toX(tick), toY(0) + 14, palette.muted, 10, 'center'));
  yTicks.forEach((value) => drawRichText(context, plain(fixed(value, 1)), x - 6, toY(value) + 4, palette.muted, 10, 'right'));
  drawRichText(context, plain('Collector voltage (V)'), x + width, toY(0) + 30, INK, 11, 'right');
  drawRichText(context, plain('I (µA)'), toX(0) + 8, y + 6, INK, 11);

  context.save();
  context.beginPath();
  context.rect(x, y, width, height);
  context.clip();

  const placedLabelYs: number[] = [];
  scene.keptCurves.forEach((kept) => {
    path(context, kept.points, toX, toY, palette.grey, 1.8);
    let labelY = Math.max(y + 12, Math.min(y + height - 6, toY(kept.saturation) - 6));
    while (placedLabelYs.some((existing) => Math.abs(existing - labelY) < 12) && labelY > y + 14) {
      labelY -= 12;
    }
    placedLabelYs.push(labelY);
    drawRichText(context, plain(kept.label), x + width - 4, labelY, palette.muted, 10, 'right');
  });

  const liveCurve = currentVoltageCurve(kinetic, scene.intensity);
  path(context, liveCurve, toX, toY, palette.red, 2.6);
  context.restore();

  const current = photocurrent(kinetic, scene.intensity, scene.voltage);
  context.fillStyle = palette.red;
  context.strokeStyle = INK;
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(toX(scene.voltage), toY(current), 5, 0, 7);
  context.fill();
  context.stroke();

  if (kinetic <= 0) {
    drawRichText(context, plain('No electrons emitted (f < f₀)'), x + width / 2, toY(VOLTAGE_Y_MAX * 0.5), palette.cyan, 11, 'center');
    return;
  }

  if (scene.intensity <= 0) return;

  const stopX = toX(-kinetic);
  context.fillStyle = palette.red;
  context.beginPath();
  context.arc(stopX, toY(0), 4, 0, 7);
  context.fill();

  // The curve rises to the right of the dot, so the label sits to its left unless that runs off the graph.
  const hasRoomOnLeft = stopX > x + STOP_LABEL_ROOM;
  const labelX = hasRoomOnLeft ? stopX - 8 : stopX + 8;
  drawRichTextOnBackdrop(context, `V_s = ${fixed(kinetic, 2)} V`, labelX, toY(0) - 12, palette.red, 11, LABEL_BACKDROP, hasRoomOnLeft ? 'right' : 'left');
};

/** Draws the drag overlay panel next to the pointer. */
const drawDragOverlay = (context: Context, width: number, height: number, scene: PhotoelectricScene, targetArea: PlotArea) => {
  if (!scene.drag) return;

  const kinetic = maxKineticEnergy(scene.frequency, scene.metal.workFunction);
  const liveCurrent = photocurrent(kinetic, scene.intensity, scene.voltage);
  const isStopped = kinetic > 0 && scene.intensity > 0 && liveCurrent === 0;

  const lines: readonly { readonly text: string; readonly color: string }[] =
    scene.drag === 'lamp'
      ? [
          { text: `f = ${fixed(scene.frequency / FREQUENCY_UNIT, 2)} × 10¹⁴ Hz`, color: INK },
          { text: `λ = ${fixed(wavelengthNm(scene.frequency), 0)} nm`, color: palette.muted },
          { text: `E = ${fixed(photonEnergy(scene.frequency), 2)} eV`, color: palette.cyan },
          { text: plain(`Brightness: ${scene.intensity}%`), color: palette.yellow },
        ]
      : [
          { text: `V = ${scene.voltage > 0 ? '+' : ''}${fixed(scene.voltage, 2)} V`, color: INK },
          { text: `I = ${fixed(liveCurrent, 2)} µA`, color: palette.cyan },
          ...(isStopped ? [{ text: plain('stopping voltage reached'), color: palette.yellow }] : []),
        ];

  const panelWidth = scene.drag === 'supply' && isStopped ? 156 : 138;
  const lineHeight = 15;
  const panelHeight = 12 + lines.length * lineHeight;
  const [anchorX, anchorY] = scene.dragPointer ?? [targetArea.x + targetArea.width, targetArea.y];
  const preferredY = anchorY - panelHeight - 10;
  const boxX = Math.max(8, Math.min(width - panelWidth - 8, anchorX + 16));
  const boxY = Math.max(8, Math.min(height - panelHeight - 8, preferredY < 8 ? anchorY + 18 : preferredY));

  context.fillStyle = 'rgba(12,18,34,0.94)';
  context.fillRect(boxX, boxY, panelWidth, panelHeight);
  context.strokeStyle = palette.orange;
  context.lineWidth = 1.5;
  context.strokeRect(boxX, boxY, panelWidth, panelHeight);

  lines.forEach((entry, index) => {
    drawRichText(context, entry.text, boxX + 8, boxY + 18 + index * lineHeight, entry.color, 11);
  });
};

/** Draws the whole canvas and returns the hit areas for graph clicks and circuit drags. */
export const drawPhotoelectric = (context: Context, width: number, height: number, isNarrow: boolean, scene: PhotoelectricScene): PhotoelectricHitAreas => {
  clear(context, width, height);
  const { circuitWidth, circuitBottom, lamp, supply } = drawCircuit(context, width, isNarrow, scene);
  const graph: GraphArea = isNarrow
    ? { x: 46, y: circuitBottom + 60, width: width - 46 - 24, height: height - (circuitBottom + 60) - 40 }
    : { x: circuitWidth + 40, y: 24, width: width - circuitWidth - 40 - 24, height: height - 70 };

  if (scene.graph === 'voltage') drawVoltageGraph(context, graph, scene);
  else drawFrequencyGraph(context, graph, scene);

  if (scene.drag) {
    drawDragOverlay(context, width, height, scene, scene.drag === 'lamp' ? lamp : supply);
  }

  return { graph, lamp, supply };
};
