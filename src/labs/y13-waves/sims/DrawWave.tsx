import Button from '@mui/material/Button';
import { useState, type PointerEvent } from 'react';
import { clear } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { ControlBar, Readout } from '../../../simulation/controls';
import { usePersistentState } from '../../../progress/usePersistentState';
import { DRAW_KEY, NO_DRAW, parseDraw } from '../storage';
import { clamp, pointerOnCanvas } from './canvasKit';
import {
  DRAW_TASKS,
  START_TASK,
  amplitudeAt,
  endsReminder,
  gradeMarks,
  placeMark,
  taskKey,
  taskPrompt,
  taskRule,
  type DrawTask,
  type Grade,
  type Mark,
  type Tool,
} from './drawWaveMaths';

const CANVAS_HEIGHT = 210;
const MARGIN_MIN_PX = 34;
const MARGIN_SHARE = 0.07;
const OUTSIDE_CLICK_SHARE = 0.06;
const MARKER_RADIUS = 13;
const WAVE_STEPS = 200;

const TOOLS: readonly { readonly tool: Tool; readonly label: string }[] = [
  { tool: 'N', label: 'Place N' },
  { tool: 'A', label: 'Place A' },
  { tool: 'E', label: 'Erase' },
];

const geometry = (width: number, height: number) => {
  const margin = Math.max(MARGIN_MIN_PX, width * MARGIN_SHARE);

  return { left: margin, right: width - margin, length: width - 2 * margin, middle: height / 2, amplitude: Math.min(46, height * 0.26) };
};

const drawFrame = ({ context, width, height }: CanvasFrame, task: DrawTask, marks: readonly Mark[], grade: Grade | null) => {
  const { left, right, length, middle, amplitude } = geometry(width, height);
  const kind = task[0];
  const checked = grade !== null;
  const shown = grade ? grade.marks : marks;

  clear(context, width, height);
  context.lineCap = 'round';
  context.lineWidth = 3;
  context.strokeStyle = palette.ink;

  if (kind === 'string') {
    context.fillStyle = palette.grey;
    context.fillRect(left - 8, middle - amplitude - 8, 8, 2 * amplitude + 16);
    context.fillRect(right, middle - amplitude - 8, 8, 2 * amplitude + 16);
    if (!checked) {
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(left, middle);
      context.lineTo(right, middle);
      context.stroke();
    }
  } else {
    const top = middle - amplitude - 10;
    const bottom = middle + amplitude + 10;
    context.beginPath();
    context.moveTo(left, top);
    context.lineTo(right, top);
    context.moveTo(left, bottom);
    context.lineTo(right, bottom);
    if (kind === 'closed') {
      context.moveTo(left, top);
      context.lineTo(left, bottom);
    }
    context.stroke();
    context.strokeStyle = palette.grey;
    context.lineWidth = 1;
    context.setLineDash([4, 5]);
    context.beginPath();
    context.moveTo(left, middle);
    context.lineTo(right, middle);
    context.stroke();
    context.setLineDash([]);
  }

  if (grade) {
    context.strokeStyle = palette.cyan;
    context.lineWidth = 2.5;
    for (const sign of [1, -1]) {
      context.beginPath();
      for (let step = 0; step <= WAVE_STEPS; step++) {
        const x = step / WAVE_STEPS;
        const pointX = left + x * length;
        const pointY = middle - sign * amplitude * amplitudeAt(task, x);
        if (step) context.lineTo(pointX, pointY);
        else context.moveTo(pointX, pointY);
      }
      if (sign < 0) context.setLineDash([6, 5]);
      context.stroke();
      context.setLineDash([]);
    }
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    for (const missing of grade.missing) {
      context.strokeStyle = palette.red;
      context.setLineDash([3, 3]);
      context.lineWidth = 2;
      context.beginPath();
      context.arc(left + missing.x * length, middle, MARKER_RADIUS, 0, Math.PI * 2);
      context.stroke();
      context.setLineDash([]);
      context.fillStyle = palette.red;
      context.font = '700 13px system-ui';
      context.fillText(missing.type, left + missing.x * length, middle);
    }
  }

  context.textAlign = 'center';
  context.textBaseline = 'middle';
  for (const mark of shown) {
    const pointX = left + mark.x * length;
    context.fillStyle = mark.type === 'N' ? palette.blue : palette.orange;
    context.beginPath();
    context.arc(pointX, middle, MARKER_RADIUS, 0, Math.PI * 2);
    context.fill();
    if (grade) {
      context.lineWidth = 3;
      context.strokeStyle = 'ok' in mark && mark.ok ? palette.green : palette.red;
      context.stroke();
    }
    context.fillStyle = palette.background;
    context.font = '800 14px system-ui';
    context.fillText(mark.type, pointX, middle + 0.5);
  }

  context.fillStyle = palette.muted;
  context.font = '12px system-ui';
  context.textBaseline = 'alphabetic';
  context.fillText(kind === 'string' ? 'fixed end' : kind === 'closed' ? 'closed end' : 'open end', left + 18, height - 8);
  context.fillText(kind === 'string' ? 'fixed end' : 'open end', right - 18, height - 8);
  context.fillText('length L', (left + right) / 2, height - 8);
};

const feedback = (task: DrawTask, grade: Grade) => {
  if (grade.ok) return `Correct. ${taskRule(task)} The wave drawn is the displacement pattern that fits.`;

  const swapped = grade.wrongType ? 'Some N and A labels are swapped. ' : '';
  const count = grade.missing.length;
  const missing = count ? `${count} position${count > 1 ? 's are' : ' is'} missing or misplaced (dashed red). ` : '';
  const extra = grade.extra && !grade.wrongType ? 'There are extra markers that do not belong. ' : '';

  return `Not quite. ${swapped}${missing}${extra}Remember: ${endsReminder(task)}, and N to A is λ/4. ${taskRule(task)}`;
};

const otherTask = (current: DrawTask) => {
  const choices = DRAW_TASKS.filter((task) => task !== current);

  return choices[Math.floor(Math.random() * choices.length)] ?? current;
};

export const DrawWave = () => {
  const [task, setTask] = useState<DrawTask>(START_TASK);
  const [marks, setMarks] = useState<readonly Mark[]>([]);
  const [tool, setTool] = useState<Tool>('N');
  const [grade, setGrade] = useState<Grade | null>(null);
  const [, setDone] = usePersistentState(DRAW_KEY, parseDraw, NO_DRAW);

  const start = (next: DrawTask) => {
    setTask(next);
    setMarks([]);
    setGrade(null);
  };

  const check = () => {
    const result = gradeMarks(task, marks);
    setGrade(result);
    if (result.ok) setDone((done) => (done.includes(taskKey(task)) ? done : [...done, taskKey(task)]));
  };

  const place = (event: PointerEvent<HTMLCanvasElement>) => {
    if (grade) return;
    const [pointerX] = pointerOnCanvas(event);
    const { left, length } = geometry(event.currentTarget.clientWidth, CANVAS_HEIGHT);
    const x = (pointerX - left) / length;
    if (x < -OUTSIDE_CLICK_SHARE || x > 1 + OUTSIDE_CLICK_SHARE) return;
    setMarks(placeMark(marks, tool, clamp(x, 0, 1), length));
  };

  return (
    <>
      <p>{taskPrompt(task)}</p>
      <ControlBar>
        {TOOLS.map(({ tool: option, label }) => (
          <Button key={option} size="small" variant="contained" aria-pressed={tool === option} onClick={() => setTool(option)} sx={{ opacity: tool === option ? 1 : 0.6 }}>
            {label}
          </Button>
        ))}
        <span>Choose N or A, then click on the line. Click a marker again to remove it.</span>
      </ControlBar>
      <SimulationCanvas label="Standing wave drawing area" height={{ wide: CANVAS_HEIGHT, narrow: CANVAS_HEIGHT }} onDraw={(frame) => drawFrame(frame, task, marks, grade)} onPointerDown={place} />
      <ControlBar>
        <Button size="small" variant="contained" onClick={check} disabled={grade !== null}>
          Check my diagram
        </Button>
        <Button size="small" variant="outlined" onClick={() => start(task)}>
          Clear
        </Button>
        <Button size="small" variant="outlined" onClick={() => start(otherTask(task))}>
          New diagram
        </Button>
      </ControlBar>
      {grade && <Readout aria-live="polite">{feedback(task, grade)}</Readout>}
    </>
  );
};
