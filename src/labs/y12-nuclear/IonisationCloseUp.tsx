import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useRef, useState } from 'react';
import { ControlBar, Readout } from '../../simulation/controls';
import { arrow, ball, clear, wavy } from '../../simulation/drawing';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SegmentedControl } from '../../simulation/SegmentedControl';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { ATOMS, CLOSE_UPS, energyAt, placeAt, stageSpan, type Captor, type CloseUp, type Key, type Spot } from './closeUpScenes';
import { RADIATION_NAMES, type RadiationType } from './radiation';

const CHOICES = (['a', 'b', 'g'] as const).map((type) => [type, RADIATION_NAMES[type]] as const);
const COLOURS: Readonly<Record<RadiationType, string>> = { a: palette.orange, b: palette.cyan, g: palette.green };
const SYMBOLS: Readonly<Record<RadiationType, string>> = { a: 'α (2+)', b: 'β (−)', g: 'γ' };
const ORBIT_RADIANS_PER_SECOND = 2.5;
const SHELL_SHARE_OF_WIDTH = 0.035;
const LONGEST_ARROW_PX = 55;
/** Scene seconds per real second: slowed so each stage can be followed. */
const PLAY_RATE = 0.6;
const PHOTON_LENGTH_PX = 28;
/** A moment after `seconds`, to find which way a path is heading. */
const LOOK_AHEAD_SECONDS = 0.02;

type Frame = { readonly context: CanvasRenderingContext2D; readonly width: number; readonly height: number; readonly seconds: number };

const pixels = ({ width, height }: Frame, { x, y }: Spot) => ({ x: x * width, y: y * height });

const orbitPoint = (frame: Frame, centre: Spot, angle: number, radiusShare = 1) => {
  const { x, y } = pixels(frame, centre);
  const radius = radiusShare * SHELL_SHARE_OF_WIDTH * frame.width;

  return { x: x + radius * Math.cos(angle), y: y + radius * Math.sin(angle) };
};

const lastPlace = (keys: readonly Key[]): Spot => {
  const [, x, y] = keys.at(-1) ?? [0, 0, 0];

  return { x, y };
};

const drawAtoms = (frame: Frame, scene: CloseUp) => {
  const { context, width, seconds } = frame;

  ATOMS.forEach((atom, index) => {
    const { x, y } = pixels(frame, atom);
    context.strokeStyle = palette.axis;
    context.setLineDash([3, 4]);
    context.beginPath();
    context.arc(x, y, SHELL_SHARE_OF_WIDTH * width, 0, 2 * Math.PI);
    context.stroke();
    context.setLineDash([]);
    ball(context, x, y, 5, palette.muted);

    const mark = scene.ions.findLast(({ atom: marked, at }) => marked === index && at <= seconds);
    const label = mark ? `${mark.sign} ion` : 'neutral atom';
    drawRichText(context, label, x, y + SHELL_SHARE_OF_WIDTH * width + 16, mark ? palette.yellow : palette.muted, 12, 'center');

    const freed = scene.freed.find(({ atom: from }) => from === index);
    if (freed && seconds >= freed.releasedAt) return;

    const angle = freed ? freed.releaseAngle + ORBIT_RADIANS_PER_SECOND * (seconds - freed.releasedAt) : ORBIT_RADIANS_PER_SECOND * seconds + index;
    const electron = orbitPoint(frame, atom, angle);
    ball(context, electron.x, electron.y, 3.5, palette.blue);
  });
};

const captorCentre = (scene: CloseUp, captor: Captor) => (captor === 'particle' ? lastPlace(scene.particle) : (ATOMS[captor] ?? ATOMS[0]));

const drawFreedElectrons = (frame: Frame, scene: CloseUp) => {
  const { context, seconds } = frame;

  scene.freed.forEach(({ atom, releasedAt, releaseAngle, path, capturedBy }, index) => {
    if (seconds < releasedAt) return;

    const isCaptured = capturedBy !== undefined && seconds >= (path.at(-1)?.[0] ?? 0);
    const start = orbitPoint(frame, ATOMS[atom] ?? { x: 0, y: 0 }, releaseAngle);
    const place = placeAt([[releasedAt, start.x / frame.width, start.y / frame.height], ...path], seconds) ?? { x: 0, y: 0 };
    const electron = isCaptured ? orbitPoint(frame, captorCentre(scene, capturedBy), ORBIT_RADIANS_PER_SECOND * seconds + index * Math.PI, 0.6) : pixels(frame, place);

    ball(context, electron.x, electron.y, 3.5, palette.blue);
    if (!isCaptured) drawRichText(context, 'free electron', electron.x, electron.y + 16, palette.blue, 11, 'center');
  });
};

const drawParticle = (frame: Frame, scene: CloseUp, type: RadiationType) => {
  const { context, seconds } = frame;
  const endAt = scene.particle.at(-1)?.[0] ?? 0;
  const isMoving = seconds < endAt;
  const colour = COLOURS[type];
  if (!isMoving && type === 'g') return;

  if (!isMoving && scene.capturedBy !== undefined) {
    const electron = orbitPoint(frame, ATOMS[scene.capturedBy] ?? ATOMS[0], ORBIT_RADIANS_PER_SECOND * seconds + Math.PI);
    ball(context, electron.x, electron.y, 3.5, colour);

    return;
  }

  const here = pixels(frame, placeAt(scene.particle, seconds) ?? lastPlace(scene.particle));
  const ahead = pixels(frame, placeAt(scene.particle, seconds + LOOK_AHEAD_SECONDS) ?? lastPlace(scene.particle));
  const heading = Math.atan2(ahead.y - here.y, ahead.x - here.x);

  if (type === 'g') {
    wavy(context, here.x - PHOTON_LENGTH_PX * Math.cos(heading), here.y - PHOTON_LENGTH_PX * Math.sin(heading), here.x, here.y, colour);
  } else {
    ball(context, here.x, here.y, type === 'a' ? 7 : 4, colour);
  }

  const capturedAll = scene.freed.every(({ capturedBy, path }) => capturedBy === 'particle' && seconds >= (path.at(-1)?.[0] ?? 0));
  const label = type === 'a' && scene.freed.length > 0 && capturedAll ? 'helium atom' : SYMBOLS[type];
  drawRichText(context, label, here.x, here.y - 26, colour, 13, 'center');

  if (!isMoving || type === 'g') return;

  const length = LONGEST_ARROW_PX * Math.sqrt(energyAt(scene, seconds));
  arrow(context, here.x + 10 * Math.cos(heading), here.y + 10 * Math.sin(heading), here.x + (10 + length) * Math.cos(heading), here.y + (10 + length) * Math.sin(heading), colour);
};

/** A close-up of single ionisations, one stage at a time: where the energy to free an electron comes from, and what captures the radiation at the end. */
export const IonisationCloseUp = () => {
  const [type, setType] = useState<RadiationType>('a');
  const [stage, setStage] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const clock = useRef(0);
  const scene = CLOSE_UPS[type];
  const energy = energyAt(scene, seconds);
  const { to } = stageSpan(scene, stage);
  const stageOptions = scene.stages.map(({ label }, index) => [String(index), `${index + 1}. ${label}`] as const);
  const isLastStage = stage === scene.stages.length - 1;

  const play = (nextType: RadiationType, nextStage: number) => {
    setType(nextType);
    setStage(nextStage);
    clock.current = stageSpan(CLOSE_UPS[nextType], nextStage).from;
    setSeconds(clock.current);
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    const frame = { context, width, height, seconds: clock.current };
    clear(context, width, height);
    drawAtoms(frame, scene);
    drawFreedElectrons(frame, scene);
    drawParticle(frame, scene, type);
  };

  return (
    <div>
      <SegmentedControl label="Radiation" value={type} options={CHOICES} onChange={(next) => play(next, 0)} />
      <SegmentedControl label="Stage" value={String(stage)} options={stageOptions} onChange={(next) => play(type, Number(next))} />
      <SimulationCanvas
        label={`Close-up of ${RADIATION_NAMES[type]} radiation ionising atoms of the air, then being captured or absorbed`}
        height={{ wide: 280, narrow: 240 }}
        onDraw={draw}
        onAdvance={(dt) => (clock.current = Math.min(to, clock.current + PLAY_RATE * dt))}
        onReadout={() => setSeconds(clock.current)}
      />
      <Typography sx={{ minHeight: '4.5em', my: 1 }}>
        <strong>
          Stage {stage + 1} of {scene.stages.length}.
        </strong>{' '}
        {scene.stages[stage]?.text}
      </Typography>
      <ControlBar>
        <Button variant="outlined" size="small" disabled={stage === 0} onClick={() => play(type, stage - 1)}>
          Back
        </Button>
        <Button variant="outlined" size="small" onClick={() => play(type, stage)}>
          Replay this stage
        </Button>
        <Button variant="contained" size="small" disabled={isLastStage} onClick={() => play(type, stage + 1)}>
          Next stage
        </Button>
        <Readout>
          {type === 'g' ? 'Photon energy left ' : 'Kinetic energy left '}
          <strong>{Math.round(energy * 100)}%</strong>
          {type === 'g' ? '' : ' (the arrow shows its velocity)'}
        </Readout>
      </ControlBar>
      <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
        The loss in each ionisation is drawn far bigger than it really is. A real alpha or beta particle loses only a tiny share of its energy each time, so it makes many thousands of ion pairs before it stops.
      </Typography>
    </div>
  );
};
