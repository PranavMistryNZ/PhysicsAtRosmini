import { Arrow, Dimension, Sketch, Tag, curve } from './drawing';

const STRING_LEFT = 70;
const STRING_RIGHT = 350;
const STRING_Y = 150;
const STRING_BULGE = 22;

export const Q2025_2aDiagram = () => (
  <Sketch
    caption="A te ku: one string stretched between the ends of a bent stick and struck with a second stick. Dashed curves show the fundamental vibration, half a wavelength along the string of length $L$, which is under tension $T$ and has mass per unit length $\mu$."
    viewBox="0 0 420 235"
  >
    <path d={`M${STRING_LEFT},${STRING_Y} Q210,-30 ${STRING_RIGHT},${STRING_Y}`} className="c5" strokeWidth={5} />
    <Tag x={210} y={20} tone={5}>
      bent stick
    </Tag>
    <line x1={STRING_LEFT} y1={STRING_Y} x2={STRING_RIGHT} y2={STRING_Y} className="c1 thin" />
    <path d={curve(STRING_LEFT, STRING_RIGHT, (x) => STRING_Y - STRING_BULGE * Math.sin((Math.PI * (x - STRING_LEFT)) / (STRING_RIGHT - STRING_LEFT)))} className="c4 thin dash" />
    <path d={curve(STRING_LEFT, STRING_RIGHT, (x) => STRING_Y + STRING_BULGE * Math.sin((Math.PI * (x - STRING_LEFT)) / (STRING_RIGHT - STRING_LEFT)))} className="c4 thin dash" />
    <Tag x={210} y={STRING_Y - STRING_BULGE - 6} tone={4}>
      vibrating string
    </Tag>
    <Arrow from={[STRING_LEFT, STRING_Y]} to={[STRING_LEFT - 40, STRING_Y]} tone={2} label="T" labelOffset={[0, -8]} anchor="middle" />
    <Arrow from={[STRING_RIGHT, STRING_Y]} to={[STRING_RIGHT + 40, STRING_Y]} tone={2} label="T" labelOffset={[0, -8]} anchor="middle" />
    <Arrow from={[210, 218]} to={[210, STRING_Y + STRING_BULGE + 4]} tone={3} label="strike" labelOffset={[10, 8]} />
    <Dimension from={[STRING_LEFT, 195]} to={[STRING_RIGHT, 195]} label="L" labelOffset={[-60, -6]} />
    <Tag x={210} y={92} anchor="middle">
      mass per unit length μ
    </Tag>
  </Sketch>
);

const PIPE_LEFT = 70;
const PIPE_RIGHT = 350;
const PIPE_TOP = 85;
const PIPE_BOTTOM = 155;
const PIPE_MIDDLE = (PIPE_TOP + PIPE_BOTTOM) / 2;
const WAVE_AMPLITUDE = 26;

/** Displacement envelope of the fundamental: an antinode at each open end and a node in the middle. */
const envelope = (left: number, right: number, sign: 1 | -1) => curve(left, right, (x) => PIPE_MIDDLE + sign * WAVE_AMPLITUDE * Math.cos((Math.PI * (x - left)) / (right - left)));

export const Q2025_2bDiagram = () => (
  <Sketch
    caption="A pipe open at both ends. A sound wave travels along the pipe and reflects at the open end, where the air is free to move. The incident and reflected waves interfere to give a displacement antinode ($A$) at each open end and a node ($N$) in the middle for the fundamental."
    viewBox="0 0 420 230"
  >
    <path d={`M${PIPE_LEFT},${PIPE_TOP} H${PIPE_RIGHT} M${PIPE_LEFT},${PIPE_BOTTOM} H${PIPE_RIGHT}`} className="c1" />
    <path d={envelope(PIPE_LEFT, PIPE_RIGHT, 1)} className="c4 thin" />
    <path d={envelope(PIPE_LEFT, PIPE_RIGHT, -1)} className="c4 thin" />
    <Tag x={PIPE_LEFT - 12} y={PIPE_MIDDLE + 4} anchor="end" tone={3} bold>
      A
    </Tag>
    <Tag x={PIPE_RIGHT + 36} y={PIPE_MIDDLE + 4} anchor="start" tone={3} bold>
      A
    </Tag>
    <Tag x={(PIPE_LEFT + PIPE_RIGHT) / 2} y={PIPE_MIDDLE - 8} tone={3} bold>
      N
    </Tag>
    <Arrow from={[200, 55]} to={[300, 55]} tone={2} label="incident wave" labelOffset={[-50, -8]} anchor="middle" />
    <Arrow from={[300, 185]} to={[200, 185]} tone={5} label="reflected wave" labelOffset={[50, 22]} anchor="middle" />
    <Arrow from={[PIPE_RIGHT - 30, PIPE_MIDDLE]} to={[PIPE_RIGHT + 30, PIPE_MIDDLE]} tone={1} />
    <Tag x={PIPE_RIGHT + 10} y={PIPE_TOP - 12} anchor="middle">
      air moves in and out
    </Tag>
    <Tag x={20} y={25} anchor="start">
      open end
    </Tag>
  </Sketch>
);

const CORRECTED_LEFT = 54;
const CORRECTED_RIGHT = 366;

export const Q2025_2cDiagram = () => (
  <Sketch
    caption="An open pipe of length $L$ and radius $r$. The air oscillation reaches a distance $e = kr$ beyond each open end, so the fundamental antinodes sit at the dashed lines and half a wavelength is $L + 2e$."
    viewBox="0 0 420 235"
  >
    <path d={`M${PIPE_LEFT},${PIPE_TOP} H${PIPE_RIGHT} M${PIPE_LEFT},${PIPE_BOTTOM} H${PIPE_RIGHT}`} className="c1" />
    <path d={envelope(CORRECTED_LEFT, CORRECTED_RIGHT, 1)} className="c4 thin" />
    <path d={envelope(CORRECTED_LEFT, CORRECTED_RIGHT, -1)} className="c4 thin" />
    <line x1={CORRECTED_LEFT} y1={PIPE_TOP - 22} x2={CORRECTED_LEFT} y2={PIPE_BOTTOM + 22} className="guide" />
    <line x1={CORRECTED_RIGHT} y1={PIPE_TOP - 22} x2={CORRECTED_RIGHT} y2={PIPE_BOTTOM + 22} className="guide" />
    <Dimension from={[PIPE_LEFT, 178]} to={[PIPE_RIGHT, 178]} label="L" labelOffset={[0, -6]} />
    <Dimension from={[CORRECTED_LEFT, 208]} to={[CORRECTED_RIGHT, 208]} label="L + 2e (half a wavelength)" labelOffset={[0, -6]} />
    <Dimension from={[CORRECTED_LEFT, 60]} to={[PIPE_LEFT, 60]} label="e" labelOffset={[0, -12]} />
    <Dimension from={[PIPE_RIGHT, 60]} to={[CORRECTED_RIGHT, 60]} label="e" labelOffset={[0, -12]} />
    <Dimension from={[210, PIPE_TOP]} to={[210, PIPE_MIDDLE]} label="r" labelOffset={[10, 4]} />
    <Tag x={CORRECTED_LEFT - 4} y={PIPE_MIDDLE + 4} anchor="end" tone={3} bold>
      A
    </Tag>
    <Tag x={CORRECTED_RIGHT + 4} y={PIPE_MIDDLE + 4} anchor="start" tone={3} bold>
      A
    </Tag>
  </Sketch>
);
