import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { MathText } from '../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../simulation/controls';
import { arrow, clear, line } from '../../simulation/drawing';
import { fmt } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { texNumber } from '../../simulation/texNumber';
import { MAX_CURRENT_A, MAX_FIELD_T, MIN_CURRENT_A, MIN_FIELD_T, wireForce } from './magneticForce';

const LENGTH_M = 0.2;
const FIELD_ROW_GAP_PX = 48;
const FIELD_ARROW_PX = 110;
/** Below this share of the full force the wire counts as parallel to the field. */
const PARALLEL_SHARE = 0.01;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** A ⊗ symbol: the force points into the page. */
const intoPage = (context: CanvasRenderingContext2D, x: number, y: number, radius: number) => {
  const cross = radius * Math.SQRT1_2;
  context.strokeStyle = palette.red;
  context.lineWidth = 3;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.moveTo(x - cross, y - cross);
  context.lineTo(x + cross, y + cross);
  context.moveTo(x + cross, y - cross);
  context.lineTo(x - cross, y + cross);
  context.stroke();
};

export const AngledWireLab = () => {
  const [angleDeg, setAngleDeg] = useState(60);
  const [fieldT, setFieldT] = useState(0.3);
  const [amps, setAmps] = useState(5);

  const share = Math.sin(toRadians(angleDeg));
  const isParallel = share < PARALLEL_SHARE;
  const force = wireForce(fieldT, amps, LENGTH_M, angleDeg);
  const fullForce = wireForce(fieldT, amps, LENGTH_M);

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const isNarrow = width < NARROW_WIDTH_PX;
    const centerX = isNarrow ? width / 2 : width * 0.4;
    const centerY = height / 2 + 10;
    const reach = Math.min(width, height) * 0.4;
    const angle = toRadians(angleDeg);
    // Screen y runs down, so an angle measured anticlockwise from B has a negative y step.
    const alongX = Math.cos(angle);
    const alongY = -Math.sin(angle);

    context.globalAlpha = 0.35;
    for (let y = 40; y < height - 10; y += FIELD_ROW_GAP_PX) arrow(context, 12, y, width - 12, y, palette.blue, 1.5, 7);
    context.globalAlpha = 1;
    drawRichText(context, 'B (field to the right)', width - 12, 30, palette.blue, 12, 'right');
    const title = isNarrow ? `θ = ${angleDeg}°` : `ANGLE BETWEEN THE WIRE AND THE FIELD: θ = ${angleDeg}°`;
    drawRichText(context, title, 12, 22, palette.muted, 10);

    context.lineCap = 'round';
    line(context, centerX - reach * alongX, centerY - reach * alongY, centerX + reach * alongX, centerY + reach * alongY, palette.ink, 6);
    context.lineCap = 'butt';
    arrow(context, centerX + 0.5 * reach * alongX, centerY + 0.5 * reach * alongY, centerX + 0.9 * reach * alongX, centerY + 0.9 * reach * alongY, palette.orange, 3, 10);
    drawRichText(context, 'I', centerX + 0.75 * reach * alongX - 16, centerY + 0.75 * reach * alongY - 6, palette.orange, 14);

    context.strokeStyle = palette.muted;
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(centerX, centerY, 34, -angle, 0);
    context.stroke();
    if (!isParallel) drawRichText(context, 'θ', centerX + 48 * Math.cos(angle / 2), centerY - 48 * Math.sin(angle / 2) + 5, palette.ink, 14, 'center');

    // B split into the part along the wire and the part at right angles to it: a vector triangle.
    const alongLength = FIELD_ARROW_PX * Math.cos(angle);
    const alongTipX = centerX + alongLength * alongX;
    const alongTipY = centerY + alongLength * alongY;
    arrow(context, centerX, centerY, centerX + FIELD_ARROW_PX, centerY, palette.blue, 3, 10);
    drawRichText(context, 'B', centerX + FIELD_ARROW_PX + 8, centerY + 5, palette.blue, 14);
    if (Math.abs(alongLength) > 12) {
      arrow(context, centerX, centerY, alongTipX, alongTipY, palette.muted, 2.5, 9);
      if (!isNarrow) drawRichText(context, 'B cos θ: along the wire, no push', alongTipX - 8, alongTipY - 10, palette.muted, 11, 'right');
    }
    if (!isParallel) {
      arrow(context, alongTipX, alongTipY, centerX + FIELD_ARROW_PX, centerY, palette.green, 3, 10);
      drawRichText(context, isNarrow ? 'B sin θ' : 'B sin θ: at right angles, this part pushes', centerX + FIELD_ARROW_PX + 8, centerY + 26, palette.green, 12);
    }

    // On a narrow canvas the force sits low, on the side away from the wire's lower end.
    const forceX = isNarrow ? centerX + Math.sign(alongX || 1) * reach * 0.6 : width * 0.82;
    const forceY = isNarrow ? height - 64 : centerY - 60;
    if (isParallel) {
      drawRichText(context, 'Wire along the field: no force', forceX, forceY, palette.red, 13, 'center');
      return;
    }

    intoPage(context, forceX, forceY, 8 + 14 * share);
    drawRichText(context, `F = ${fmt(force)} N into the page`, forceX, forceY + 40, palette.red, 12, 'center');
  };

  const equation = `F = B \\sin\\theta\\, I L = ${fieldT.toFixed(2)} \\times \\sin ${angleDeg}^\\circ \\times ${amps.toFixed(1)} \\times ${LENGTH_M.toFixed(2)} = ${texNumber(force)}\\,\\mathrm{N}`;

  return (
    <div>
      <SimulationCanvas label="A straight wire at an angle to a magnetic field, with the field split into parts along and at right angles to the wire" height={{ wide: 360, narrow: 340 }} onDraw={draw} />
      <ControlBar>
        <SliderControl label="Angle between wire and field, θ" value={angleDeg} text={`${angleDeg}°`} min={0} max={180} step={5} onChange={setAngleDeg} />
        <SliderControl label="Field strength, B" value={fieldT} text={`${fieldT.toFixed(2)} T`} min={MIN_FIELD_T} max={MAX_FIELD_T} step={0.05} onChange={setFieldT} />
        <SliderControl label="Current, I" value={amps} text={`${amps.toFixed(1)} A`} min={MIN_CURRENT_A} max={MAX_CURRENT_A} step={0.5} onChange={setAmps} />
        <Readout>
          Part of B at right angles to the wire, B sin θ <strong>{fmt(fieldT * share)} T</strong> · Force <strong>{fmt(force)} N</strong> · At 90° it would be <strong>{fmt(fullForce)} N</strong>
        </Readout>
      </ControlBar>
      <Typography component="div" sx={{ mt: 1, overflowX: 'auto' }}>
        <MathText>{`$${equation}$`}</MathText>
      </Typography>
    </div>
  );
};
