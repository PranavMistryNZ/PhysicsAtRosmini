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
import { guessLabels, liftAt, liftNote, predictionPrompt, scalesOf, SNAP_HOLD_SECONDS, tripDuration, verdictText, type Guess, type Trip } from './liftMaths';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { GRAVITY, signed } from './signed';

const TRIP_OPTIONS = [
  ['up', 'Ride up'],
  ['down', 'Ride down'],
  ['snap', 'Cable snaps!'],
] as const;
const GUESSES: readonly Guess[] = ['more', 'same', 'less'];
const SLOW_FACTOR = 0.35;
const CHECK_AFTER_SECONDS = 0.3;
const SHAFT_FLOORS = 9;
const SHAFT_METRES = 30;
const CAR_HEIGHT = 90;

type Sample = readonly [time: number, velocity: number, reading: number];
type Run = { time: number; isRunning: boolean; history: Sample[]; isChecked: boolean };
type Verdict = { readonly isCorrect: boolean; readonly text: string };

const freshRun = (): Run => ({ time: 0, isRunning: false, history: [], isChecked: false });

export const LiftLab = () => {
  const [trip, setTrip] = useState<Trip>('up');
  const [mass, setMass] = useState(60);
  const [guess, setGuess] = useState<Guess | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [isSlow, setIsSlow] = useState(false);
  const [, setTick] = useState(0);
  const run = useRef<Run>(freshRun());
  const refresh = () => setTick((tick) => tick + 1);
  const duration = tripDuration(trip);
  const state = liftAt(trip, run.current.time);
  const { support, reading } = scalesOf(mass, state.acceleration);
  const { phase, note } = liftNote(trip, run.current.time, mass, state.velocity, state.acceleration, support);

  const clearPrediction = () => {
    setGuess(null);
    setVerdict(null);
  };
  const chooseTrip = (next: Trip) => {
    setTrip(next);
    run.current = freshRun();
    clearPrediction();
  };
  const start = () => {
    run.current = { ...freshRun(), isRunning: true };
    setVerdict(null);
    refresh();
  };

  const advance = (dt: number) => {
    const current = run.current;
    current.time = Math.min(duration, current.time + dt * (isSlow ? SLOW_FACTOR : 1));
    const at = liftAt(trip, current.time);
    const { reading: scaleReading } = scalesOf(mass, at.acceleration);
    current.history.push([current.time, at.velocity, scaleReading]);
    if (current.time >= duration) current.isRunning = false;
    if (!current.isChecked && guess && at.acceleration !== 0 && current.time > CHECK_AFTER_SECONDS) {
      current.isChecked = true;
      setVerdict({ isCorrect: guess === (trip === 'up' ? 'more' : 'less'), text: verdictText(trip, guess, scaleReading) });
    }
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const isNarrow = width < NARROW_WIDTH_PX;
    const shaftWidth = isNarrow ? width * 0.42 : Math.min(240, width * 0.27);
    const shaftX = 16;
    const shaftTop = 16;
    const shaftBottom = isNarrow ? height * 0.55 : height - 16;
    const toY = (metres: number) => shaftBottom - (metres / SHAFT_METRES) * (shaftBottom - shaftTop - CAR_HEIGHT) - CAR_HEIGHT;
    context.fillStyle = palette.grid;
    context.fillRect(shaftX, shaftTop, shaftWidth, shaftBottom - shaftTop);
    for (let floor = 0; floor <= SHAFT_FLOORS; floor++) {
      const y = toY(floor * 3) + CAR_HEIGHT;
      line(context, shaftX, y, shaftX + 10, y, palette.axis, 1);
      drawRichText(context, String(floor), shaftX + 14, y - 3, palette.muted, 9);
    }
    const carY = toY(state.height);
    const carX = shaftX + 26;
    const carWidth = shaftWidth - 40;
    if (trip !== 'snap' || run.current.time < SNAP_HOLD_SECONDS) line(context, carX + carWidth / 2, shaftTop, carX + carWidth / 2, carY, palette.ink, 1.5);
    context.fillStyle = palette.background;
    context.strokeStyle = palette.ink;
    context.lineWidth = 2;
    context.beginPath();
    context.roundRect(carX, carY, carWidth, CAR_HEIGHT, 4);
    context.fill();
    context.stroke();

    const px = carX + carWidth / 2;
    const feet = carY + CAR_HEIGHT - 22;
    context.fillStyle = palette.ink;
    context.beginPath();
    context.roundRect(px - 36, feet, 72, 19, 4);
    context.fill();
    context.fillStyle = palette.background;
    context.fillRect(px - 31, feet + 3, 62, 13);
    drawRichText(context, `${fmt(reading, 3)} kg`, px, feet + 13.5, palette.red, 11, 'center');
    context.strokeStyle = palette.ink;
    context.lineWidth = 3;
    context.lineCap = 'round';
    context.beginPath();
    context.arc(px, feet - 58, 7, 0, Math.PI * 2);
    context.moveTo(px, feet - 51);
    context.lineTo(px, feet - 24);
    context.moveTo(px, feet - 24);
    context.lineTo(px - 7, feet);
    context.moveTo(px, feet - 24);
    context.lineTo(px + 7, feet);
    context.moveTo(px - 10, feet - 44);
    context.lineTo(px + 10, feet - 44);
    context.stroke();
    if (Math.abs(state.velocity) > 0.05) arrow(context, carX - 8, carY + CAR_HEIGHT / 2, carX - 8, carY + CAR_HEIGHT / 2 - Math.sign(state.velocity) * Math.min(40, Math.abs(state.velocity) * 6), palette.blue, 2.5, 8);

    const fbX = isNarrow ? width * 0.74 : shaftX + shaftWidth + (width - shaftX - shaftWidth) * 0.18;
    const fbY = isNarrow ? height * 0.3 : height * 0.42;
    const ks = (isNarrow ? 70 : 110) / (110 * GRAVITY);
    context.fillStyle = palette.ink;
    context.beginPath();
    context.arc(fbX, fbY, 6, 0, Math.PI * 2);
    context.fill();
    arrow(context, fbX, fbY + 4, fbX, fbY + 4 + mass * GRAVITY * ks + 6, palette.pink, 3.5, 11);
    if (support > 1) arrow(context, fbX, fbY - 4, fbX, fbY - 4 - support * ks - 6, palette.blue, 3.5, 11);
    drawRichText(context, `mg = ${fmt(mass * GRAVITY)} N`, fbX + 12, fbY + 4 + mass * GRAVITY * ks, palette.pink, 11);
    drawRichText(context, `F = ${fmt(support)} N`, fbX + 12, fbY - support * ks, palette.blue, 11);
    drawRichText(context, 'FREE-BODY DIAGRAM', fbX - 40, isNarrow ? 24 : 26, palette.muted, 10);
    if (Math.abs(state.acceleration) > 0.01) {
      const netForce = mass * state.acceleration;
      drawRichText(context, `${isNarrow ? 'net ' : 'net force '}${fmt(Math.abs(netForce))} N ${netForce > 0 ? 'up' : 'down'}`, isNarrow ? width - 10 : fbX - 40, isNarrow ? height * 0.52 : fbY + 140, palette.orange, 11, isNarrow ? 'right' : 'left');
    }

    const left = isNarrow ? 50 : fbX + 150;
    const right = width - 16;
    const isSnap = trip === 'snap';
    const graphs = isNarrow
      ? ([[height * 0.6, height * 0.77], [height * 0.81, height * 0.97]] as const)
      : ([[30, height * 0.47], [height * 0.55, height - 26]] as const);
    const specs = [
      { label: 'v (m s⁻¹)', index: 1, low: isSnap ? -14 : -4, high: isSnap ? 14 : 4, zero: 0, color: palette.blue, rows: graphs[0] },
      { label: 'scales (kg)', index: 2, low: 0, high: isSnap ? mass * 2.6 : mass * 1.6, zero: mass, color: palette.red, rows: graphs[1] },
    ] as const;
    specs.forEach(({ label, index, low, high, zero, color, rows: [top, bottom] }) => {
      const toX = (seconds: number) => left + (seconds / duration) * (right - left);
      const toGraphY = (value: number) => bottom - ((value - low) / (high - low)) * (bottom - top);
      context.strokeStyle = palette.axis;
      context.lineWidth = 1;
      context.strokeRect(left, top, right - left, bottom - top);
      line(context, left, toGraphY(zero), right, toGraphY(zero), palette.axis, 1);
      drawRichText(context, label, left + 6, top + 14, palette.ink, 10);
      drawRichText(context, String(zero), left - 4, toGraphY(zero) + 4, palette.muted, 9, 'right');
      context.strokeStyle = color;
      context.lineWidth = 2.5;
      context.beginPath();
      run.current.history.forEach((sample, i) => {
        const y = toGraphY(Math.max(low, Math.min(high, sample[index])));
        if (i) context.lineTo(toX(sample[0]), y);
        else context.moveTo(toX(sample[0]), y);
      });
      context.stroke();
    });
    drawRichText(context, 't →', right, graphs[1][1] + 14, palette.muted, 10, 'right');
  };

  const labels = guessLabels(mass);

  return (
    <div>
      <SegmentedControl label="Trip" value={trip} options={TRIP_OPTIONS} onChange={chooseTrip} />
      <SimulationCanvas
        label="A lift moving in its shaft with a person on scales, a free-body diagram and graphs"
        height={{ wide: 460, narrow: 700 }}
        isPaused={!run.current.isRunning}
        onDraw={draw}
        onAdvance={advance}
        onReadout={refresh}
      />
      <ControlBar>
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 12, color: 'text.secondary' }}>{`${phase}${run.current.time > 0 ? ` · t = ${run.current.time.toFixed(1)} s` : ''}`}</Typography>
        <SliderControl label="Your mass" value={mass} text={`${mass} kg`} min={30} max={110} step={5} onChange={setMass} />
        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button variant="contained" onClick={start}>START TRIP</Button>
          <ToggleButton size="small" value="slow" selected={isSlow} onChange={() => setIsSlow((slow) => !slow)}>
            Slow motion
          </ToggleButton>
        </div>
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 13 }}>{predictionPrompt(trip)}</Typography>
        <ToggleButtonGroup exclusive size="small" aria-label="Prediction" value={guess} onChange={(_event, next: Guess | null) => setGuess(next)} sx={{ gridColumn: '1 / -1', flexWrap: 'wrap' }}>
          {GUESSES.map((option) => (
            <ToggleButton key={option} value={option}>
              {labels[option]}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        {verdict && (
          <Typography role="status" sx={{ gridColumn: '1 / -1', fontSize: 13, color: verdict.isCorrect ? 'success.main' : 'error.main' }}>
            {verdict.text}
          </Typography>
        )}
        <Readout>
          Scales read <strong>{fmt(reading, 3)} kg</strong> · Support force, <MathText>{'$F_{N}$'}</MathText> <strong>{fmt(support)} N</strong> · Weight, mg <strong>{fmt(mass * GRAVITY)} N</strong> · Acceleration (up +){' '}
          <strong>{signed(state.acceleration, 1, true)} m s⁻²</strong>
        </Readout>
        <Typography component="div" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          <MathText>{note}</MathText>
        </Typography>
      </ControlBar>
    </div>
  );
};
