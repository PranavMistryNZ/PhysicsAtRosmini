import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { LabFigure } from '../../../components/content/LabFigure';
import { MathText } from '../../../components/content/MathText';
import { Readout, SelectControl } from '../../../simulation/controls';
import { checkPlacements, createLineTask, linePosition, type Letter, type PlacementCheck, type Placements } from './placeLines';

const VIEW_WIDTH = 600;
const VIEW_HEIGHT = 340;
const DIAGRAM_TOP = 30;
const DIAGRAM_BOTTOM = 180;
const LEVEL_LEFT = 60;
const LEVEL_RIGHT = 540;
const FIRST_ARROW_X = 140;
const ARROW_SPACING = 100;
const AXIS_LEFT = 60;
const AXIS_RIGHT = 560;
const AXIS_Y = 260;
const LINE_HEIGHT = 34;
const TRAY_Y = 312;
const KEY_STEP = 0.01;
const KEY_BIG_STEP = 0.05;

const RED_END_OPTIONS = [
  { value: '', label: 'Choose an end' },
  { value: 'left', label: 'The left end' },
  { value: 'right', label: 'The right end' },
];

const RESULT_TEXT: Record<PlacementCheck['result'], string> = {
  correct: 'in the right place',
  'too low': 'too far left (too low a frequency)',
  'too high': 'too far right (too high a frequency)',
  'not placed': 'not placed yet',
};

const axisX = (fraction: number) => AXIS_LEFT + fraction * (AXIS_RIGHT - AXIS_LEFT);

const clampFraction = (fraction: number) => Math.min(1, Math.max(0, fraction));

const LineMark = ({ x, letter, className }: { x: number; letter: string; className: string }) => (
  <>
    <line x1={x} y1={AXIS_Y - LINE_HEIGHT} x2={x} y2={AXIS_Y} className={className} />
    <text x={x} y={AXIS_Y - LINE_HEIGHT - 6} textAnchor="middle" className={className === 'c2' ? 't2' : 't1'}>
      {letter}
    </text>
  </>
);

export const PlaceLinesActivity = () => {
  const [task, setTask] = useState(() => createLineTask());
  const [placements, setPlacements] = useState<Placements>({});
  const [redEnd, setRedEnd] = useState('');
  const [isChecked, setIsChecked] = useState(false);
  const svg = useRef<SVGSVGElement>(null);

  const top = Math.max(...task.levels);
  const ground = Math.min(...task.levels);
  const levelY = (energy: number) => DIAGRAM_TOP + ((top - energy) / (top - ground)) * (DIAGRAM_BOTTOM - DIAGRAM_TOP);
  const movableChecks = checkPlacements(task, placements).filter(({ jump }) => jump !== task.given);

  const place = (letter: Letter, fraction: number) => {
    setPlacements((existing) => ({ ...existing, [letter]: clampFraction(fraction) }));
    setIsChecked(false);
  };

  const fractionAt = (clientX: number) => {
    const bounds = svg.current?.getBoundingClientRect();
    if (!bounds) return 0;

    const x = ((clientX - bounds.left) / bounds.width) * VIEW_WIDTH;
    return (x - AXIS_LEFT) / (AXIS_RIGHT - AXIS_LEFT);
  };

  const startDrag = (letter: Letter) => (event: PointerEvent<SVGGElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    place(letter, fractionAt(event.clientX));
  };

  const drag = (letter: Letter) => (event: PointerEvent<SVGGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) place(letter, fractionAt(event.clientX));
  };

  const nudge = (letter: Letter) => (event: KeyboardEvent<SVGGElement>) => {
    const step = event.shiftKey ? KEY_BIG_STEP : KEY_STEP;
    const current = placements[letter] ?? linePosition(task, task.given);
    const moves: Partial<Record<string, number>> = { ArrowRight: current + step, ArrowUp: current + step, ArrowLeft: current - step, ArrowDown: current - step, Home: 0, End: 1 };
    const next = moves[event.key];
    if (next === undefined) return;

    event.preventDefault();
    place(letter, next);
  };

  const newAtom = () => {
    setTask(createLineTask());
    setPlacements({});
    setRedEnd('');
    setIsChecked(false);
  };

  const correctCount = movableChecks.filter(({ result }) => result === 'correct').length;

  return (
    <div>
      <LabFigure caption="Drag the three lines below the axis onto it, or focus one and use the arrow keys. The lowest-frequency line is already drawn.">
        <svg ref={svg} viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`} role="group" aria-label="An energy level diagram drawn to scale with four labelled downward jumps, above a frequency axis to place their spectral lines on" style={{ touchAction: 'none' }}>
          <text x={LEVEL_RIGHT} y={16} textAnchor="end" className="mu" fontSize="11">
            energy levels (spacing drawn to scale)
          </text>
          {task.levels.map((energy) => (
            <line key={energy} x1={LEVEL_LEFT} y1={levelY(energy)} x2={LEVEL_RIGHT} y2={levelY(energy)} className="ax" />
          ))}
          {task.jumps.map((jump, index) => {
            const x = FIRST_ARROW_X + index * ARROW_SPACING;
            const fromY = levelY(jump.upperEnergy);
            const toY = levelY(jump.lowerEnergy);

            return (
              <g key={jump.letter}>
                <line x1={x} y1={fromY} x2={x} y2={toY - 2} className="c1 thin" markerEnd="url(#placeLinesArrow)" />
                <text x={x + 8} y={(fromY + toY) / 2 + 4} className="t1">
                  {jump.letter}
                </text>
              </g>
            );
          })}

          <line x1={AXIS_LEFT} y1={AXIS_Y} x2={AXIS_RIGHT + 18} y2={AXIS_Y} className="ax" markerEnd="url(#placeLinesArrow)" />
          <text x={AXIS_LEFT} y={AXIS_Y + 16} textAnchor="middle" className="mu" fontSize="11">
            0
          </text>
          <text x={AXIS_RIGHT + 18} y={AXIS_Y + 16} textAnchor="end" className="mu" fontSize="11">
            frequency
          </text>
          <LineMark x={axisX(linePosition(task, task.given))} letter={task.given.letter} className="c1" />

          {isChecked
            ? movableChecks.map(({ jump }) => <line key={jump.letter} x1={axisX(linePosition(task, jump))} y1={AXIS_Y - LINE_HEIGHT} x2={axisX(linePosition(task, jump))} y2={AXIS_Y} className="guide" />)
            : null}

          {movableChecks.map(({ jump, result }, index) => {
            const placed = placements[jump.letter];
            const isWrong = isChecked && result !== 'correct';
            const trayX = AXIS_LEFT + 120 + index * 90;

            return (
              <g
                key={jump.letter}
                role="slider"
                tabIndex={0}
                aria-label={`Line ${jump.letter}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round((placed ?? 0) * 100)}
                aria-valuetext={placed === undefined ? 'not placed' : `${Math.round(placed * 100)}% along the frequency axis`}
                style={{ cursor: 'ew-resize' }}
                onPointerDown={startDrag(jump.letter)}
                onPointerMove={drag(jump.letter)}
                onKeyDown={nudge(jump.letter)}
              >
                {placed === undefined ? (
                  <>
                    <rect x={trayX - 14} y={TRAY_Y - 14} width={28} height={24} rx={5} className="c1 thin" fill="transparent" />
                    <text x={trayX} y={TRAY_Y + 3} textAnchor="middle" className="t1">
                      {jump.letter}
                    </text>
                  </>
                ) : (
                  <>
                    <rect x={axisX(placed) - 10} y={AXIS_Y - LINE_HEIGHT - 20} width={20} height={LINE_HEIGHT + 24} fill="transparent" />
                    <LineMark x={axisX(placed)} letter={jump.letter} className={isWrong ? 'c2' : 'c1'} />
                  </>
                )}
              </g>
            );
          })}
          <text x={AXIS_LEFT} y={TRAY_Y + 3} className="mu" fontSize="11">
            to place:
          </text>

          <defs>
            <marker id="placeLinesArrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M1 1L8 5L1 9" fill="none" stroke="context-stroke" strokeWidth="1.6" />
            </marker>
          </defs>
        </svg>
      </LabFigure>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, my: 1.5 }}>
        <SelectControl
          label="Red end of the axis"
          value={redEnd}
          options={RED_END_OPTIONS}
          onChange={(value) => {
            setRedEnd(value);
            setIsChecked(false);
          }}
        />
        <Button variant="contained" size="small" onClick={() => setIsChecked(true)}>
          Check
        </Button>
        <Button variant="outlined" size="small" onClick={newAtom}>
          New atom
        </Button>
      </Box>
      <Readout aria-live="polite">
          {isChecked ? (
            <>
              <strong>{`${correctCount} of ${movableChecks.length} lines in the right place.`}</strong>
              {movableChecks.map(({ jump, result }) => (
                <span key={jump.letter}>
                  <br />
                  {`Line ${jump.letter}: ${RESULT_TEXT[result]}.`}
                </span>
              ))}
              <br />
              {redEnd === 'left' ? 'Red end: correct. ' : 'Red end: the red end is the left end. '}
              <MathText>{`Red light has the lowest frequency of visible light, so it is at the low-frequency end, next to 0. The dashed lines show where each line belongs: frequency is proportional to the energy gap, $f = \\Delta E/h$, so each line sits at a distance from 0 in proportion to the length of its arrow.`}</MathText>
            </>
          ) : (
            <>Compare each arrow's length with arrow {task.given.letter}: a jump twice as long gives a line twice as far from 0. Then press <strong>Check</strong>.</>
          )}
      </Readout>
    </div>
  );
};
