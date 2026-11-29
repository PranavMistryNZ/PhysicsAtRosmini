import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../simulation/controls';
import { clear } from '../../simulation/drawing';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { MAX_NEUTRONS, MAX_PROTONS, cellAt, chartGeometry, isInsideChart, nuclideReadings, type ChartGeometry } from './isotopes';
import { isInStableBand } from './physics';

const BAND_FILL = 'rgba(240, 166, 106, 0.28)';

export const IsotopeBuilder = () => {
  const [protons, setProtons] = useState(6);
  const [neutrons, setNeutrons] = useState(6);
  const chart = useRef<ChartGeometry>(chartGeometry(900, 420));
  const isDragging = useRef(false);
  const readings = nuclideReadings(protons, neutrons);

  const moveTo = (event: PointerEvent<HTMLCanvasElement>) => {
    const { offsetX, offsetY } = event.nativeEvent;
    const cell = cellAt(chart.current, offsetX, offsetY);
    setNeutrons(cell.neutrons);
    setProtons(cell.protons);
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!isInsideChart(chart.current, event.nativeEvent.offsetX, event.nativeEvent.offsetY)) return;
    isDragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    moveTo(event);
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (isDragging.current) moveTo(event);
  };

  const onPointerUp = () => {
    isDragging.current = false;
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const geometry = chartGeometry(width, height);
    chart.current = geometry;
    const { left, right, top, bottom, cellWidth, cellHeight } = geometry;

    for (let z = 1; z <= MAX_PROTONS; z++) {
      for (let n = 0; n <= MAX_NEUTRONS; n++) {
        context.fillStyle = isInStableBand(z, n) ? BAND_FILL : palette.grid;
        context.fillRect(left + n * cellWidth + 1, bottom - (z + 1) * cellHeight + 1, cellWidth - 2, cellHeight - 2);
      }
    }

    context.strokeStyle = palette.axis;
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(left, top);
    context.lineTo(left, bottom);
    context.lineTo(right, bottom);
    context.stroke();

    for (let n = 0; n <= MAX_NEUTRONS; n += 5) drawRichText(context, String(n), left + (n + 0.5) * cellWidth, bottom + 16, palette.muted, 10, 'center', 'alphabetic');
    for (let z = 5; z <= MAX_PROTONS; z += 5) drawRichText(context, String(z), left - 8, bottom - (z + 0.5) * cellHeight + 4, palette.muted, 10, 'right', 'alphabetic');
    drawRichText(context, 'neutrons, N →', right, bottom + 30, palette.muted, 10, 'right', 'alphabetic');
    drawRichText(context, 'protons, Z ↑', left - 40, top + 4, palette.muted, 10, 'left', 'alphabetic');
    drawRichText(context, 'shaded = N within 1 of Z (a rough guide for light nuclei)', left + 6, top + 16, palette.ink, 10, 'left', 'alphabetic');

    const x = left + (neutrons + 0.5) * cellWidth;
    const y = bottom - (protons + 0.5) * cellHeight;
    context.fillStyle = palette.background;
    context.strokeStyle = palette.orange;
    context.lineWidth = 2.5;
    context.beginPath();
    context.arc(x, y, 8, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.fillStyle = palette.orange;
    context.beginPath();
    context.arc(x, y, 3, 0, Math.PI * 2);
    context.fill();
  };

  return (
    <div>
      <SimulationCanvas
        label="A chart of nuclides with protons up the side and neutrons across, with a draggable marker"
        height={{ wide: 420, narrow: 320 }}
        onDraw={draw}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      />
      <ControlBar>
        <SliderControl label="Protons, Z" value={protons} text={String(protons)} min={1} max={MAX_PROTONS} step={1} onChange={setProtons} />
        <SliderControl label="Neutrons, N" value={neutrons} text={String(neutrons)} min={0} max={MAX_NEUTRONS} step={1} onChange={setNeutrons} />
        <Readout>
          Nuclide <strong>{readings.nuclide}</strong> · Notation <strong>{readings.notation}</strong> · Element <strong>{readings.element}</strong> · Stability guide{' '}
          <strong>{readings.band}</strong>
          <br />
          <MathText>{readings.note}</MathText>
        </Readout>
      </ControlBar>
    </div>
  );
};
