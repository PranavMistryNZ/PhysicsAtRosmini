import { arrow, wavelengthColor, wavy, type PlotArea } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { drawGrip } from '../../../simulation/grip';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { wavelengthNm } from './photoelectric';
import type { PhotoelectricScene } from './photoelectricDrawing';

type Context = CanvasRenderingContext2D;

const INK = palette.ink;
const WIRE = '#8a96b0';
const METER_FACE = '#141c30';
const METER_RIM = '#c0c8d8';
const TURNED_BACK = '#ff9eb5';
const FORWARD_RGB = '120,217,247';
const BACK_RGB = '255,158,181';
/** Photon trail length, as a fraction of the lamp-to-plate distance. */
const PHOTON_TRAIL = 0.12;
const EMITTER_CURVE_DEPTH = 13;
const EMITTER_THICKNESS = 7;

const ZERO_WIDTH = '​';
const plain = (text: string) => `${ZERO_WIDTH}${text}`;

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

const drawSupply = (context: Context, centreX: number, wireY: number, voltage: number, isDragged: boolean) => {
  context.fillStyle = palette.background;
  context.fillRect(centreX - 34, wireY - 16, 68, 32);
  if (isDragged) {
    context.save();
    context.fillStyle = 'rgba(240,166,106,0.14)';
    context.strokeStyle = palette.orange;
    context.lineWidth = 1.5;
    context.fillRect(centreX - 40, wireY - 24, 80, 48);
    context.strokeRect(centreX - 40, wireY - 24, 80, 48);
    context.restore();
  }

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
  // The arrow through the cells is the variable-supply symbol, so the grip sits below, clear of its head.
  drawGrip(context, centreX + 20, wireY + 24);

  if (voltage !== 0) {
    drawRichText(context, plain(direction > 0 ? '+' : '−'), centreX + 46, wireY - 8, palette.yellow, 15, 'center');
    drawRichText(context, plain(direction > 0 ? '−' : '+'), centreX - 46, wireY - 8, palette.yellow, 15, 'center');
  }
  drawRichText(context, plain('variable d.c. supply'), centreX, wireY - 30, palette.muted, 10, 'center');
  const note = voltage < 0 ? 'collector negative: electrons are repelled' : voltage > 0 ? 'collector positive: electrons are attracted' : 'no applied voltage';
  drawRichText(context, plain(note), centreX, wireY - 44, voltage < 0 ? TURNED_BACK : palette.muted, 10, 'center');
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

const drawLamp = (context: Context, lampX: number, lampY: number, scene: PhotoelectricScene) => {
  const wavelength = wavelengthNm(scene.frequency);

  if (scene.drag === 'lamp') {
    context.save();
    context.fillStyle = 'rgba(240,166,106,0.14)';
    context.strokeStyle = palette.orange;
    context.lineWidth = 1.5;
    context.fillRect(lampX - 30, lampY - 20, 48, 38);
    context.strokeRect(lampX - 30, lampY - 20, 48, 38);
    context.restore();
  }

  context.fillStyle = '#3a4560';
  context.beginPath();
  context.moveTo(lampX - 13, lampY - 16);
  context.lineTo(lampX + 13, lampY - 16);
  context.lineTo(lampX + 9, lampY + 6);
  context.lineTo(lampX - 9, lampY + 6);
  context.closePath();
  context.fill();
  context.fillStyle = scene.intensity > 0 ? wavelengthColor(wavelength) : palette.axis;
  context.beginPath();
  context.arc(lampX, lampY + 6, 8, 0, Math.PI);
  context.fill();
  drawGrip(context, lampX - 20, lampY - 4);

  const band = wavelength < 380 ? ' · ultraviolet' : wavelength > 700 ? ' · deep red' : '';
  drawRichText(context, plain(`${fixed(wavelength, 0)} nm${band}`), lampX + 20, lampY + 2, palette.muted, 11);
  drawRichText(context, plain('lamp'), lampX + 20, lampY - 11, palette.muted, 10);
};

const fillQuad = (context: Context, corners: readonly (readonly [number, number])[], color: string, alpha: number) => {
  context.save();
  context.globalAlpha = alpha;
  context.fillStyle = color;
  context.beginPath();
  corners.forEach(([px, py], index) => (index ? context.lineTo(px, py) : context.moveTo(px, py)));
  context.closePath();
  context.fill();
  context.restore();
};

const drawBeam = (context: Context, lampX: number, lampY: number, faceX: number, centreY: number, half: number, scene: PhotoelectricScene) => {
  const beamColor = wavelengthColor(wavelengthNm(scene.frequency));

  if (scene.intensity > 0) {
    const alpha = 0.1 + (0.42 * scene.intensity) / 100;
    fillQuad(context, [[lampX - 7, lampY + 6], [lampX + 7, lampY + 10], [faceX, centreY + half], [faceX, centreY - half]], beamColor, alpha);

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
      wavy(context, x, y, x + (faceX - lampX) * 0.14, y + (targetY - startY) * 0.14, beamColor);
    }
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

const drawCurvedEmitter = (context: Context, emitterX: number, centreY: number, halfSpan: number, color: string) => {
  const radius = (halfSpan * halfSpan + EMITTER_CURVE_DEPTH * EMITTER_CURVE_DEPTH) / (2 * EMITTER_CURVE_DEPTH);
  const angle = Math.asin(halfSpan / radius);
  const arcCenterX = emitterX + radius;

  context.beginPath();
  context.arc(arcCenterX, centreY, radius, Math.PI - angle, Math.PI + angle);
  context.arc(arcCenterX, centreY, radius - EMITTER_THICKNESS, Math.PI + angle, Math.PI - angle, true);
  context.closePath();
  context.fillStyle = color;
  context.fill();
  context.strokeStyle = '#05070d';
  context.lineWidth = 1.5;
  context.stroke();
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
export const drawCircuit = (context: Context, width: number, isNarrow: boolean, scene: PhotoelectricScene) => {
  const circuitWidth = isNarrow ? width : width * 0.52;
  const tubeX = circuitWidth * 0.2;
  const tubeWidth = circuitWidth * 0.6;
  const tubeY = 104;
  const tubeHeight = 114;
  const centreY = tubeY + tubeHeight / 2;
  const emitterX = tubeX + 12;
  const collectorX = tubeX + tubeWidth - 12;
  const leftX = tubeX - 46;
  const rightX = tubeX + tubeWidth + 46;
  const ammeterY = tubeY + tubeHeight + 42;
  const voltmeterY = tubeY + tubeHeight + 96;
  const supplyY = tubeY + tubeHeight + 154;
  const supplyX = (leftX + rightX) / 2;
  const plateHalf = tubeHeight * 0.36;
  const collectorHalf = plateHalf * 0.48;
  const lampX = emitterX + 76;
  const lampY = 24;

  context.strokeStyle = WIRE;
  context.lineWidth = 2;
  context.lineJoin = 'round';
  context.setLineDash([]);
  context.beginPath();
  context.moveTo(emitterX, centreY);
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
      [emitterX, centreY],
    ],
    scene,
  );
  drawBeam(context, lampX, lampY, emitterX + 8, centreY, plateHalf * 0.85, scene);
  drawLamp(context, lampX, lampY, scene);
  const tube = drawTube(context, tubeX, tubeY, tubeWidth, tubeHeight);

  drawRichText(context, plain('electrons'), tubeX + tubeWidth / 2, tubeY + 14, INK, 12, 'center');
  drawRichText(context, plain('evacuated quartz tube'), tubeX + tubeWidth / 2, tubeY + tubeHeight + 56, palette.muted, 10, 'center');
  drawRichText(context, plain('trail length = speed'), tubeX + tubeWidth / 2, tubeY + tubeHeight + 70, palette.muted, 9, 'center');
  drawRichText(context, plain('−'), tube.left - 14, centreY - 9, palette.yellow, 20, 'center');
  drawRichText(context, plain('+'), tube.right + 14, centreY - 9, palette.yellow, 20, 'center');

  drawCurvedEmitter(context, emitterX, centreY, plateHalf, scene.metal.color);
  context.fillStyle = '#36425c';
  context.fillRect(collectorX - 3, centreY - collectorHalf, 6, collectorHalf * 2);
  context.strokeStyle = WIRE;
  context.lineWidth = 1.5;
  context.strokeRect(collectorX - 3, centreY - collectorHalf, 6, collectorHalf * 2);
  drawRichText(context, plain('emitter plate'), emitterX + 14, tubeY + tubeHeight + 28, INK, 10, 'center');
  drawRichText(context, plain(scene.metal.name), emitterX + 14, tubeY + tubeHeight + 41, scene.metal.color, 11, 'center');
  drawRichText(context, plain('collector plate'), collectorX - 6, tubeY + tubeHeight + 28, palette.muted, 10, 'center');

  drawPhotoelectrons(context, scene, emitterX, collectorX, tubeY, tubeHeight);

  drawMeter(context, rightX, ammeterY, 'µA');
  drawRichText(context, plain(`${fixed(scene.current, 2)} µA`), rightX - 24, ammeterY + 5, palette.yellow, 14, 'right');
  drawRichText(context, plain('microammeter'), rightX - 24, ammeterY + 20, palette.muted, 10, 'right');
  drawSupply(context, supplyX, supplyY, scene.voltage, scene.drag === 'supply');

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

  const lampArea: PlotArea = { x: lampX - 30, y: lampY - 20, width: 52, height: 40 };
  const supplyArea: PlotArea = { x: supplyX - 42, y: supplyY - 28, width: 84, height: 62 };

  return { circuitWidth, circuitBottom: supplyY + 30, lamp: lampArea, supply: supplyArea };
};
