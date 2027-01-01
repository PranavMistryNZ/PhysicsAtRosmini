import { Arrow, Dimension, Sketch, Spring, Sym, Tag, curve } from './drawing';

const WAVE_LEFT = 40;
const WAVE_RIGHT = 390;
const WAVE_Y = 100;
const WAVE_AMPLITUDE = 60;
const FAST_CYCLES = 14;
const BEAT_CYCLES = 2;

const envelopeAt = (x: number) => Math.abs(Math.cos((Math.PI * BEAT_CYCLES * (x - WAVE_LEFT)) / (WAVE_RIGHT - WAVE_LEFT)));

export const Q2021_2aDiagram = () => (
  <Sketch
    caption="Two strings with slightly different frequencies sound together. The sum of the two waves rises and falls in size: the dashed envelope shows the loud and quiet beats, and the time between loud beats is the beat period."
    viewBox="0 0 420 220"
  >
    <line x1={WAVE_LEFT} y1={WAVE_Y} x2={WAVE_RIGHT} y2={WAVE_Y} className="guide" />
    <path d={curve(WAVE_LEFT, WAVE_RIGHT, (x) => WAVE_Y - WAVE_AMPLITUDE * envelopeAt(x) * Math.sin((2 * Math.PI * FAST_CYCLES * (x - WAVE_LEFT)) / (WAVE_RIGHT - WAVE_LEFT)))} className="c4 thin" fill="none" />
    <path d={curve(WAVE_LEFT, WAVE_RIGHT, (x) => WAVE_Y - WAVE_AMPLITUDE * envelopeAt(x))} className="c3 thin dash" fill="none" />
    <path d={curve(WAVE_LEFT, WAVE_RIGHT, (x) => WAVE_Y + WAVE_AMPLITUDE * envelopeAt(x))} className="c3 thin dash" fill="none" />
    <Arrow from={[WAVE_LEFT, 195]} to={[WAVE_RIGHT + 14, 195]} label="time" labelOffset={[-4, -6]} anchor="end" />
    <Tag x={WAVE_LEFT + 4} y={22} anchor="start" tone={3}>
      envelope
    </Tag>
    <Dimension from={[WAVE_LEFT, 175]} to={[(WAVE_LEFT + WAVE_RIGHT) / 2, 175]} label="beat period" labelOffset={[0, -6]} />
    <Tag x={WAVE_RIGHT} y={22} anchor="end">
      displacement
    </Tag>
  </Sketch>
);

const STRING_LEFT = 60;
const STRING_RIGHT = 360;

/** A fixed-end string drawn as its standing wave with the given number of half-wavelength loops. */
const Harmonic = ({ y, loops, label }: { readonly y: number; readonly loops: number; readonly label: string }) => (
  <g>
    {[1, -1].map((sign) => (
      <path key={sign} d={curve(STRING_LEFT, STRING_RIGHT, (x) => y - sign * 22 * Math.sin((Math.PI * loops * (x - STRING_LEFT)) / (STRING_RIGHT - STRING_LEFT)))} className="c4 thin" fill="none" />
    ))}
    <circle cx={STRING_LEFT} cy={y} r={3} />
    <circle cx={STRING_RIGHT} cy={y} r={3} />
    <Tag x={STRING_LEFT - 10} y={y + 4} anchor="end">
      {label}
    </Tag>
  </g>
);

export const Q2021_2bStringsDiagram = () => (
  <Sketch
    caption="Both strings have the same vibrating length and are fixed at both ends. The $A$ string vibrating in its fourth harmonic has four loops, and the $D$ string in its third harmonic has three loops. The same string length holds four half-wavelengths on $A$ but three on $D$."
    viewBox="0 0 420 200"
  >
    <Harmonic y={60} loops={4} label="A, 4th" />
    <Harmonic y={140} loops={3} label="D, 3rd" />
    <Dimension from={[STRING_LEFT, 185]} to={[STRING_RIGHT, 185]} label="same length" labelOffset={[0, -6]} />
  </Sketch>
);

const ANGLE_RAD = (20 * Math.PI) / 180;
const PLATE_X = 330;
const BRIDGE_X = 120;
const BRIDGE_Y = 110;
const PLATE_REACH = 12;

export const Q2021_2bDiagram = () => {
  const outerRise = (PLATE_X - BRIDGE_X) * Math.tan(ANGLE_RAD);

  return (
    <Sketch
      caption="The bridge sits at a single attachment point. Three identical springs, each of natural length $L_0$ and constant $k$, join it to a parallel fixed plate a perpendicular distance $L$ away. The middle spring is perpendicular to the plate and the two outer springs make an angle $\theta$ with it, so their length is $L / \cos\theta$."
      viewBox="0 0 420 240"
    >
      <line x1={PLATE_X} y1={BRIDGE_Y - PLATE_REACH - outerRise} x2={PLATE_X} y2={BRIDGE_Y + PLATE_REACH + outerRise} className="c1" strokeWidth={5} />
      <Tag x={PLATE_X + 8} y={BRIDGE_Y - PLATE_REACH - outerRise + 4} anchor="start">
        fixed plate
      </Tag>
      <Spring from={[BRIDGE_X, BRIDGE_Y]} to={[PLATE_X, BRIDGE_Y]} tone={3} />
      <Spring from={[BRIDGE_X, BRIDGE_Y]} to={[PLATE_X, BRIDGE_Y - outerRise]} tone={3} />
      <Spring from={[BRIDGE_X, BRIDGE_Y]} to={[PLATE_X, BRIDGE_Y + outerRise]} tone={3} />
      <circle cx={BRIDGE_X} cy={BRIDGE_Y} r={7} className="f5" />
      <Tag x={BRIDGE_X - 12} y={BRIDGE_Y + 4} anchor="end" tone={5}>
        bridge
      </Tag>
      <Dimension from={[BRIDGE_X, BRIDGE_Y + outerRise + 28]} to={[PLATE_X, BRIDGE_Y + outerRise + 28]} label="L" labelOffset={[0, -6]} />
      <path d={`M${BRIDGE_X + 60},${BRIDGE_Y} A60,60 0 0 0 ${BRIDGE_X + 60 * Math.cos(ANGLE_RAD)},${BRIDGE_Y - 60 * Math.sin(ANGLE_RAD)}`} className="ax" />
      <Tag x={BRIDGE_X + 74} y={BRIDGE_Y - 12} anchor="start">
        θ
      </Tag>
      <Tag x={PLATE_X - 40} y={BRIDGE_Y + 36} tone={3}>
        <Sym main="L" sub="0" /> each
      </Tag>
    </Sketch>
  );
};

const PIVOT_X = 200;
const BAR_TOP = 40;
const BAR_BOTTOM = 190;
const PIVOT_Y = 150;
const STRING_ANCHOR_X = 60;
const SPRING_ANCHOR_X = 60;

export const Q2021_2cDiagram = () => (
  <Sketch
    caption="Side view of the floating bridge, a vertical bar free to turn about a pivot. Six strings each of tension $T$ pull on it at a height $d_1$ above the pivot. The springs, with total force $F$, pull on it at a distance $d_2$ below the pivot, giving the opposite torque. The bridge is balanced when the two torques about the pivot are equal."
    viewBox="0 0 420 250"
  >
    <line x1={PIVOT_X} y1={BAR_TOP} x2={PIVOT_X} y2={BAR_BOTTOM} className="c1" strokeWidth={8} />
    <polygon points={`${PIVOT_X},${PIVOT_Y} ${PIVOT_X - 12},${PIVOT_Y + 24} ${PIVOT_X + 12},${PIVOT_Y + 24}`} className="f3" fillOpacity={0.6} />
    <Tag x={PIVOT_X + 18} y={PIVOT_Y + 42} anchor="start" tone={3}>
      pivot
    </Tag>
    <line x1={STRING_ANCHOR_X} y1={BAR_TOP + 20} x2={PIVOT_X} y2={BAR_TOP + 20} className="c4" />
    <Arrow from={[PIVOT_X, BAR_TOP + 20]} to={[PIVOT_X - 60, BAR_TOP + 20]} tone={4} label="6T (strings)" labelOffset={[-4, -8]} anchor="middle" />
    <Dimension from={[PIVOT_X + 28, BAR_TOP + 20]} to={[PIVOT_X + 28, PIVOT_Y]} label={<Sym main="d" sub="1" />} labelOffset={[12, 4]} />
    <Dimension from={[STRING_ANCHOR_X, BAR_TOP - 12]} to={[PIVOT_X, BAR_TOP - 12]} label="z" labelOffset={[0, -4]} />
    <Spring from={[SPRING_ANCHOR_X, PIVOT_Y + 24]} to={[PIVOT_X, PIVOT_Y + 24]} tone={3} />
    <Arrow from={[PIVOT_X, PIVOT_Y + 24]} to={[PIVOT_X - 40, PIVOT_Y + 24]} tone={3} label="F (springs)" labelOffset={[0, 28]} anchor="middle" />
    <Dimension from={[PIVOT_X + 48, PIVOT_Y]} to={[PIVOT_X + 48, PIVOT_Y + 24]} label={<Sym main="d" sub="2" />} labelOffset={[12, 4]} />
    <Dimension from={[SPRING_ANCHOR_X, 232]} to={[PIVOT_X, 232]} label="L (spring length)" labelOffset={[0, -6]} />
  </Sketch>
);
