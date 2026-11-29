import Button from '@mui/material/Button';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useRef, useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { resultantArrow } from './resultantArrow';
import {
  challengeText,
  crossingNote,
  headingText,
  landingText,
  motionOf,
  pickTarget,
  SETTINGS,
  timeText,
  travelDirection,
  verdictOf,
  type Setting,
} from './relativeVelocityMaths';

const TRIP_SECONDS = 4;
const PANEL_FRACTION = 0.28;
const PANEL_MAX = 230;
const BANK_HEIGHT = 40;
const CHALLENGE_MIN_SHARE = 0.4;
const CHALLENGE_SPREAD = 0.6;

type Phase = 'ready' | 'go' | 'done';
type Verdict = { readonly tone: 'info' | 'ok' | 'bad'; readonly text: string };

export const RelativeVelocityLab = () => {
  const [setting, setSetting] = useState<Setting>('river');
  const config = SETTINGS[setting];
  const [speed, setSpeed] = useState(config.speed.start);
  const [current, setCurrent] = useState(config.current.start);
  const [heading, setHeading] = useState(0);
  const [phase, setPhase] = useState<Phase>('ready');
  const [target, setTarget] = useState<number | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [shownTime, setShownTime] = useState(0);
  const time = useRef(0);
  const motion = motionOf(setting, speed, current, heading);

  const reset = () => {
    time.current = 0;
    setShownTime(0);
    setPhase('ready');
  };

  const change = (apply: () => void) => {
    apply();
    setVerdict(null);
    reset();
  };

  const chooseSetting = (next: Setting) => {
    setSetting(next);
    setSpeed(SETTINGS[next].speed.start);
    setCurrent(SETTINGS[next].current.start);
    setHeading(0);
    setTarget(null);
    setVerdict(null);
    reset();
  };

  const newChallenge = () => {
    const next = pickTarget(setting);
    const { current: range, speed: speedRange } = config;
    setTarget(next);
    setCurrent(Number((range.min + (CHALLENGE_MIN_SHARE + Math.random() * CHALLENGE_SPREAD) * (range.max - range.min)).toFixed(1)));
    setSpeed(speedRange.start);
    setHeading(0);
    setVerdict({ tone: 'info', text: challengeText(setting, next) });
    reset();
  };

  const advance = (dt: number) => {
    time.current = Math.min(motion.time, time.current + (dt * motion.time) / TRIP_SECONDS);
    if (time.current < motion.time) return;
    setPhase('done');
    setShownTime(time.current);
    if (target !== null) {
      const result = verdictOf(setting, motion.drift, target);
      setVerdict({ tone: result.isOnTarget ? 'ok' : 'bad', text: result.text });
    }
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const isRiver = setting === 'river';
    const isNarrow = width < NARROW_WIDTH_PX;
    const panelWidth = isNarrow ? 0 : Math.min(PANEL_MAX, width * PANEL_FRACTION);
    const sceneHeight = isNarrow ? height - 160 : height;
    const left = 12;
    const right = width - panelWidth - 12;
    const top = BANK_HEIGHT;
    const bottom = sceneHeight - BANK_HEIGHT;
    const scale = (bottom - top) / config.crossing;
    const centre = (left + right) / 2;
    const toX = (x: number) => centre + x * scale;
    const toY = (y: number) => bottom - y * scale;
    const t = time.current;

    if (isRiver) {
      context.fillStyle = palette.grid;
      context.fillRect(left, 0, right - left, top);
      context.fillRect(left, bottom, right - left, sceneHeight - bottom);
      context.save();
      context.globalAlpha = 0.1;
      context.fillStyle = palette.cyan;
      context.fillRect(left, top, right - left, bottom - top);
      context.restore();
      drawRichText(context, 'current →', left + 8, top + 18, palette.cyan, 11);
    } else {
      for (let x = left; x < right; x += 40) line(context, x, 0, x, sceneHeight, palette.grid, 1);
      for (let y = 0; y < sceneHeight; y += 40) line(context, left, y, right, y, palette.grid, 1);
      drawRichText(context, 'wind →', left + 8, 36, palette.cyan, 11);
    }
    context.fillStyle = palette.muted;
    context.fillRect(toX(0) - 8, bottom - 2, 16, 4);
    drawRichText(context, isRiver ? 'start' : 'departure', toX(0), bottom + 18, palette.muted, 11, 'center');
    const destination = target ?? (isRiver ? null : 0);
    if (destination !== null) {
      context.fillStyle = palette.orange;
      context.fillRect(toX(destination) - 14, top - 6, 28, 8);
      drawRichText(context, config.destination, toX(destination), top + 18, palette.orange, 11, 'center');
    }

    const px = motion.vx * t;
    const py = motion.vy * t;
    if (phase !== 'ready') line(context, toX(0), toY(0), toX(px), toY(py), palette.green, 2, [5, 5]);
    else {
      context.save();
      context.globalAlpha = 0.35;
      line(context, toX(0), toY(0), toX(motion.drift), toY(config.crossing), palette.green, 1.5, [3, 6]);
      context.restore();
    }
    context.save();
    context.translate(toX(px), toY(py));
    context.rotate(motion.heading);
    context.fillStyle = palette.orange;
    context.beginPath();
    if (isRiver) {
      context.moveTo(0, -16);
      context.quadraticCurveTo(8, -6, 7, 12);
      context.lineTo(-7, 12);
      context.quadraticCurveTo(-8, -6, 0, -16);
    } else {
      for (const [x, y] of [[0, -16], [3, -4], [16, 3], [3, 2], [2, 10], [6, 14], [-6, 14], [-2, 10], [-3, 2], [-16, 3], [-3, -4]] as const) context.lineTo(x, y);
    }
    context.closePath();
    context.fill();
    context.restore();

    const panelLeft = isNarrow ? 12 : width - panelWidth;
    const panelTop = isNarrow ? height - 150 : 10;
    const panelW = isNarrow ? width - 24 : panelWidth - 10;
    const panelH = isNarrow ? 140 : height - 20;
    context.fillStyle = palette.grid;
    context.beginPath();
    context.roundRect(panelLeft, panelTop, panelW, panelH, 10);
    context.fill();
    drawRichText(context, 'VECTOR TRIANGLE', panelLeft + 14, panelTop + 20, palette.muted, 10);
    const keyHeight = isNarrow ? 10 : 60;
    const availableW = panelW - 30;
    const availableH = panelH - 40 - keyHeight;
    const spanX = Math.max(config.speed.max, config.current.max + config.speed.max * 0.5);
    const k = Math.min(availableW / (spanX * 1.4), availableH / config.speed.max);
    const boatX = speed * Math.sin(motion.heading) * k;
    const boatY = speed * Math.cos(motion.heading) * k;
    const minX = Math.min(0, boatX);
    const maxX = Math.max(0, boatX, boatX + current * k);
    const originX = panelLeft + panelW / 2 - (minX + maxX) / 2;
    const originY = panelTop + 28 + (availableH + boatY) / 2;
    arrow(context, originX, originY, originX + boatX, originY - boatY, palette.orange, 3, 10);
    if (current > 0) arrow(context, originX + boatX, originY - boatY, originX + boatX + current * k, originY - boatY, palette.cyan, 3, 10);
    resultantArrow(context, originX, originY, originX + boatX + current * k, originY - boatY, palette.green, 3.5, 11);
    const keyY = isNarrow ? panelTop + 44 : panelTop + panelH - 50;
    drawRichText(context, config.craft, panelLeft + 14, keyY, palette.orange, 11);
    drawRichText(context, config.flow, panelLeft + 14, keyY + 16, palette.cyan, 11);
    drawRichText(context, 'resultant', panelLeft + 14, keyY + 32, palette.green, 11);
  };

  const resultantSpeed = Math.hypot(motion.vx, motion.vy);
  const hudText = phase === 'go' ? `${setting === 'river' ? 'CROSSING' : 'FLYING'} · t = ${timeText(setting, shownTime)}` : phase === 'done' ? 'ARRIVED' : 'READY';

  return (
    <div>
      <ToggleButtonGroup exclusive size="small" aria-label="Context" value={setting} onChange={(_event, next: Setting | null) => next && chooseSetting(next)} sx={{ mb: 1 }}>
        <ToggleButton value="river">Boat crossing a river</ToggleButton>
        <ToggleButton value="plane">Plane in a crosswind</ToggleButton>
      </ToggleButtonGroup>
      <SimulationCanvas
        label={`Top-down view of ${setting === 'river' ? 'a boat crossing a river' : 'a plane crossing a crosswind'}, with its vector triangle`}
        height={{ wide: 440, narrow: 600 }}
        isPaused={phase !== 'go'}
        onDraw={draw}
        onAdvance={advance}
        onReadout={() => setShownTime(time.current)}
      />
      <ControlBar>
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 12, color: 'text.secondary' }}>{hudText}</Typography>
        <SliderControl label={config.speedLabel} value={speed} text={`${fmt(speed)} ${config.speedUnit}`} min={config.speed.min} max={config.speed.max} step={config.speed.step} onChange={(next) => change(() => setSpeed(next))} />
        <SliderControl label={config.currentLabel} value={current} text={`${fmt(current)} ${config.speedUnit}`} min={config.current.min} max={config.current.max} step={config.current.step} onChange={(next) => change(() => setCurrent(next))} />
        <SliderControl label={config.headingLabel} value={heading} text={headingText(setting, heading)} min={-80} max={80} step={1} onChange={(next) => change(() => setHeading(next))} />
        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button variant="contained" onClick={() => { setVerdict(null); time.current = 0; setShownTime(0); setPhase('go'); }}>GO</Button>
          <Button variant="outlined" onClick={newChallenge}>New challenge</Button>
        </div>
        {verdict && (
          <Typography role="status" sx={{ gridColumn: '1 / -1', fontSize: 13, color: verdict.tone === 'ok' ? 'success.main' : verdict.tone === 'bad' ? 'error.main' : 'text.secondary' }}>
            {verdict.text}
          </Typography>
        )}
        <Readout>
          Resultant speed <strong>{fmt(resultantSpeed)} {config.speedUnit}</strong> · Direction of travel <strong>{travelDirection(setting, motion.vx, motion.vy)}</strong> · Crossing time <strong>{timeText(setting, motion.time)}</strong> · Lands{' '}
          <strong>{landingText(setting, motion.drift)}</strong>
        </Readout>
        <Typography component="div" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          <MathText>{crossingNote(setting, speed, current, heading)}</MathText>
        </Typography>
      </ControlBar>
    </div>
  );
};
