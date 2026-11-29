import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { Note } from '../../components/content/Note';
import { useLabPath } from '../../components/layout/LabPath';
import { ControlBar, SliderControl } from '../../simulation/controls';
import { clear, line } from '../../simulation/drawing';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import type { PlotterHandoff } from './GraphPlotter';
import { PLAIN } from './panelDrawing';
import {
  addTiming,
  isLoudReaction,
  MAX_TIMINGS,
  meanOf,
  MIN_DISTANCES_TO_PLOT,
  roundToHundredth,
  timedTenths,
  TRACK_LENGTH,
  trolleyAcceleration,
  trolleyPreset,
  trueTime,
  type Timings,
} from './trolley';

type Phase = 'idle' | 'running' | 'stopped';
type Tone = 'ok' | 'info' | 'bad';
type Message = { readonly tone: Tone; readonly text: string };
type Clock = { elapsed: number; stoppedAt: number | undefined };

const VERDICT_COLOR = { ok: 'success.main', info: 'text.secondary', bad: 'error.main' } as const;
const START_BLOCKS = 2;
const START_TENTHS = 6;
const MAX_TENTHS = 12;
const BLOCK_HEIGHT = 10;
const TIMING_COLUMNS = Array.from({ length: MAX_TIMINGS }, (_, index) => index);

const drawTrolley = ({ context, width, height }: CanvasFrame, blocks: number, tenths: number, clock: Clock, phase: Phase) => {
  clear(context, width, height);
  const floor = height - 30;
  const startX = width * 0.08;
  const endX = width * 0.94;
  const topY = height * 0.42;
  const bottomY = topY + 6 + 6 * blocks;
  const toX = (distance: number) => startX + (distance / TRACK_LENGTH) * (endX - startX);
  const toY = (distance: number) => topY + (distance / TRACK_LENGTH) * (bottomY - topY);

  // Bench, legs and the blocks under the raised end.
  line(context, startX - 10, topY, endX + 10, bottomY, palette.ink, 6);
  line(context, startX, topY + 4, startX, floor - BLOCK_HEIGHT * blocks, palette.ink, 4);
  line(context, endX, bottomY + 4, endX, floor, palette.ink, 4);
  context.fillStyle = palette.yellow;
  for (let block = 0; block < blocks; block++) context.fillRect(startX - 16, floor - BLOCK_HEIGHT * (block + 1), 32, BLOCK_HEIGHT - 1);
  line(context, 0, floor, width, floor, palette.axis, 1.5);

  // Marks every tenth of a metre, the chosen one highlighted.
  for (let mark = 0; mark <= MAX_TENTHS; mark++) {
    const distance = mark / 10;
    const isChosen = mark === tenths;
    const x = toX(distance);
    const y = toY(distance);
    line(context, x, y - (isChosen ? 26 : 8), x, y - 3, isChosen ? palette.yellow : palette.muted, isChosen ? 4 : 1);
    if (isChosen || mark % 2 === 0) drawRichText(context, `${PLAIN}${distance.toFixed(1)}`, x, y + 18, isChosen ? palette.yellow : palette.muted, isChosen ? 12 : 10, 'center');
  }
  drawRichText(context, `${PLAIN}start`, toX(0), toY(0) - 30, palette.ink, 11, 'center');

  // Trolley, rotated along the slope.
  const travelled = phase === 'idle' && clock.elapsed === 0 ? 0 : Math.min(TRACK_LENGTH, 0.5 * trolleyAcceleration(blocks) * clock.elapsed ** 2);
  context.save();
  context.translate(toX(travelled), toY(travelled) - 3);
  context.rotate(Math.atan2(bottomY - topY, endX - startX));
  context.fillStyle = palette.cyan;
  context.beginPath();
  context.roundRect(-46, -22, 46, 16, 3);
  context.fill();
  context.fillStyle = palette.ink;
  context.beginPath();
  context.arc(-38, -4, 5, 0, Math.PI * 2);
  context.arc(-8, -4, 5, 0, Math.PI * 2);
  context.fill();
  context.restore();

  // Stopwatch.
  const shown = clock.stoppedAt ?? (phase === 'running' ? clock.elapsed : 0);
  drawRichText(context, `${PLAIN}${shown.toFixed(2)} s`, width - 12, 30, clock.stoppedAt === undefined ? palette.ink : palette.green, 22, 'right');
  drawRichText(context, `${PLAIN}a = ? (find it from your graph)`, 12, height - 10, palette.muted, 10);
};

export const TrolleySim = () => {
  const navigate = useNavigate();
  const labPath = useLabPath();
  const clock = useRef<Clock>({ elapsed: 0, stoppedAt: undefined });
  const [blocks, setBlocks] = useState(START_BLOCKS);
  const [tenths, setTenths] = useState(START_TENTHS);
  const [phase, setPhase] = useState<Phase>('idle');
  const [timings, setTimings] = useState<Timings>({});
  const [message, setMessage] = useState<Message>();
  const distance = tenths / 10;
  const canStop = phase === 'running';
  const tenthsWithTimings = timedTenths(timings);

  const start = () => {
    if (phase !== 'idle') return;
    if ((timings[tenths]?.length ?? 0) >= MAX_TIMINGS) return setMessage({ tone: 'info', text: `You already have three timings for ${distance.toFixed(2)} m. Choose another distance.` });

    clock.current = { elapsed: 0, stoppedAt: undefined };
    setPhase('running');
    setMessage(undefined);
  };

  const stop = () => {
    if (!canStop) return;

    const seconds = roundToHundredth(clock.current.elapsed);
    const offset = seconds - trueTime(distance, blocks);
    const count = (timings[tenths]?.length ?? 0) + 1;
    clock.current.stoppedAt = clock.current.elapsed;
    setPhase('stopped');
    setTimings(addTiming(timings, tenths, seconds));
    setMessage({
      tone: isLoudReaction(offset) ? 'info' : 'ok',
      text: `Recorded ${seconds.toFixed(2)} s for ${distance.toFixed(2)} m. The trolley actually reached the mark at ${trueTime(distance, blocks).toFixed(2)} s, so your reaction added ${offset >= 0 ? '+' : '−'}${Math.abs(offset).toFixed(2)} s. ${count < MAX_TIMINGS ? 'Time it again.' : 'Three timings done: try another distance.'}`,
    });
  };

  const advance = (deltaSeconds: number) => {
    if (phase === 'idle') return;

    clock.current.elapsed += deltaSeconds;
    if (0.5 * trolleyAcceleration(blocks) * clock.current.elapsed ** 2 < TRACK_LENGTH) return;

    if (phase === 'running') setMessage({ tone: 'bad', text: 'Missed it: the trolley passed the mark before you stopped the clock. Try again.' });
    setPhase('idle');
  };

  const changeBlocks = (value: number) => {
    setBlocks(value);
    setTimings({});
    setMessage({ tone: 'info', text: 'New slope: the results table has been cleared. The slope must stay the same for the whole experiment.' });
  };

  const plot = () => {
    if (tenthsWithTimings.length < MIN_DISTANCES_TO_PLOT) return setMessage({ tone: 'info', text: 'Time at least two distances first (five or more for the real assessment).' });

    const state: PlotterHandoff = { preset: trolleyPreset(timings, blocks) };
    void navigate(`${labPath}/lin/plotter`, { state });
  };

  // The space bar stops the clock, unless it is typing into a field.
  const stopFromKeyboard = (event: KeyboardEvent) => {
    const isTyping = event.target instanceof HTMLElement && ['INPUT', 'SELECT', 'TEXTAREA'].includes(event.target.tagName);
    if (event.code !== 'Space' || !canStop || isTyping) return;

    event.preventDefault();
    stop();
  };
  const keyHandler = useRef(stopFromKeyboard);
  keyHandler.current = stopFromKeyboard;
  useEffect(() => {
    const listener = (event: KeyboardEvent) => keyHandler.current(event);
    window.addEventListener('keydown', listener);

    return () => window.removeEventListener('keydown', listener);
  }, []);

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <SimulationCanvas
        label="A trolley on a sloping bench with distance marks"
        height={{ wide: 280, narrow: 260 }}
        isPaused={phase === 'idle'}
        onAdvance={advance}
        onDraw={(frame) => drawTrolley(frame, blocks, tenths, clock.current, phase)}
      />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
        <ControlBar>
          <SliderControl label="Blocks under the bench legs" value={blocks} text={String(blocks)} min={1} max={4} step={1} onChange={changeBlocks} />
          <SliderControl label="Stop the clock at the mark" value={tenths} text={`${distance.toFixed(2)} m`} min={1} max={MAX_TENTHS} step={1} onChange={setTenths} />
          <Box sx={{ gridColumn: '1 / -1', display: 'flex', gap: 1 }}>
            <Button variant="contained" size="small" disabled={phase !== 'idle'} onClick={start}>
              RELEASE &amp; START
            </Button>
            <Button variant="outlined" size="small" disabled={!canStop} onClick={stop}>
              STOP
            </Button>
          </Box>
          <Note sx={{ gridColumn: '1 / -1' }}>
            Press <b>STOP</b> (or the space bar) the moment the front of the trolley reaches the yellow mark. Changing the number of blocks clears your results, because the slope is a control variable.
          </Note>
          {message && (
            <Note role="status" sx={{ gridColumn: '1 / -1', color: VERDICT_COLOR[message.tone], fontWeight: 600 }}>
              {message.text}
            </Note>
          )}
        </ControlBar>
        <Box sx={{ display: 'grid', gap: 1, alignContent: 'start' }}>
          <Box sx={{ overflowX: 'auto' }}>
            <Box component="table" sx={{ borderCollapse: 'collapse', '& td, & th': { p: 0.5, textAlign: 'left' } }}>
              <thead>
                <tr>
                  <th>d [m]</th>
                  <th>t₁ [s]</th>
                  <th>t₂ [s]</th>
                  <th>t₃ [s]</th>
                  <th>mean t [s]</th>
                </tr>
              </thead>
              <tbody>
                {tenthsWithTimings.length ? (
                  tenthsWithTimings.map((row) => (
                    <tr key={row}>
                      <td>{(row / 10).toFixed(2)}</td>
                      {TIMING_COLUMNS.map((column) => (
                        <td key={column}>{timings[row]![column]?.toFixed(2)}</td>
                      ))}
                      <td>{meanOf(timings[row]!).toFixed(2)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5}>No timings yet.</td>
                  </tr>
                )}
              </tbody>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button variant="outlined" size="small" onClick={plot}>
              Graph these results →
            </Button>
            <Button variant="outlined" size="small" onClick={() => setTimings({})}>
              Clear
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
