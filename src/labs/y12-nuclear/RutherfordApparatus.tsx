import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout, SliderControl } from '../../simulation/controls';
import { clear } from '../../simulation/drawing';
import { fixed } from '../../simulation/format';
import { SegmentedControl } from '../../simulation/SegmentedControl';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { FLASH_SECONDS, drawApparatus, type Flash } from './drawApparatus';
import { MAX_ANGLE, angleUncertainty, layoutApparatus, partAt } from './apparatusLayout';
import { emitParticles, stepParticle, type Particle } from './apparatusParticles';
import { FAULT_OPTIONS, PARTS, setupText, type Fault, type PartId } from './rutherfordParts';
import { VerdictAlert } from './VerdictAlert';

const PART_OPTIONS = PARTS.map(({ id, name }) => [id, name] as const);
const SECONDS_PER_MINUTE = 60;

type Tally = { readonly flashes: number; readonly seconds: number };

const NO_TALLY: Tally = { flashes: 0, seconds: 0 };

export const RutherfordApparatus = () => {
  const [selected, setSelected] = useState<PartId>('source');
  const [fault, setFault] = useState<Fault>('none');
  const [angle, setAngle] = useState(0);
  const [tally, setTally] = useState<Tally>(NO_TALLY);
  const size = useRef({ width: 900, height: 420 });
  const run = useRef<{ tally: Tally; particles: Particle[]; flashes: Flash[] }>({ tally: NO_TALLY, particles: [], flashes: [] });
  const part = PARTS.find(({ id }) => id === selected) ?? PARTS[0];

  const restartCount = () => {
    run.current.tally = NO_TALLY;
    run.current.particles = [];
    run.current.flashes = [];
    setTally(NO_TALLY);
  };

  const chooseFault = (next: Fault) => {
    setFault(next);
    restartCount();
    if (next !== 'none') setSelected(PARTS.find(({ fault: broken }) => broken === next)?.id ?? selected);
  };

  const chooseAngle = (next: number) => {
    setAngle(next);
    restartCount();
  };

  const advance = (dt: number) => {
    const current = run.current;
    const layout = layoutApparatus(size.current, angle);
    const flying: Particle[] = [];
    let arrived = 0;

    for (const flash of current.flashes) flash.age += dt;
    current.flashes = current.flashes.filter(({ age }) => age < FLASH_SECONDS);

    for (const particle of [...current.particles, ...emitParticles(layout, fault, dt, Math.random)]) {
      const fate = stepParticle(particle, layout, fault, dt, Math.random);

      if (fate.kind === 'flying') flying.push(particle);
      if (fate.kind === 'hit') {
        arrived++;
        current.flashes.push({ offset: fate.offset, age: 0 });
      }
    }

    current.particles = flying;
    current.tally = { flashes: current.tally.flashes + arrived, seconds: current.tally.seconds + dt };
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    size.current = { width, height };
    clear(context, width, height);
    drawApparatus(context, { layout: layoutApparatus(size.current, angle), fault, selected, particles: run.current.particles, flashes: run.current.flashes });
  };

  const onPointerUp = ({ nativeEvent }: PointerEvent<HTMLCanvasElement>) => {
    const hit = partAt(layoutApparatus(size.current, angle), nativeEvent.offsetX, nativeEvent.offsetY);
    if (hit) setSelected(hit);
  };

  const perMinute = tally.seconds ? (tally.flashes / tally.seconds) * SECONDS_PER_MINUTE : 0;

  return (
    <div>
      <SegmentedControl label="Set-up of the apparatus" value={fault} options={FAULT_OPTIONS} onChange={chooseFault} />
      <SimulationCanvas
        label="Top view of Rutherford's experiment: alpha source in a lead block, collimator, gold foil, and a zinc sulfide screen and microscope that rotate around the foil inside an evacuated chamber"
        height={{ wide: 420, narrow: 340 }}
        onDraw={draw}
        onAdvance={advance}
        onReadout={() => setTally(run.current.tally)}
        onPointerUp={onPointerUp}
      />
      <VerdictAlert verdict={{ tone: fault === 'none' ? 'ok' : 'bad', text: setupText(fault) }} />
      <ControlBar>
        <SliderControl label="Detector angle from the straight-through direction" value={angle} text={`${angle}°`} min={0} max={MAX_ANGLE} step={1} onChange={chooseAngle} />
        <Button variant="outlined" size="small" onClick={restartCount}>
          Reset the count
        </Button>
        <Readout>
          Angle <strong>{angle}° ± {angleUncertainty(fault)}°</strong> · Flashes counted <strong>{tally.flashes}</strong> in <strong>{fixed(tally.seconds, 0)} s</strong> · Rate{' '}
          <strong>{fixed(perMinute, 0)} flashes per minute</strong>
        </Readout>
      </ControlBar>
      <SegmentedControl label="Part of the apparatus" value={selected} options={PART_OPTIONS} onChange={setSelected} />
      <Typography component="h3" sx={{ fontSize: 16, fontWeight: 700 }}>
        {part.name}
      </Typography>
      <Typography sx={{ mb: 0.5 }}>
        <strong>Why it is needed: </strong>
        {part.purpose}
      </Typography>
      <Typography sx={{ mb: 1 }}>
        <strong>Without it: </strong>
        {part.without}
      </Typography>
      <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
        Click a part of the picture, or choose it from the buttons. The microscope is drawn next to the screen; in the real apparatus the observer looked through it from outside. Back-scattering is shown far more often
        than the real 1 in 8000 so that you can see it.
      </Typography>
    </div>
  );
};
