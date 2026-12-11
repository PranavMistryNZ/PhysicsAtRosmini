import { LabFigure } from '../../../components/content/LabFigure';

/** A made-up atom drawn to scale: SVG units per centimetre of arrow. */
const UNITS_PER_CM = 36;
const TOP_LEVEL_Y = 40;
const LEVEL_LEFT = 10;
const LEVEL_RIGHT = 160;
const AXIS_LEFT = 190;
const AXIS_RIGHT = 370;
const FREQUENCY_AXIS_Y = 100;
const WAVELENGTH_AXIS_Y = 210;
const LINE_HEIGHT = 34;
/** The axes end at the highest frequency (x 10^14 Hz) and the longest wavelength drawn. */
const HIGHEST_FREQUENCY = 12.5;
const LONGEST_NM = 600;
const UNITS_PER_FREQUENCY = (AXIS_RIGHT - AXIS_LEFT) / HIGHEST_FREQUENCY;
const UNITS_PER_NM = (AXIS_RIGHT - AXIS_LEFT) / LONGEST_NM;

/** Arrow A is the given line; B and C follow from their lengths: f in proportion, wavelength inversely. */
const ARROWS = [
  { letter: 'C', lengthCm: 5, x: 25, fromCm: 0, frequency: 12.5, nm: 240 },
  { letter: 'B', lengthCm: 3, x: 80, fromCm: 0, frequency: 7.5, nm: 400 },
  { letter: 'A', lengthCm: 2, x: 120, fromCm: 3, frequency: 5, nm: 600 },
];

const LEVELS_CM = [0, 3, 5];

const cmY = (cm: number) => TOP_LEVEL_Y + cm * UNITS_PER_CM;

const Axis = ({ y, title }: { readonly y: number; readonly title: string }) => (
  <>
    <text x={AXIS_LEFT} y={y - LINE_HEIGHT - 22} className="t1" fontSize="11">
      {title}
    </text>
    <line x1={AXIS_LEFT} y1={y} x2={AXIS_RIGHT + 14} y2={y} className="ax" markerEnd="url(#arrowLengthsArrow)" />
    <text x={AXIS_LEFT} y={y + 14} textAnchor="middle" className="mu" fontSize="10">
      0
    </text>
  </>
);

/** Three jumps measured on a scale drawing, and where their lines go on a frequency axis and on a wavelength axis. */
export const ArrowLengthsFigure = () => (
  <LabFigure caption="A made-up atom, drawn to scale. A 2.0 cm arrow gives a 600 nm line. On the frequency axis each line's distance from 0 is in proportion to its arrow's length. On the wavelength axis it is in inverse proportion, so the order flips and the longest arrow, C, gives the shortest wavelength.">
    <svg
      viewBox="0 0 390 240"
      role="img"
      aria-label="Three energy levels drawn to scale with three downward arrows: A is 2.0 centimetres, B is 3.0 centimetres and C, which crosses both gaps, is 5.0 centimetres. On a frequency axis the lines are at 5.0, 7.5 and 12.5 times ten to the fourteen hertz, in the order A, B, C from 0. On a wavelength axis they are at 240, 400 and 600 nanometres, in the order C, B, A from 0."
    >
      <text x={(LEVEL_LEFT + LEVEL_RIGHT) / 2} y={16} textAnchor="middle" className="t1" fontSize="11">
        drawn to scale
      </text>
      {LEVELS_CM.map((cm) => (
        <line key={cm} x1={LEVEL_LEFT} y1={cmY(cm)} x2={LEVEL_RIGHT} y2={cmY(cm)} className="ax" />
      ))}
      {ARROWS.map(({ letter, lengthCm, x, fromCm }) => {
        const labelY = cmY(fromCm + lengthCm / 2) - 8;
        return (
          <g key={letter}>
            <line x1={x} y1={cmY(fromCm)} x2={x} y2={cmY(fromCm + lengthCm) - 2} className="c3 thin" markerEnd="url(#arrowLengthsArrow)" />
            <text x={x + 5} y={labelY} className="t3" fontSize="12">
              {letter}
            </text>
            <text x={x + 5} y={labelY + 13} className="mu" fontSize="10">
              {`${lengthCm.toFixed(1)} cm`}
            </text>
          </g>
        );
      })}

      <Axis y={FREQUENCY_AXIS_Y} title="frequency (×10¹⁴ Hz) ∝ length" />
      <Axis y={WAVELENGTH_AXIS_Y} title="wavelength (nm) ∝ 1/length" />
      {ARROWS.map(({ letter, frequency, nm }) => {
        const frequencyX = AXIS_LEFT + frequency *UNITS_PER_FREQUENCY;
        const wavelengthX = AXIS_LEFT + nm * UNITS_PER_NM;
        return (
          <g key={letter}>
            <line x1={frequencyX} y1={FREQUENCY_AXIS_Y - LINE_HEIGHT} x2={frequencyX} y2={FREQUENCY_AXIS_Y} className="c1 thin" />
            <text x={frequencyX} y={FREQUENCY_AXIS_Y - LINE_HEIGHT - 4} textAnchor="middle" className="t3" fontSize="11">
              {letter}
            </text>
            <text x={frequencyX} y={FREQUENCY_AXIS_Y + 14} textAnchor="middle" className="mu" fontSize="10">
              {frequency.toFixed(1)}
            </text>
            <line x1={wavelengthX} y1={WAVELENGTH_AXIS_Y - LINE_HEIGHT} x2={wavelengthX} y2={WAVELENGTH_AXIS_Y} className="c1 thin" />
            <text x={wavelengthX} y={WAVELENGTH_AXIS_Y - LINE_HEIGHT - 4} textAnchor="middle" className="t3" fontSize="11">
              {letter}
            </text>
            <text x={wavelengthX} y={WAVELENGTH_AXIS_Y + 14} textAnchor="middle" className="mu" fontSize="10">
              {nm}
            </text>
          </g>
        );
      })}

      <defs>
        <marker id="arrowLengthsArrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M1 1L8 5L1 9" fill="none" stroke="context-stroke" strokeWidth="1.6" />
        </marker>
      </defs>
    </svg>
  </LabFigure>
);
