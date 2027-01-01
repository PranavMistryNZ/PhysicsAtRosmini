import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { line } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { clamp, dot, pointerOnCanvas } from './canvasKit';
import { MAP_WIDTH_M, MAX_LISTENER_X, MIN_LISTENER_Y, SPEAKER_ROW_M, SOUND_SPEED, averageLoudness, soundReading, soundWorking } from './soundMaths';

/** The map is computed on cells this many CSS pixels wide, then scaled up smoothly. */
const CELL_PX = 3;
const WAVE_RATE = 2 * Math.PI * 0.9;
const BYTES_PER_PIXEL = 4;
const OPAQUE = 255;
/** Room for the "scale: 1 m" label when one metre is narrower than the text. */
const SCALE_LABEL_PX = 64;

const mapBuffer = document.createElement('canvas');

/** Top view of a loudspeaker: magnet at the back, cone opening into the room below `frontY`; the name sits on the outer side. */
const drawSpeaker = (context: CanvasRenderingContext2D, x: number, frontY: number, name: string, align: 'left' | 'right') => {
  context.fillStyle = palette.orange;
  context.fillRect(x - 5, frontY - 16, 10, 7);
  context.beginPath();
  context.moveTo(x - 5, frontY - 9);
  context.lineTo(x + 5, frontY - 9);
  context.lineTo(x + 11, frontY);
  context.lineTo(x - 11, frontY);
  context.closePath();
  context.fill();

  const labelX = align === 'right' ? x - 15 : x + 15;
  drawRichText(context, name, labelX, frontY - 5, '#ffffff', 12, align);
};

const drawMap = ({ context, width, height }: CanvasFrame, hertz: number, separation: number, listenerX: number, listenerY: number, isAntiphase: boolean, isAverage: boolean, seconds: number) => {
  const scale = width / MAP_WIDTH_M;
  const columns = Math.ceil(width / CELL_PX);
  const rows = Math.ceil(height / CELL_PX);
  const wavelength = SOUND_SPEED / hertz;
  const phaseShift = isAntiphase ? Math.PI : 0;
  const k = (2 * Math.PI) / wavelength;
  const bufferContext = mapBuffer.getContext('2d');
  if (!bufferContext) throw new Error('draw sound map: the 2d canvas context is unavailable');

  mapBuffer.width = columns;
  mapBuffer.height = rows;
  const image = bufferContext.createImageData(columns, rows);

  for (let j = 0; j < rows; j++) {
    const metresY = ((j + 0.5) * CELL_PX) / scale - SPEAKER_ROW_M;
    for (let i = 0; i < columns; i++) {
      const metresX = ((i + 0.5) * CELL_PX) / scale - MAP_WIDTH_M / 2;
      const first = Math.hypot(metresX + separation / 2, metresY);
      const second = Math.hypot(metresX - separation / 2, metresY);
      let level = 0;
      if (metresY > 0) {
        level = isAverage
          ? averageLoudness(first - second, wavelength, isAntiphase)
          : (Math.cos(k * first - seconds * WAVE_RATE) + Math.cos(k * second - seconds * WAVE_RATE + phaseShift)) / 4 + 0.5;
      }

      const offset = (j * columns + i) * BYTES_PER_PIXEL;
      image.data[offset] = isAverage ? 20 + 100 * level : 18 + 110 * level;
      image.data[offset + 1] = isAverage ? 30 + 190 * level : 26 + 200 * level;
      image.data[offset + 2] = isAverage ? 60 + 190 * level : 55 + 200 * level;
      image.data[offset + 3] = OPAQUE;
    }
  }

  bufferContext.putImageData(image, 0, 0);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.drawImage(mapBuffer, 0, 0, columns * CELL_PX, rows * CELL_PX);

  const toX = (metres: number) => (metres + MAP_WIDTH_M / 2) * scale;
  const toY = (metres: number) => (metres + SPEAKER_ROW_M) * scale;
  context.strokeStyle = 'rgba(255,255,255,.7)';
  context.lineWidth = 1.2;
  context.setLineDash([5, 4]);
  context.beginPath();
  context.moveTo(toX(-separation / 2), toY(0));
  context.lineTo(toX(listenerX), toY(listenerY));
  context.moveTo(toX(separation / 2), toY(0));
  context.lineTo(toX(listenerX), toY(listenerY));
  context.stroke();
  context.setLineDash([]);
  drawSpeaker(context, toX(-separation / 2), toY(0), 'speaker S₁', 'right');
  drawSpeaker(context, toX(separation / 2), toY(0), 'speaker S₂', 'left');
  dot(context, toX(listenerX), toY(listenerY), 8, '#ff5c7a');
  context.strokeStyle = '#ffffff';
  context.lineWidth = 2;
  context.stroke();
  drawRichText(context, 'listener P', toX(listenerX) + 12, toY(listenerY) + 4, '#ffffff', 12, 'left');

  const boxWidth = Math.max(scale, SCALE_LABEL_PX) + 16;
  const boxCentre = width - 6 - boxWidth / 2;
  const barLeft = boxCentre - scale / 2;
  const barRight = boxCentre + scale / 2;
  const barY = height - 10;
  context.fillStyle = 'rgba(0,0,0,.55)';
  context.fillRect(boxCentre - boxWidth / 2, height - 34, boxWidth, 30);
  line(context, barLeft, barY, barRight, barY, '#ffffff', 2);
  line(context, barLeft, barY - 5, barLeft, barY + 3, '#ffffff', 2);
  line(context, barRight, barY - 5, barRight, barY + 3, '#ffffff', 2);
  drawRichText(context, 'scale: 1 m', boxCentre, barY - 9, '#ffffff', 12, 'center');
};

export const SoundInterference = () => {
  const [hertz, setHertz] = useState(340);
  const [separation, setSeparation] = useState(2);
  const [x, setX] = useState(0);
  const [y, setY] = useState(3.5);
  const [isAntiphase, setIsAntiphase] = useState(false);
  const [isAverage, setIsAverage] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const seconds = useRef(0);
  const reading = soundReading(hertz, separation, x, y, isAntiphase);

  const moveListener = (event: PointerEvent<HTMLCanvasElement>) => {
    const [pointerX, pointerY] = pointerOnCanvas(event);
    const { width } = event.currentTarget.getBoundingClientRect();
    const scale = width / MAP_WIDTH_M;
    setX(clamp(pointerX / scale - MAP_WIDTH_M / 2, -MAX_LISTENER_X, MAX_LISTENER_X));
    setY(Math.max(MIN_LISTENER_Y, pointerY / scale - SPEAKER_ROW_M));
  };

  return (
    <div>
      <SimulationCanvas
        label="Map of loud and quiet regions in front of two loudspeakers with a movable listener"
        height={{ wide: 340, narrow: 340 }}
        onAdvance={(delta) => (seconds.current += delta)}
        onDraw={(frame) => drawMap(frame, hertz, separation, x, y, isAntiphase, isAverage, seconds.current)}
        onPointerDown={moveListener}
      />
      <ControlBar>
        <SliderControl label="Frequency" value={hertz} text={`${hertz} Hz`} min={150} max={1200} step={10} onChange={setHertz} />
        <SliderControl label="Speaker separation d" value={separation} text={`${separation.toFixed(1)} m`} min={0.5} max={4} step={0.1} onChange={setSeparation} />
        <SliderControl label="Listener sideways position" value={x} text={`${x.toFixed(1)} m`} min={-MAX_LISTENER_X} max={MAX_LISTENER_X} step={0.05} onChange={setX} />
        <FormControlLabel control={<Checkbox checked={isAntiphase} onChange={(_, checked) => setIsAntiphase(checked)} />} label="Reverse one speaker's wires (antiphase)" />
        <FormControlLabel control={<Checkbox checked={isAverage} onChange={(_, checked) => setIsAverage(checked)} />} label="Show average loudness (freeze the waves)" />
        <Readout>
          λ = v/f = {reading.wavelength.toFixed(3)} m
          <br />
          S₁P = {reading.firstDistance.toFixed(2)} m · S₂P = {reading.secondDistance.toFixed(2)} m
          <br />
          Path difference = {reading.pathDifference.toFixed(3)} m = <strong>{reading.wavelengths.toFixed(2)} λ</strong>
          <br />
          {reading.verdict === 'loud' && (
            <>
              <strong>LOUD</strong> (constructive)
            </>
          )}
          {reading.verdict === 'quiet' && (
            <>
              <strong>QUIET</strong> (destructive)
            </>
          )}
          {reading.verdict === 'between' && 'in between'}
          {isAntiphase && (
            <>
              <br />
              <small>Speakers in antiphase: loud and quiet positions have swapped.</small>
            </>
          )}
        </Readout>
        <WorkingSteps steps={soundWorking(hertz, separation, x, y, isAntiphase)} />
      </ControlBar>
    </div>
  );
};
