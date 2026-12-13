import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { useRef, useState } from 'react';
import { ControlBar, Readout } from '../../simulation/controls';
import { clear } from '../../simulation/drawing';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SegmentedControl } from '../../simulation/SegmentedControl';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { poisson } from '../../simulation/random';
import {
  ABSORBER_NAMES,
  BACKGROUND_PER_MINUTE,
  MYSTERY_MIXES,
  RADIATION_FACTS,
  RADIATION_NAMES,
  STOPPED,
  correctedCount,
  expectedCountPerMinute,
  readingLabel,
  recordReading,
  revealText,
  typesEmitted,
  type Absorber,
  type RadiationType,
  type Reading,
  type SourceChoice,
} from './radiation';

type Particle = { type: RadiationType; x: number; y: number; vx: number; vy: number; isStopped: boolean };

const SPEED: Readonly<Record<RadiationType, number>> = { a: 150, b: 300, g: 420 };
const SYMBOL: Readonly<Record<RadiationType, string>> = { a: 'α', b: 'β', g: 'γ' };
const THICKNESS: Readonly<Record<Absorber, number>> = { none: 0, paper: 2, al: 8, pb: 26 };
const PARTICLES_PER_SECOND = 26;
/** The counter shows each second's count scaled to a minute, as the old lab did. */
const COUNTS_PER_SECOND_SCALE = 6;
const SCATTER_STEP = 1;
const SOURCES = [['a', 'Alpha source'], ['b', 'Beta source'], ['g', 'Gamma source'], ['x', 'Mystery source']] as const;
const ABSORBERS = (Object.keys(ABSORBER_NAMES) as Absorber[]).map((choice) => [choice, ABSORBER_NAMES[choice]] as const);

export const RadiationLab = () => {
  const [source, setSource] = useState<SourceChoice>('a');
  const [absorber, setAbsorber] = useState<Absorber>('none');
  const [hasField, setHasField] = useState(false);
  const [mystery] = useState<readonly RadiationType[]>(() => MYSTERY_MIXES[Math.floor(Math.random() * MYSTERY_MIXES.length)] ?? ['g']);
  const [readings, setReadings] = useState<readonly Reading[]>([]);
  const [shown, setShown] = useState<number | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const sim = useRef({ particles: [] as Particle[], spawn: 0, seconds: 0, whole: -1, shown: null as number | null });
  const types = typesEmitted(source, mystery);

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const centre = height / 2;
    const sourceX = width * 0.07;
    const absorberX = width * 0.55;
    const counterX = width * 0.86;
    const fieldLeft = width * 0.15;
    const fieldRight = width * 0.45;

    if (hasField) {
      context.fillStyle = 'rgba(197, 162, 255, 0.12)';
      context.fillRect(fieldLeft, 20, fieldRight - fieldLeft, height - 40);
      context.strokeStyle = palette.violet;
      context.globalAlpha = 0.5;
      for (let x = fieldLeft + 16; x < fieldRight; x += 32) {
        for (let y = 36; y < height - 20; y += 32) {
          context.beginPath();
          context.moveTo(x - 4, y - 4);
          context.lineTo(x + 4, y + 4);
          context.moveTo(x + 4, y - 4);
          context.lineTo(x - 4, y + 4);
          context.stroke();
        }
      }
      context.globalAlpha = 1;
      drawRichText(context, 'B into the page', (fieldLeft + fieldRight) / 2, height - 26, palette.violet, 11, 'center', 'alphabetic');
    }

    context.fillStyle = palette.muted;
    context.fillRect(sourceX - 22, centre - 18, 30, 36);
    drawRichText(context, source === 'x' ? '?' : SYMBOL[source], sourceX - 7, centre + 6, palette.background, 16, 'center', 'alphabetic');

    const thickness = THICKNESS[absorber];
    if (thickness) {
      context.fillStyle = palette.axis;
      context.fillRect(absorberX - thickness / 2, centre - 70, thickness, 140);
      drawRichText(context, ABSORBER_NAMES[absorber], absorberX, centre - 80, palette.ink, 11, 'center', 'alphabetic');
    }

    context.fillStyle = palette.grid;
    context.strokeStyle = palette.muted;
    context.lineWidth = 2;
    context.fillRect(counterX, centre - 16, width * 0.11, 32);
    context.strokeRect(counterX, centre - 16, width * 0.11, 32);
    drawRichText(context, 'GM tube', counterX + width * 0.055, centre + 34, palette.ink, 11, 'center', 'alphabetic');

    for (const { type, x, y } of sim.current.particles) {
      if (type === 'g') {
        context.strokeStyle = palette.green;
        context.lineWidth = 1.6;
        context.beginPath();
        for (let step = 0; step <= 10; step++) context.lineTo(x - 20 + step * 2, y + Math.sin(step * 1.6) * 3);
        context.stroke();
        continue;
      }
      context.fillStyle = type === 'a' ? palette.orange : palette.cyan;
      context.beginPath();
      context.arc(x, y, type === 'a' ? 4 : 2.4, 0, Math.PI * 2);
      context.fill();
    }

    (
      [
        ['α alpha', palette.orange],
        ['β beta', palette.cyan],
        ['γ gamma', palette.green],
      ] as const
    ).forEach(([name, color], row) => {
      context.fillStyle = color;
      context.fillRect(12, height - 50 + row * 15, 10, 4);
      drawRichText(context, name, 28, height - 45 + row * 15, palette.ink, 10, 'left', 'alphabetic');
    });
  };

  const advance = (dt: number, size: { width: number; height: number }) => {
    const state = sim.current;
    const { width, height } = size;
    const sourceX = width * 0.07;
    const absorberX = width * 0.55;
    const counterX = width * 0.86;
    const fieldLeft = width * 0.15;
    const fieldRight = width * 0.45;
    const thickness = THICKNESS[absorber];

    state.seconds += dt;
    if (Math.floor(state.seconds) !== state.whole) {
      state.whole = Math.floor(state.seconds);
      state.shown = poisson(expectedCountPerMinute(types, absorber, hasField) / COUNTS_PER_SECOND_SCALE) * COUNTS_PER_SECOND_SCALE;
    }

    state.spawn += dt * PARTICLES_PER_SECOND * types.length;
    for (; state.spawn >= 1; state.spawn -= 1) {
      const type = types[Math.floor(Math.random() * types.length)] ?? 'g';
      state.particles.push({
        type,
        x: sourceX + 10,
        y: height / 2 + (Math.random() - 0.5) * 16,
        vx: SPEED[type],
        vy: (Math.random() - 0.5) * 30,
        isStopped: Math.random() < STOPPED[absorber][type],
      });
    }

    state.particles = state.particles.filter((particle) => {
      const { type } = particle;
      if (hasField && particle.x > fieldLeft && particle.x < fieldRight && type !== 'g') {
        const bend = type === 'a' ? -60 : 520;
        const speed = Math.hypot(particle.vx, particle.vy);
        particle.vx += (-particle.vy / speed) * bend * dt * SCATTER_STEP;
        particle.vy += (particle.vx / speed) * bend * dt * SCATTER_STEP;
        const bent = Math.hypot(particle.vx, particle.vy);
        particle.vx *= speed / bent;
        particle.vy *= speed / bent;
      }
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;

      const isAbsorbed = particle.isStopped && thickness > 0 && particle.x >= absorberX - thickness / 2;
      const isOutOfAirRange = type === 'a' && particle.x > sourceX + width * 0.75;
      const isOffBench = particle.x > counterX + 6 || particle.y < 0 || particle.y > height || particle.x < 0;

      return !(isAbsorbed || isOutOfAirRange || isOffBench);
    });
  };

  const lastSize = useRef({ width: 900, height: 380 });

  const record = () => {
    if (shown === null) return;
    setReadings((current) => recordReading(current, { label: readingLabel(absorber, hasField), count: shown }));
  };

  const chooseSource = (next: SourceChoice) => {
    setSource(next);
    setReadings([]);
  };

  return (
    <div>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
        <SegmentedControl label="Source" value={source} options={SOURCES} onChange={chooseSource} />
        <SegmentedControl label="Absorber" value={absorber} options={ABSORBERS} onChange={setAbsorber} />
        <FormControlLabel control={<Checkbox checked={hasField} onChange={(event) => setHasField(event.target.checked)} />} label="Magnetic field into the page ⊗" />
      </Box>
      <SimulationCanvas
        label="A radioactive source, an absorber and a Geiger counter"
        height={{ wide: 380, narrow: 300 }}
        onDraw={(frame) => {
          lastSize.current = { width: frame.width, height: frame.height };
          draw(frame);
        }}
        onAdvance={(dt) => advance(dt, lastSize.current)}
        onReadout={() => setShown(sim.current.shown)}
      />
      <ControlBar>
        <Readout>
          Count rate (per minute) <strong>{shown ?? '–'}</strong> · Background <strong>≈ {BACKGROUND_PER_MINUTE} per minute</strong> · Corrected count{' '}
          <strong>{shown === null ? '–' : correctedCount(shown)}</strong>
        </Readout>
      </ControlBar>
      <Typography sx={{ fontSize: 13, color: 'text.secondary', my: 1 }}>Counts are random, so the rate jumps around. Watch it for a few seconds and take a typical value.</Typography>
      <Typography component="h3" sx={{ fontSize: 17, fontWeight: 700, color: 'var(--topic)', mb: 1 }}>
        Your record
      </Typography>
      <Table size="small" aria-label="Your record">
        <TableHead>
          <TableRow>
            <TableCell>Absorber</TableCell>
            <TableCell align="right">Count rate (min⁻¹)</TableCell>
            <TableCell align="right">Corrected</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {readings.length === 0 && (
            <TableRow>
              <TableCell colSpan={3}>No readings yet.</TableCell>
            </TableRow>
          )}
          {readings.map(({ label, count }) => (
            <TableRow key={label}>
              <TableCell>{label}</TableCell>
              <TableCell align="right">{count}</TableCell>
              <TableCell align="right">{correctedCount(count)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Box sx={{ display: 'flex', gap: 1, my: 1 }}>
        <Button size="small" variant="outlined" onClick={record}>
          Record this reading
        </Button>
        <Button size="small" variant="outlined" onClick={() => setReadings([])}>
          Clear
        </Button>
        <Button size="small" variant="outlined" onClick={() => setIsRevealed(true)}>
          Reveal the mystery source
        </Button>
      </Box>
      {isRevealed && <Alert severity="info">{revealText(mystery)}</Alert>}
      <Typography component="h3" sx={{ fontSize: 17, fontWeight: 700, color: 'var(--topic)', mt: 2, mb: 1 }}>
        What each radiation is
      </Typography>
      <Table size="small" aria-label="What each radiation is, its charge and its mass">
        <TableHead>
          <TableRow>
            <TableCell>Radiation</TableCell>
            <TableCell>What it is</TableCell>
            <TableCell align="right">Charge</TableCell>
            <TableCell align="right">Mass</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {(Object.keys(RADIATION_FACTS) as RadiationType[]).map((type) => (
            <TableRow key={type}>
              <TableCell>{RADIATION_NAMES[type]}</TableCell>
              <TableCell>{RADIATION_FACTS[type].nature}</TableCell>
              <TableCell align="right">{RADIATION_FACTS[type].charge}</TableCell>
              <TableCell align="right">{RADIATION_FACTS[type].massText}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
