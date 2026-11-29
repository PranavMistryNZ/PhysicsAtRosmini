import Box from '@mui/material/Box';
import { useState } from 'react';
import { MathText } from '../../components/content/MathText';
import { Note } from '../../components/content/Note';
import { ControlBar, Readout, SliderControl } from '../../simulation/controls';
import { clear, line } from '../../simulation/drawing';
import { fmt } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { RANGE_X_MAX, RANGE_Y_MAX, rangeData, rangeFit, rangeLaw } from './shapes';

const PLAIN = '​';
const MIN_GAP = 5;
const STRAIGHT_ENOUGH = 0.99;

const drawRange = ({ context, width, height }: CanvasFrame, lower: number, upper: number, fit: NonNullable<ReturnType<typeof rangeFit>>) => {
  clear(context, width, height);
  const x0 = 46;
  const x1 = width - 18;
  const y0 = 16;
  const y1 = height - 34;
  const toX = (x: number) => x0 + (x / RANGE_X_MAX) * (x1 - x0);
  const toY = (y: number) => y1 - (y / RANGE_Y_MAX) * (y1 - y0);

  context.strokeStyle = palette.axis;
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(x0, y0);
  context.lineTo(x0, y1);
  context.lineTo(x1, y1);
  context.stroke();
  drawRichText(context, `${PLAIN}x (m)`, x1, y1 + 26, palette.muted, 10, 'right');
  drawRichText(context, `${PLAIN}y (J)`, x0 + 6, y0 + 12, palette.muted, 10);

  context.fillStyle = palette.grid;
  context.fillRect(toX(lower), y0, toX(upper) - toX(lower), y1 - y0);

  context.strokeStyle = palette.grid;
  context.lineWidth = 1.5;
  context.setLineDash([5, 5]);
  context.beginPath();
  for (let step = 0; step <= 120; step++) {
    const x = (RANGE_X_MAX * step) / 120;
    if (step) context.lineTo(toX(x), toY(rangeLaw(x)));
    else context.moveTo(toX(x), toY(rangeLaw(x)));
  }
  context.stroke();
  context.setLineDash([]);

  line(context, toX(lower), toY(fit.m * lower + fit.c), toX(upper), toY(fit.m * upper + fit.c), palette.orange, 2.4);
  rangeData().forEach(({ x, y }) => {
    context.beginPath();
    context.arc(toX(x), toY(y), 4, 0, Math.PI * 2);
    context.fillStyle = x >= lower && x <= upper ? palette.cyan : palette.axis;
    context.fill();
  });
};

export const RangeTrap = () => {
  const [lowerTenths, setLowerTenths] = useState(20);
  const [upperTenths, setUpperTenths] = useState(80);
  const lower = lowerTenths / 10;
  const upper = upperTenths / 10;
  const fit = rangeFit(lower, upper)!;
  const middleGradient = (lower + upper) / 2;

  // The upper limit is kept above the lower one, so the slider that was not moved gives way.
  const changeLower = (value: number) => {
    setLowerTenths(value);
    if (upperTenths <= value + MIN_GAP) setUpperTenths(value + MIN_GAP);
  };
  const changeUpper = (value: number) => {
    setUpperTenths(Math.max(value, lowerTenths + MIN_GAP));
  };

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <SimulationCanvas label="A curved relationship with a chosen range highlighted and a line of best fit over that range" height={{ wide: 420, narrow: 360 }} onDraw={(frame) => drawRange(frame, lower, upper, fit)} />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
        <ControlBar>
          <SliderControl label="Lower limit of data" value={lowerTenths} text={`${lower.toFixed(1)} m`} min={0} max={90} step={5} onChange={changeLower} />
          <SliderControl label="Upper limit of data" value={upperTenths} text={`${upper.toFixed(1)} m`} min={10} max={100} step={5} onChange={changeUpper} />
        </ControlBar>
        <Box sx={{ display: 'grid', gap: 1 }}>
          <Readout>
            r² over this range: <strong>{fmt(fit.r2, 4)}</strong>
            <br />
            Gradient of the line: <strong>{fmt(fit.m, 3)} J m⁻¹</strong>
            <br />
            Range used: <strong>{(upper - lower).toFixed(1)} m wide</strong>
          </Readout>
          <Note role="status">
            <MathText>
              {fit.r2 > STRAIGHT_ENOUGH
                ? `Over this range r² = ${fmt(fit.r2, 3)}, so the line looks very good. But the true law is $E = \\tfrac{1}{2}x^{2}$, which curves. A short range can look linear even when the whole relationship is not. Widen the range to see the curve. The dashed line is the true curve. Its gradient varies across the range (the local gradient at the middle here is about ${middleGradient.toFixed(1)}).`
                : `Over this range the curve is clearly visible. Use a wide range, so the curve is obvious, and check the shape before fitting a line. The dashed line is the true curve. Its gradient varies across the range (the local gradient at the middle here is about ${middleGradient.toFixed(1)}).`}
            </MathText>
          </Note>
        </Box>
      </Box>
    </Box>
  );
};
