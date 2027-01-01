import { useRef, useState } from 'react';
import { SliderControl, ControlBar } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { circumferenceNm, deBroglieWorking, orbitRadiusNm, wavelengthNm } from './deBroglie';

const ZERO_WIDTH = '​';
const ORBIT_STEPS = 720;
const LINE_STEPS = 400;

const labelFor = (n: number) =>
  `Standing de Broglie wave around the hydrogen orbit at energy level n = ${n}: the orbit is drawn with ${n} wave ${n === 1 ? 'lobe' : 'lobes'}, and beside it the circumference is unrolled into a straight line holding ${n} whole ${n === 1 ? 'wavelength' : 'wavelengths'}.`;

export const DeBroglieOrbit = () => {
  const [level, setLevel] = useState(1);
  const seconds = useRef(0);

  return (
    <div>
      <SimulationCanvas
        label={labelFor(level)}
        height={{ wide: 300, narrow: 260 }}
        onAdvance={(step) => (seconds.current += step)}
        onDraw={({ context, width, height }) => {
          clear(context, width, height);

          const centreX = width * 0.24;
          const centreY = height * 0.5;
          const scale = Math.min(width * 0.2, height * 0.42) / 16;
          const radius = scale * level * level;
          const ripple = Math.max(2, 0.12 * radius);

          context.beginPath();
          for (let i = 0; i <= ORBIT_STEPS; i++) {
            const theta = (i / ORBIT_STEPS) * 2 * Math.PI;
            const distance = radius + ripple * Math.sin(level * theta);
            const x = centreX + distance * Math.cos(theta);
            const y = centreY + distance * Math.sin(theta);
            if (i) context.lineTo(x, y);
            else context.moveTo(x, y);
          }
          context.closePath();
          context.strokeStyle = palette.cyan;
          context.lineWidth = 2;
          context.stroke();

          context.fillStyle = palette.orange;
          context.beginPath();
          context.arc(centreX, centreY, 4, 0, 7);
          context.fill();

          const angle = (seconds.current * 1.6) / level;
          context.fillStyle = palette.ink;
          context.beginPath();
          context.arc(centreX + radius * Math.cos(angle), centreY + radius * Math.sin(angle), 4.5, 0, 7);
          context.fill();
          drawRichText(context, `${ZERO_WIDTH}standing wave around the orbit`, 8, 16, palette.ink, 11);

          const unrolledStart = width * 0.52;
          const unrolledLength = width * 0.94 - unrolledStart;
          const swing = Math.min(26, height * 0.12);
          line(context, unrolledStart, centreY, unrolledStart + unrolledLength, centreY, palette.axis, 1, [3, 3]);
          context.beginPath();
          for (let i = 0; i <= LINE_STEPS; i++) {
            const along = i / LINE_STEPS;
            const y = centreY - swing * Math.sin(2 * Math.PI * level * along);
            if (i) context.lineTo(unrolledStart + along * unrolledLength, y);
            else context.moveTo(unrolledStart + along * unrolledLength, y);
          }
          context.strokeStyle = palette.green;
          context.lineWidth = 2;
          context.stroke();
          drawRichText(context, `${ZERO_WIDTH}circumference, unrolled`, unrolledStart, centreY + swing + 18, palette.muted, 10);

          const textY = height * 0.76;
          drawRichText(context, `r = ${orbitRadiusNm(level).toFixed(3)} nm`, unrolledStart, textY, palette.ink, 11);
          drawRichText(context, `λ = ${wavelengthNm(level).toFixed(3)} nm`, unrolledStart, textY + 16, palette.ink, 11);
          drawRichText(context, `2πr = ${circumferenceNm(level).toFixed(3)} nm = nλ`, unrolledStart, textY + 32, palette.ink, 11);
        }}
      />
      <ControlBar>
        <SliderControl label="Energy level n" value={level} text={`n = ${level}`} min={1} max={4} step={1} onChange={setLevel} />
        <WorkingSteps steps={deBroglieWorking(level)} />
      </ControlBar>
    </div>
  );
};
