import Typography from '@mui/material/Typography';
import { useRef, useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line, plotFrame } from '../../../simulation/drawing';
import { fixed, fmt, nice } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { impact, type Landing } from './impulseMaths';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { TeachingToggle } from '../../../simulation/TeachingToggle';
import { drawArrowLabel, EXAM_INK, examArrow, examAxes, STROKE_PX, TEACHING_TOGGLE_LABEL } from './mechanicsStyle';

const GRAPH_SECONDS = 0.45;
const CURVE_POINTS = 100;
const REPLAY_SECONDS = 2.2;
const NARROW_PX = 560;
const APPROACH_SECONDS = 0.6;
const HIT_SECONDS = 1.2;
const DROP = 44;
const POD = { width: 52, height: 40 };
const EXAM_ARROW_PX = 30;

type PodFrame = {
  readonly width: number;
  readonly height: number;
  readonly mass: number;
  readonly speed: number;
  readonly contact: number;
  readonly played: number;
  readonly approach: number;
  readonly revealed: number;
  readonly settle: number;
  readonly bounces: boolean;
  readonly isFalling: boolean;
  readonly isTeaching: boolean;
};

/** The cushion squashes as the pod pushes into it, then springs back; the graph is to scale, this is slow motion. */
const drawPod = (context: CanvasRenderingContext2D, frame: PodFrame) => {
  const { width, height, mass, speed, contact, played, approach, revealed, settle, isTeaching } = frame;
  const centre = width / 2 + 10;
  const ground = height - 50;
  const cushion = 8 + contact * 160;
  const squash = played >= APPROACH_SECONDS ? cushion * 0.45 * Math.sin(Math.PI * revealed) : 0;
  const cushionHeight = cushion - squash;
  const lift = played < APPROACH_SECONDS ? DROP * (1 - approach) : frame.bounces ? DROP * 0.25 * settle : 0;
  const top = ground - cushionHeight - lift - POD.height;

  line(context, 14, ground, width + 6, ground, isTeaching ? palette.axis : EXAM_INK, isTeaching ? 3 : STROKE_PX);
  context.fillStyle = palette.grid;
  context.strokeStyle = isTeaching ? palette.cyan : EXAM_INK;
  context.lineWidth = isTeaching ? 1.5 : STROKE_PX;
  context.beginPath();
  context.roundRect(centre - 45, ground - cushionHeight, 90, cushionHeight, 6);
  if (isTeaching) context.fill();
  context.stroke();

  if (!isTeaching) {
    context.beginPath();
    context.roundRect(centre - POD.width / 2, top, POD.width, POD.height, 8);
    context.stroke();
    examArrow(context, centre, top + POD.height / 2, centre, top + POD.height + EXAM_ARROW_PX);
    drawArrowLabel(context, 'v', centre, top + POD.height / 2, 0, 1, POD.height / 2 + EXAM_ARROW_PX);
    return;
  }

  if (cushionHeight > 22) drawRichText(context, '​cushion', centre, ground - cushionHeight / 2 + 4, palette.cyan, 10, 'center');
  if (frame.isFalling && played < APPROACH_SECONDS) for (const offset of [-20, 0, 20]) line(context, centre + offset, top - 8, centre + offset, top - 20, palette.muted, 2);
  context.fillStyle = palette.red;
  context.beginPath();
  context.roundRect(centre - POD.width / 2, top, POD.width, POD.height, 8);
  context.fill();
  drawRichText(context, `​${mass} kg`, centre, top + POD.height / 2 + 4, palette.background, 11, 'center');
  arrow(context, centre, top - 56, centre, top - 12, palette.orange, 3, 10);
  drawRichText(context, `${speed} m s⁻¹`, centre + 8, top - 40, palette.orange, 11);
};

const LANDINGS = [
  ['stop', 'Stops dead'],
  ['bounce', 'Bounces back at half speed'],
] as const;

export const ImpulseLab = () => {
  const [mass, setMass] = useState(70);
  const [speed, setSpeed] = useState(15);
  const [contact, setContact] = useState(0.15);
  const [landing, setLanding] = useState<Landing>('stop');
  const [isPlaying, setIsPlaying] = useState(true);
  const [isTeaching, setIsTeaching] = useState(true);
  const played = useRef(0);
  const result = impact(mass, speed, contact, landing);

  const replay = () => {
    played.current = 0;
    setIsPlaying(true);
  };

  const advance = (dt: number) => {
    played.current = Math.min(REPLAY_SECONDS, played.current + dt);
    if (played.current >= REPLAY_SECONDS) setIsPlaying(false);
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const revealed = Math.min(1, Math.max(0, (played.current - APPROACH_SECONDS) / HIT_SECONDS));
    const approach = Math.min(1, played.current / APPROACH_SECONDS);
    const settle = Math.min(1, Math.max(0, (played.current - APPROACH_SECONDS - HIT_SECONDS) / (REPLAY_SECONDS - APPROACH_SECONDS - HIT_SECONDS)));
    const sideWidth = width < NARROW_PX ? 0 : Math.min(170, width * 0.2);
    if (sideWidth) drawPod(context, { width: sideWidth, height, mass, speed, contact, played: played.current, approach, revealed, settle, bounces: landing === 'bounce', isFalling: isPlaying, isTeaching });
    const reference = (Math.PI / 2) * (result.dp / 0.05);
    const step = nice((reference * 1.25) / 5);
    const yMax = step * 5;
    const area = { x: sideWidth + 70, y: 40, width: width - sideWidth - 100, height: height - 90 };
    const range = { xMin: 0, xMax: GRAPH_SECONDS, yMin: 0, yMax };
    const { toX, toY } = isTeaching ? plotFrame(context, area, range, { y: 'F (N)', x: 't (s)', formatY: (value) => fmt(value, 2) }) : examAxes(context, area, range, { y: 'F (N)', x: 't (s)' });
    const until = revealed * contact;
    context.beginPath();
    for (let i = 0; i <= CURVE_POINTS; i++) {
      const t = (until * i) / CURVE_POINTS;
      const y = toY(Math.min(result.forceAt(t), yMax));
      if (i) context.lineTo(toX(t), y);
      else context.moveTo(toX(t), y);
    }
    context.strokeStyle = isTeaching ? palette.cyan : EXAM_INK;
    context.lineWidth = isTeaching ? 2.5 : STROKE_PX;
    context.stroke();
    if (revealed < 1) return;

    line(context, toX(0), toY(Math.min(result.average, yMax)), toX(contact), toY(Math.min(result.average, yMax)), isTeaching ? palette.orange : EXAM_INK, isTeaching ? 2 : STROKE_PX, [6, 4]);
    if (!isTeaching) return;

    if (result.peak > yMax) drawRichText(context, `peak off scale: ${fmt(result.peak)} N`, toX(contact) + 8, 52, palette.red, 11);
    else drawRichText(context, `average F = ${fmt(result.average)} N`, toX(contact) + 8, toY(result.average) + 4, palette.orange, 11);
    drawRichText(context, `area = Δp = ${fmt(result.dp)} N s`, sideWidth + 80, height - 20, palette.cyan, 11);
  };

  const speedChange = landing === 'bounce' ? speed * 1.5 : speed;
  const working = `Working: $F\\Delta t = \\Delta p = m\\Delta v = ${mass} \\times ${fmt(speedChange)} = ${fmt(result.dp)}\\,\\mathrm{kg\\,m\\,s^{-1}}$, so $F = \\dfrac{\\Delta p}{\\Delta t} = \\dfrac{${fmt(result.dp)}}{${fixed(contact, 3)}} = ${fmt(result.average)}\\,\\mathrm{N}$.`;
  const times = contact / 0.01;
  const bounceNote = landing === 'bounce' ? ' Bouncing back means a bigger $\\Delta p$ (stop, then go back up), so a bigger force than stopping dead in the same time.' : '';
  const note = `Every curve with these settings has the same area, ${fmt(result.dp)} N s, because the change in momentum is fixed by the mass and speed. This stopping time is ${fmt(times, 2)} times longer than a 0.010 s hard stop, so the average force is ${fmt(times, 2)} times smaller.${bounceNote}${
    isPlaying ? ' The animation is in slow motion; the graph is drawn to scale.' : ' Tap the graph to replay the impact.'
  }`;

  return (
    <div>
      <SimulationCanvas
        label="Force-time graph of an impact with constant area"
        height={{ wide: 380, narrow: 300 }}
        isPaused={!isPlaying}
        onDraw={draw}
        onAdvance={advance}
        onPointerDown={replay}
      />
      <ControlBar>
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 12, color: 'text.secondary' }}>
          {isPlaying ? 'SLOW MOTION' : 'IMPACT ANALYSIS'} · Δt = {contact.toFixed(3)} s
        </Typography>
        <TeachingToggle label={TEACHING_TOGGLE_LABEL} isOn={isTeaching} onChange={setIsTeaching} />
        <SliderControl label="Pod mass" value={mass} text={`${mass} kg`} min={10} max={150} step={5} onChange={(next) => { setMass(next); replay(); }} />
        <SliderControl label="Impact speed" value={speed} text={`${speed} m s⁻¹`} min={1} max={25} step={1} onChange={(next) => { setSpeed(next); replay(); }} />
        <SliderControl label="Stopping time, Δt" value={contact} text={`${contact.toFixed(3)} s`} min={0.01} max={0.4} step={0.01} onChange={(next) => { setContact(next); replay(); }} />
        <SegmentedControl label="Landing outcome" value={landing} options={LANDINGS} onChange={(next) => { setLanding(next); replay(); }} />
        <Readout>
          Change in momentum <strong>{fmt(result.dp)} kg m s⁻¹ up</strong> · Average force <strong>{fmt(result.average)} N</strong> · Average force ÷ weight <strong>{fmt(result.timesWeight, 2)} × weight</strong>
        </Readout>
        <Typography role="status" component="div" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          <MathText>{working}</MathText>
        </Typography>
        <Typography component="div" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          <MathText>{note}</MathText>
        </Typography>
      </ControlBar>
    </div>
  );
};
