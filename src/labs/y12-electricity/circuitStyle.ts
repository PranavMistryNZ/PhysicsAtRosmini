import { palette } from '../../simulation/palette';

/** Every number of the exam-paper drawing style, shared by the canvas helpers and the SVG figures. Sizes are for a resistor 60 px long. */
export const RESISTOR_LENGTH_PX = 60;
export const RESISTOR_ASPECT = 3.3;
export const STROKE_PX = 1.5;
export const METER_RADIUS_PX = 17;
export const METER_LETTER_PX = 18;
export const JUNCTION_RADIUS_PX = 2.5;
/** How far a voltmeter's loop drops from the wire it leaves. */
export const VOLTMETER_DROP_PX = 40;
/** A voltmeter joins this fraction of the part's length beyond each end of the part. */
export const TERMINAL_OFFSET_FRACTION = 0.5;
export const CELL_LONG_PLATE_PX = 38;
export const CELL_SHORT_PLATE_PX = 22;
export const CELL_PLATE_THICKNESS_PX = 3;
export const CELL_PLATE_GAP_PX = 6;
/** Distance from the wire to the centre of a plate. */
export const CELL_PLATE_OFFSET_PX = (CELL_PLATE_GAP_PX + CELL_PLATE_THICKNESS_PX) / 2;
/** Clear space between a symbol and its label. */
export const LABEL_GAP_PX = 6;
export const LABEL_TEXT_PX = 12;
export const METER_FONT = `${METER_LETTER_PX}px Arial, Helvetica, sans-serif`;

/** Colours of the teaching extras, drawn only when the teaching switch is on. */
export const TEACHING_AMMETER_COLOR = palette.orange;
export const TEACHING_VOLTMETER_COLOR = palette.cyan;
export const TEACHING_ARROW_COLOR = palette.yellow;
export const TEACHING_PLUS_COLOR = palette.red;
export const TEACHING_MINUS_COLOR = palette.blue;
export const TEACHING_TOGGLE_LABEL = 'Teaching colours and voltage arrows';

/** The height of a resistor of this length. */
export const resistorThicknessPx = (length: number) => length / RESISTOR_ASPECT;

/** How far beyond each end of a part of this length a voltmeter joins the wire: at least a meter radius, so the loop holds the meter. */
export const terminalOffsetPx = (partLength: number) => Math.max(TERMINAL_OFFSET_FRACTION * partLength, METER_RADIUS_PX);
