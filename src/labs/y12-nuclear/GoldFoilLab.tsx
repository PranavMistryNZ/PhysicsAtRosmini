import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useRef, useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../simulation/controls';
import { clear } from '../../simulation/drawing';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { NO_COUNTS, atomPositions, countLeaver, hasLeft, launch, moveAlpha, verdict, type Alpha, type AtomModel, type FoilCounts } from './goldFoil';

const DEFAULT_RATE = 20;
const ATOM_RADIUS = 38;

type FoilRun = { alphas: Alpha[]; counts: FoilCounts; pending: number };

const newRun = (): FoilRun => ({ alphas: [], counts: NO_COUNTS, pending: 0 });

const drawAtom = (context: CanvasRenderingContext2D, [x, y]: [number, number], model: AtomModel) => {
  if (model === 'thomson') {
    context.globalAlpha = 0.16;
    context.fillStyle = palette.orange;
    context.beginPath();
    context.arc(x, y, ATOM_RADIUS, 0, Math.PI * 2);
    context.fill();
    context.globalAlpha = 1;
    context.fillStyle = palette.cyan;
    for (let electron = 0; electron < 5; electron++) {
      const angle = electron * 1.3 + y;
      context.beginPath();
      context.arc(x + 20 * Math.cos(angle), y + 20 * Math.sin(angle * 1.7), 2.2, 0, Math.PI * 2);
      context.fill();
    }

    return;
  }

  context.strokeStyle = palette.frameBorder;
  context.setLineDash([2, 4]);
  context.beginPath();
  context.arc(x, y, ATOM_RADIUS, 0, Math.PI * 2);
  context.stroke();
  context.setLineDash([]);
  context.fillStyle = palette.orange;
  context.beginPath();
  context.arc(x, y, 3, 0, Math.PI * 2);
  context.fill();
};

export const GoldFoilLab = () => {
  const [model, setModel] = useState<AtomModel>('rutherford');
  const [rate, setRate] = useState(DEFAULT_RATE);
  const [isPaused, setIsPaused] = useState(false);
  const [counts, setCounts] = useState<FoilCounts>(NO_COUNTS);
  const run = useRef(newRun());
  const message = verdict(counts, model);

  const reset = () => {
    run.current = newRun();
    setCounts(NO_COUNTS);
  };

  const chooseModel = (next: AtomModel | null) => {
    if (!next) return;
    setModel(next);
    reset();
  };

  const size = (frame: CanvasFrame) => ({ width: frame.width, height: frame.height });

  const advance = (dt: number, frame: { width: number; height: number }) => {
    const current = run.current;
    const atoms = atomPositions(frame);
    current.pending += dt * rate;
    while (current.pending >= 1) {
      current.pending -= 1;
      current.alphas.push(launch(frame));
    }
    for (const alpha of current.alphas) moveAlpha(alpha, dt, atoms, model);

    current.alphas = current.alphas.filter((alpha) => {
      if (!hasLeft(alpha, frame)) return true;
      current.counts = countLeaver(current.counts, alpha);

      return false;
    });
  };

  // The canvas size is only known while drawing, so the last drawn size is kept for the physics step.
  const lastSize = useRef({ width: 900, height: 420 });

  const draw = (frame: CanvasFrame) => {
    const { context, width, height } = frame;
    lastSize.current = size(frame);
    clear(context, width, height);

    context.fillStyle = palette.background;
    context.fillRect(0, height * 0.12, 22, height * 0.76);
    context.strokeStyle = palette.frameBorder;
    context.strokeRect(0, height * 0.12, 22, height * 0.76);
    drawRichText(context, 'α source', 26, height * 0.88 + 14, palette.muted, 11, 'left', 'alphabetic');
    for (const atom of atomPositions(frame)) drawAtom(context, atom, model);
    drawRichText(context, 'gold foil', width * 0.52 + 17, height - 8, palette.muted, 11, 'center', 'alphabetic');

    for (const alpha of run.current.alphas) {
      context.strokeStyle = palette.yellow;
      context.lineWidth = 1.2;
      context.globalAlpha = 0.5;
      context.beginPath();
      alpha.trail.forEach(([x, y], index) => (index ? context.lineTo(x, y) : context.moveTo(x, y)));
      context.stroke();
      context.globalAlpha = 1;
      context.fillStyle = palette.yellow;
      context.beginPath();
      context.arc(alpha.x, alpha.y, 2.6, 0, Math.PI * 2);
      context.fill();
    }
  };

  return (
    <div>
      <ToggleButtonGroup exclusive size="small" value={model} onChange={(_event, next: AtomModel | null) => chooseModel(next)} aria-label="Model of the atom" sx={{ mb: 1 }}>
        <ToggleButton value="rutherford">Rutherford: tiny nucleus</ToggleButton>
        <ToggleButton value="thomson">Thomson: plum pudding</ToggleButton>
      </ToggleButtonGroup>
      <SimulationCanvas
        label="Alpha particles fired at a layer of gold atoms"
        height={{ wide: 420, narrow: 320 }}
        isPaused={isPaused}
        onDraw={draw}
        onAdvance={(dt) => advance(dt, lastSize.current)}
        onReadout={() => setCounts(run.current.counts)}
      />
      <ControlBar>
        <SliderControl label="Alpha particles per second" value={rate} text={String(rate)} min={2} max={60} step={1} onChange={setRate} />
        <div>
          <Button variant="contained" size="small" onClick={() => setIsPaused((current) => !current)} sx={{ mr: 1 }}>
            {isPaused ? 'FIRE' : 'PAUSE'}
          </Button>
          <Button variant="outlined" size="small" onClick={reset}>
            Reset the counts
          </Button>
        </div>
        <Readout>
          Fired <strong>{counts.fired}</strong> · Almost straight (&lt; 10°) <strong>{counts.straight}</strong> · Deflected 10° to 90° <strong>{counts.medium}</strong> · Bounced
          back (&gt; 90°) <strong>{counts.back}</strong>
        </Readout>
      </ControlBar>
      <Alert severity={message.severity} sx={{ mt: 1 }}>
        {message.text}
      </Alert>
      <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: 1 }}>
        The nuclei are drawn hundreds of times too big so you can see them, which makes large deflections much more common here than the real 1 in 8000.
      </Typography>
    </div>
  );
};
