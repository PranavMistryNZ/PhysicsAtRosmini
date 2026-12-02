import { arrow, clear, line, path, plotFrame, wavelengthColor, wavy, type PlotArea } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { fixed } from '../../../simulation/format';
import {
  FREQUENCY_MAX,
  FREQUENCY_UNIT,
  GRAPH_ENERGY_MAX,
  METALS,
  VISIBLE_MAX_NM,
  VISIBLE_MIN_NM,
  fitLine,
  frequencyOfWavelengthNm,
  maxKineticEnergy,
  thresholdFrequency,
  thresholdWavelengthNm,
  wavelengthNm,
  type Metal,
  type RecordedPoint,
} from './photoelectric';

type Context = CanvasRenderingContext2D;

export type YAxisQuantity = 'ev' | 'j' | 'v';

/** An electron crossing the tube. Positions run 0 (emitter) to 1 (collector). */
export type Photoelectron = {
  x: number;
  readonly y: number;
  readonly startEnergy: number;
  direction: 1 | -1;
};

export type PhotoelectricScene = {
  readonly metal: Metal;
  /** Hz. */
  readonly frequency: number;
  readonly intensity: number;
  readonly voltage: number;
  readonly yAxis: YAxisQuantity;
  readonly points: readonly RecordedPoint[];
  readonly electrons: readonly Photoelectron[];
  /** Smoothed photocurrent in microamps, for the meter and the drifting circuit electrons. */
  readonly current: number;
  /** Seconds, for the light waves and the circuit electrons. */
  readonly clock: number;
};

const INK = palette.ink;
const WIRE = '#8a96b0';
const METER_FACE = '#141c30';
const METER_RIM = '#c0c8d8';
const TURNED_BACK = '#ff9eb5';
const FORWARD_RGB = '120,217,247';
const BACK_RGB = '255,158,181';
const FADED_METALS = [2.1, 4.3, 5.6];
const JOULE_LABEL_FACTOR = 1.602;
const GRAPH_TICKS = [0, 2, 4, 6, 8, 10];
const GRAPH_ENERGY_MIN = -2;
/** Photon trail length, as a fraction of the lamp-to-plate distance. */
const PHOTON_TRAIL = 0.12;
/** Height of the rainbow strip that marks the visible band on the graph. */
const VISIBLE_STRIP = 10;

const ZERO_WIDTH = '​';
const plain = (text: string) => `${ZERO_WIDTH}${text}`;

/** The graph rectangle, in canvas pixels, kept so a click can be turned into a frequency. */
export type GraphArea = PlotArea;

const yAxisTitle = (yAxis: YAxisQuantity) => (yAxis === 'j' ? 'E_k(max) (×10⁻¹⁹ J)' : yAxis === 'v' ? 'V_s (V)' : 'E_k(max) (eV)');

const drawMeter = (context: Context, x: number, y: number, symbol: string) => {
  context.fillStyle = METER_FACE;
  context.beginPath();
  context.arc(x, y, 17, 0, 7);
  context.fill();
  context.strokeStyle = METER_RIM;
  context.lineWidth = 2;
  context.stroke();
  drawRichText(context, plain(symbol), x, y + 5, INK, 13, 'center');
};

const drawSupply = (context: Context, centreX: number, wireY: number, voltage: number) => {
  context.fillStyle = palette.background;
  context.fillRect(centreX - 34, wireY - 16, 68, 32);

  const direction = voltage < 0 ? -1 : 1;
  context.strokeStyle = WIRE;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(centreX - 34, wireY);
  context.lineTo(centreX - 20, wireY);
  context.moveTo(centreX - 8, wireY);
  context.lineTo(centreX + 8, wireY);
  context.moveTo(centreX + 20, wireY);
  context.lineTo(centreX + 34, wireY);
  context.stroke();

  context.strokeStyle = METER_RIM;
  [-14, 14].forEach((offset) => {
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(centreX + offset + direction * 6, wireY - 13);
    context.lineTo(centreX + offset + direction * 6, wireY + 13);
    context.stroke();
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(centreX + offset - direction * 6, wireY - 7);
    context.lineTo(centreX + offset - direction * 6, wireY + 7);
    context.stroke();
  });
  arrow(context, centreX - 30, wireY + 20, centreX + 30, wireY - 22, palette.orange, 1.8, 8);

  if (voltage !== 0) {
    drawRichText(context, plain(direction > 0 ? '+' : '−'), centreX + 46, wireY - 8, palette.yellow, 15, 'center');
    drawRichText(context, plain(direction > 0 ? '−' : '+'), centreX - 46, wireY - 8, palette.yellow, 15, 'center');
  }
  drawRichText(context, plain('variable d.c. supply'), centreX, wireY - 22, palette.muted, 10, 'center');
  const note = voltage < 0 ? 'collector negative: electrons are repelled' : voltage > 0 ? 'collector positive: electrons are attracted' : 'no applied voltage';
  drawRichText(context, plain(note), centreX, wireY - 36, voltage < 0 ? TURNED_BACK : palette.muted, 10, 'center');
};

const drawCircuitElectrons = (context: Context, corners: readonly (readonly [number, number])[], scene: PhotoelectricScene) => {
  if (scene.current <= 0.02) return;

  const lengths = corners.slice(1).map(([x, y], index) => Math.hypot(x - corners[index]![0], y - corners[index]![1]));
  const total = lengths.reduce((sum, length) => sum + length, 0);
  const gap = 30;
  const offset = (scene.clock * (18 + 40 * Math.min(1, scene.current))) % gap;

  context.fillStyle = 'rgba(120,217,247,.85)';
  for (let distance = offset; distance < total; distance += gap) {
    let remaining = distance;
    let index = 0;
    while (index < lengths.length - 1 && remaining > lengths[index]!) {
      remaining -= lengths[index]!;
      index++;
    }
    const fraction = remaining / lengths[index]!;
    const [x0, y0] = corners[index]!;
    const [x1, y1] = corners[index + 1]!;
    context.beginPath();
    context.arc(x0 + (x1 - x0) * fraction, y0 + (y1 - y0) * fraction, 2.3, 0, 7);
    context.fill();
  }
};

const drawLamp = (context: Context, lampX: number, lampY: number, wavelength: number, intensity: number) => {
  const colour = wavelengthColor(wavelength);

  context.fillStyle = '#3a4560';
  context.beginPath();
  context.moveTo(lampX - 13, lampY - 16);
  context.lineTo(lampX + 13, lampY - 16);
  context.lineTo(lampX + 9, lampY + 6);
  context.lineTo(lampX - 9, lampY + 6);
  context.closePath();
  context.fill();
  context.fillStyle = intensity > 0 ? colour : palette.axis;
  context.beginPath();
  context.arc(lampX, lampY + 6, 8, 0, Math.PI);
  context.fill();

  const band = wavelength < 380 ? ' · ultraviolet' : wavelength > 700 ? ' · deep red' : '';
  drawRichText(context, plain(`${fixed(wavelength, 0)} nm${band}`), lampX + 20, lampY - 2, palette.muted, 11);
  drawRichText(context, plain('lamp'), lampX + 20, lampY - 15, palette.muted, 10);
};

const drawBeam = (context: Context, lampX: number, lampY: number, faceX: number, centreY: number, half: number, scene: PhotoelectricScene) => {
  if (scene.intensity <= 0) return;

  const colour = wavelengthColor(wavelengthNm(scene.frequency));
  context.save();
  context.globalAlpha = 0.1 + (0.42 * scene.intensity) / 100;
  context.fillStyle = colour;
  context.beginPath();
  context.moveTo(lampX - 7, lampY + 6);
  context.lineTo(lampX + 7, lampY + 10);
  context.lineTo(faceX, centreY + half);
  context.lineTo(faceX, centreY - half);
  context.closePath();
  context.fill();
  context.restore();

  const count = 4 + Math.round(scene.intensity / 20);
  for (let i = 0; i < count; i++) {
    const targetY = centreY - half + ((i + 0.5) / count) * 2 * half;
    const progress = (scene.clock / 0.7 + i / count) % 1;
    const startY = lampY + 10;
    const x = lampX + (faceX - lampX) * progress * 0.84;
    const y = startY + (targetY - startY) * progress * 0.84;

    // Every photon travels at c, so every trail is the same length. White keeps it visible against the beam.
    const tailX = x - (faceX - lampX) * PHOTON_TRAIL;
    const tailY = y - (targetY - startY) * PHOTON_TRAIL;
    const trail = context.createLinearGradient(tailX, tailY, x, y);
    trail.addColorStop(0, 'rgba(255,255,255,0)');
    trail.addColorStop(1, 'rgba(255,255,255,.85)');
    context.strokeStyle = trail;
    context.lineWidth = 2.5;
    context.beginPath();
    context.moveTo(tailX, tailY);
    context.lineTo(x, y);
    context.stroke();
    wavy(context, x, y, x + (faceX - lampX) * 0.14, y + (targetY - startY) * 0.14, colour);
  }
};

const drawTube = (context: Context, tubeX: number, tubeY: number, tubeWidth: number, tubeHeight: number) => {
  const x = tubeX - 24;
  const y = tubeY - 16;
  const width = tubeWidth + 48;
  const height = tubeHeight + 32;
  const radius = height / 2;

  context.beginPath();
  context.moveTo(x + radius, y);
  context.lineTo(x + width - radius, y);
  context.arc(x + width - radius, y + radius, radius, -Math.PI / 2, Math.PI / 2);
  context.lineTo(x + radius, y + height);
  context.arc(x + radius, y + radius, radius, Math.PI / 2, Math.PI * 1.5);
  context.closePath();
  context.fillStyle = 'rgba(135,187,236,.07)';
  context.fill();
  context.strokeStyle = '#7385a8';
  context.lineWidth = 2.2;
  context.stroke();

  return { left: x, right: x + width };
};

const drawPhotoelectrons = (context: Context, scene: PhotoelectricScene, emitterX: number, collectorX: number, tubeY: number, tubeHeight: number) => {
  scene.electrons.forEach((electron) => {
    const x = emitterX + 10 + electron.x * (collectorX - emitterX - 14);
    const y = tubeY + tubeHeight * 0.2 + electron.y * tubeHeight * 0.6;
    const rgb = electron.direction > 0 ? FORWARD_RGB : BACK_RGB;

    // Trail length shows speed, which goes as the square root of the kinetic energy here, so the collector voltage changes it.
    const kinetic = Math.max(electron.startEnergy + scene.voltage * electron.x, 0);
    const length = Math.min(40, 14 * Math.sqrt(kinetic));
    const tailX = x - electron.direction * length;
    const trail = context.createLinearGradient(tailX, y, x, y);
    trail.addColorStop(0, `rgba(${rgb},0)`);
    trail.addColorStop(1, `rgba(${rgb},.9)`);
    context.strokeStyle = trail;
    context.lineWidth = 3;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(tailX, y);
    context.lineTo(x, y);
    context.stroke();

    context.fillStyle = `rgb(${rgb})`;
    context.strokeStyle = '#05070d';
    context.lineWidth = 1.2;
    context.beginPath();
    context.arc(x, y, 4, 0, 7);
    context.fill();
    context.stroke();
  });
};

/** Draws the tube, circuit and meters, and returns the room left for the graph. */
const drawCircuit = (context: Context, width: number, isNarrow: boolean, scene: PhotoelectricScene) => {
  const circuitWidth = isNarrow ? width : width * 0.52;
  const tubeX = circuitWidth * 0.2;
  const tubeWidth = circuitWidth * 0.6;
  const tubeY = 92;
  const tubeHeight = 118;
  const centreY = tubeY + tubeHeight / 2;
  const emitterX = tubeX + 12;
  const collectorX = tubeX + tubeWidth - 12;
  const leftX = tubeX - 46;
  const rightX = tubeX + tubeWidth + 46;
  const ammeterY = tubeY + tubeHeight + 44;
  const voltmeterY = tubeY + tubeHeight + 98;
  const supplyY = tubeY + tubeHeight + 158;
  const supplyX = (leftX + rightX) / 2;
  const plateHalf = tubeHeight * 0.36;
  const lampX = emitterX + 52;
  const lampY = 30;

  context.strokeStyle = WIRE;
  context.lineWidth = 2;
  context.lineJoin = 'round';
  context.setLineDash([]);
  context.beginPath();
  context.moveTo(emitterX - 2, centreY);
  context.lineTo(leftX, centreY);
  context.lineTo(leftX, supplyY);
  context.lineTo(rightX, supplyY);
  context.lineTo(rightX, centreY);
  context.lineTo(collectorX + 2, centreY);
  context.stroke();
  context.fillStyle = METER_RIM;
  [leftX, rightX].forEach((x) => {
    context.beginPath();
    context.arc(x, voltmeterY, 3.4, 0, 7);
    context.fill();
  });

  drawCircuitElectrons(
    context,
    [
      [collectorX + 2, centreY],
      [rightX, centreY],
      [rightX, supplyY],
      [leftX, supplyY],
      [leftX, centreY],
      [emitterX - 2, centreY],
    ],
    scene,
  );
  drawBeam(context, lampX, lampY, emitterX + 5, centreY, plateHalf, scene);
  drawLamp(context, lampX, lampY, wavelengthNm(scene.frequency), scene.intensity);
  const tube = drawTube(context, tubeX, tubeY, tubeWidth, tubeHeight);

  drawRichText(context, plain('electrons'), tubeX + tubeWidth / 2, tubeY + 14, INK, 12, 'center');
  drawRichText(context, plain('trail length = speed'), tubeX + tubeWidth / 2, tubeY + tubeHeight + 70, palette.muted, 9, 'center');
  drawRichText(context, plain('evacuated quartz tube'), tubeX + tubeWidth / 2, tubeY + tubeHeight + 52, palette.muted, 10, 'center');
  drawRichText(context, plain('−'), tube.left - 14, centreY - 9, palette.yellow, 20, 'center');
  drawRichText(context, plain('+'), tube.right + 14, centreY - 9, palette.yellow, 20, 'center');

  context.fillStyle = scene.metal.color;
  context.fillRect(emitterX - 4, centreY - plateHalf, 9, plateHalf * 2);
  context.strokeStyle = '#05070d';
  context.lineWidth = 1.5;
  context.strokeRect(emitterX - 4, centreY - plateHalf, 9, plateHalf * 2);
  context.fillStyle = '#2a3146';
  context.fillRect(collectorX - 4, centreY - plateHalf, 9, plateHalf * 2);
  context.strokeStyle = WIRE;
  context.strokeRect(collectorX - 4, centreY - plateHalf, 9, plateHalf * 2);
  drawRichText(context, plain(scene.metal.name), emitterX + 14, tubeY + tubeHeight + 32, scene.metal.color, 11, 'center');
  drawRichText(context, plain('collector'), collectorX - 4, tubeY + tubeHeight + 32, palette.muted, 11, 'center');

  drawPhotoelectrons(context, scene, emitterX, collectorX, tubeY, tubeHeight);

  drawMeter(context, rightX, ammeterY, 'µA');
  drawRichText(context, plain(`${fixed(scene.current, 2)} µA`), rightX - 24, ammeterY + 5, palette.yellow, 14, 'right');
  drawRichText(context, plain('microammeter'), rightX - 24, ammeterY + 20, palette.muted, 10, 'right');
  drawSupply(context, supplyX, supplyY, scene.voltage);

  // The voltmeter leads go on after the supply, which paints over its own area.
  context.strokeStyle = WIRE;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(supplyX - 34, supplyY);
  context.lineTo(supplyX - 34, supplyY + 40);
  context.lineTo(supplyX + 34, supplyY + 40);
  context.lineTo(supplyX + 34, supplyY);
  context.stroke();
  context.fillStyle = METER_RIM;
  [supplyX - 34, supplyX + 34].forEach((x) => {
    context.beginPath();
    context.arc(x, supplyY, 3, 0, 7);
    context.fill();
  });
  drawMeter(context, supplyX, supplyY + 40, 'V');
  drawRichText(context, plain(`${scene.voltage > 0 ? '+' : ''}${fixed(scene.voltage, 2)} V`), supplyX + 46, supplyY + 45, palette.yellow, 14);
  drawRichText(context, plain('voltmeter'), supplyX - 46, supplyY + 45, palette.muted, 10, 'right');

  return { circuitWidth, circuitBottom: supplyY + 30 };
};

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

  const labelFrequency = thresholdFrequency(1.5 + workFunction) / FREQUENCY_UNIT;
  if (labelFrequency < FREQUENCY_MAX) drawRichText(context, plain(metal.name), toX(labelFrequency) + 5, toY(1.5) - 6, metal.color, 10);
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
  drawRichText(context, scene.yAxis === 'v' ? 'intercept = −φ/e' : 'intercept = −φ', toX(0) + 6, toY(valueAt(0)) - 6, palette.red, 10);
};

const drawGraph = (context: Context, area: PlotArea, scene: PhotoelectricScene) => {
  const { x, y, width, height } = area;
  const { toX, toY } = plotFrame(context, area, { xMin: 0, xMax: FREQUENCY_MAX, yMin: GRAPH_ENERGY_MIN, yMax: GRAPH_ENERGY_MAX }, { y: '', x: plain('f (×10¹⁴ Hz)') });
  const phi = scene.metal.workFunction;
  const kinetic = maxKineticEnergy(scene.frequency, phi);

  drawRichText(context, plain('click the graph to take a reading'), x + 8, y + 14, palette.muted, 10);
  for (let tick = 0; tick <= FREQUENCY_MAX; tick += 5) drawRichText(context, plain(String(tick)), toX(tick), y + height + 13, palette.muted, 10, 'center');
  GRAPH_TICKS.forEach((value) => {
    line(context, x - 4, toY(value), x, toY(value), palette.axis, 1);
    drawRichText(context, plain(scene.yAxis === 'j' ? (value * JOULE_LABEL_FACTOR).toFixed(1) : String(value)), x - 7, toY(value) + 4, palette.muted, 10, 'right');
  });
  drawRichText(context, `${ZERO_WIDTH}${yAxisTitle(scene.yAxis)}`, x + 4, y - 8, INK, 11);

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
  drawRichText(context, `${scene.yAxis === 'v' ? 'V_s = 0 V' : 'E_k = 0'} for λ > ${fixed(thresholdWavelengthNm(phi), 0)} nm (no emission)`, toX(0) + 8, toY(0) + 17, palette.cyan, 10);

  FADED_METALS.filter((workFunction) => workFunction !== phi).forEach((workFunction) => drawFadedMetal(context, workFunction, toX, toY));

  scene.points.forEach((point) => {
    const colour = point.workFunction === phi ? palette.yellow : palette.grey;
    context.strokeStyle = colour;
    context.fillStyle = colour;
    context.lineWidth = 2;
    context.beginPath();
    context.arc(toX(point.frequency / FREQUENCY_UNIT), toY(point.kinetic), point.isZero ? 5 : 4.5, 0, 7);
    if (point.isZero) context.stroke();
    else context.fill();
  });
  context.strokeStyle = palette.cyan;
  context.lineWidth = 2;
  context.beginPath();
  context.arc(toX(scene.frequency / FREQUENCY_UNIT), toY(Math.max(kinetic, 0)), 7, 0, 7);
  context.stroke();

  drawFit(context, area, scene, toX, toY);
};

/** Draws the whole canvas and returns where the graph is, for click handling. */
export const drawPhotoelectric = (context: Context, width: number, height: number, isNarrow: boolean, scene: PhotoelectricScene): GraphArea => {
  clear(context, width, height);
  const { circuitWidth, circuitBottom } = drawCircuit(context, width, isNarrow, scene);
  const area: GraphArea = isNarrow
    ? { x: 46, y: circuitBottom + 60, width: width - 46 - 24, height: height - (circuitBottom + 60) - 40 }
    : { x: circuitWidth + 40, y: 24, width: width - circuitWidth - 40 - 24, height: height - 70 };
  drawGraph(context, area, scene);

  return area;
};
