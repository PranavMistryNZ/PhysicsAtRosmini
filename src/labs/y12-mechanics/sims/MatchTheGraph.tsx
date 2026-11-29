import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { clear, line } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { AXIS, explanation, makeQuestion, NAME, sample, STAGE_SECONDS, STAGES, TOTAL_SECONDS, type Mode, type Option, type Quantity } from './matchGraphMaths';

const MODES = [
  ['mix', 'Mixed'],
  ['dv', 'd–t → v–t'],
  ['vd', 'v–t → d–t'],
  ['va', 'v–t → a–t'],
  ['av', 'a–t → v–t'],
] as const;
const LETTERS = 'ABC';

const curveFrame = (curve: (t: number) => number, type: Quantity, color: string) => ({ context, width, height }: CanvasFrame) => {
  clear(context, width, height);
  const values = sample(curve);
  let low = Math.min(0, ...values);
  let high = Math.max(0, ...values);
  if (high - low < 1) {
    high += 0.5;
    low -= 0.5;
  }
  const pad = (high - low) * 0.12;
  low -= pad;
  high += pad;
  const [x0, x1, y0, y1] = [34, width - 12, 24, height - 22];
  const toX = (t: number) => x0 + (t / TOTAL_SECONDS) * (x1 - x0);
  const toY = (v: number) => y1 - ((v - low) / (high - low)) * (y1 - y0);

  for (let t = 0; t <= TOTAL_SECONDS; t += STAGE_SECONDS) line(context, toX(t), y0, toX(t), y1, palette.grid, 1);
  line(context, x0, y0, x0, y1, palette.axis, 1.5);
  line(context, x0, toY(0), x1, toY(0), palette.axis, 1.5);
  drawRichText(context, AXIS[type], x0 + 4, 15, palette.ink, 11);
  drawRichText(context, '0', x0 - 6, toY(0) + 4, palette.muted, 10, 'right');
  for (let t = STAGE_SECONDS; t < TOTAL_SECONDS; t += STAGE_SECONDS) drawRichText(context, String(t), toX(t), y1 + 14, palette.muted, 10, 'center');
  drawRichText(context, `${TOTAL_SECONDS} s`, x1, y1 + 14, palette.muted, 10, 'right');

  context.strokeStyle = color;
  context.lineWidth = 3;
  context.lineJoin = 'round';
  context.beginPath();
  if (type === 'a') {
    for (let stage = 0; stage < STAGES; stage++) {
      const value = curve(stage * STAGE_SECONDS + 0.01);
      context.moveTo(toX(stage * STAGE_SECONDS), toY(value));
      context.lineTo(toX((stage + 1) * STAGE_SECONDS), toY(value));
    }
  } else {
    values.forEach((value, i) => {
      const t = (TOTAL_SECONDS * i) / (values.length - 1);
      if (i) context.lineTo(toX(t), toY(value));
      else context.moveTo(toX(t), toY(value));
    });
  }
  context.stroke();
};

export const MatchTheGraph = () => {
  const [mode, setMode] = useState<Mode>('mix');
  const [question, setQuestion] = useState(() => makeQuestion('mix', Math.random));
  const [picked, setPicked] = useState<Option | null>(null);
  const [score, setScore] = useState({ right: 0, tries: 0, streak: 0 });

  const next = (nextMode: Mode) => {
    setQuestion(makeQuestion(nextMode, Math.random));
    setPicked(null);
  };

  const pick = (option: Option) => {
    if (picked) return;
    setPicked(option);
    setScore(({ right, tries, streak }) => ({ right: right + (option.isRight ? 1 : 0), tries: tries + 1, streak: option.isRight ? streak + 1 : 0 }));
  };

  const { from, to } = question;

  return (
    <div>
      <ToggleButtonGroup exclusive size="small" aria-label="Question type" value={mode} onChange={(_event, chosen: Mode | null) => { if (chosen) { setMode(chosen); next(chosen); } }} sx={{ flexWrap: 'wrap', mb: 1 }}>
        {MODES.map(([value, label]) => (
          <ToggleButton key={value} value={value}>{label}</ToggleButton>
        ))}
      </ToggleButtonGroup>
      <Typography sx={{ fontSize: 16, my: 1 }}>
        Here is the {NAME[from]} graph.{from === 'a' ? ' The trolley starts from rest.' : ''} Which is the matching {NAME[to]} graph?
      </Typography>
      <SimulationCanvas label="The given graph" height={{ wide: 180, narrow: 150 }} onDraw={curveFrame(question.given, from, palette.orange)} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8, marginTop: 8 }}>
        {question.options.map((option, index) => (
          <ButtonBase
            key={LETTERS[index]}
            aria-label={`Option ${LETTERS[index]}`}
            disabled={picked !== null}
            onClick={() => pick(option)}
            sx={{ display: 'block', textAlign: 'left', border: 2, borderColor: picked && option.isRight ? 'success.main' : picked === option ? 'error.main' : 'divider', borderRadius: 1, opacity: 1 }}
          >
            <SimulationCanvas label={`Option ${LETTERS[index]}`} height={{ wide: 190, narrow: 160 }} onDraw={curveFrame(option.curve, to, palette.blue)} />
            <Typography component="span" sx={{ fontWeight: 700, px: 1 }}>{LETTERS[index]}</Typography>
          </ButtonBase>
        ))}
      </div>
      {picked && (
        <Typography role="status" component="div" sx={{ mt: 1, fontSize: 14, color: picked.isRight ? 'success.main' : 'error.main' }}>
          {picked.isRight ? 'Correct. ' : `Not this one. ${picked.why ?? ''} `}
          <MathText>{explanation(question)}</MathText>
        </Typography>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
        <span>Score {score.right} / {score.tries} · streak {score.streak}</span>
        <Button size="small" variant="outlined" onClick={() => next(mode)}>Next graph</Button>
      </div>
    </div>
  );
};
